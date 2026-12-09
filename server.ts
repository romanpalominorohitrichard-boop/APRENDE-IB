import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq } from 'drizzle-orm';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { db } from './src/db/index.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  assistantMessages,
  assistantSessions,
  leaderboardEntries,
  userSeenItems,
  users,
  type AcademicGraphSpec,
  type AssistantSource,
  type AttachmentMeta,
} from './src/db/schema.ts';
import {
  ensureIbKnowledgeSeeded,
  getTopicsContextForSubject,
  refreshTopicWithAi,
  saveResearchedTopicToKb,
} from './src/db/knowledge.ts';
import { fetchUnseenGameItems } from './src/services/gameAiGenerator.ts';
import {
  GEMINI_CHAT_MODEL,
  GEMINI_FALLBACK_FREE_MODEL,
  GEMINI_FREE_MODEL,
  GEMINI_TRANSCRIBE_MODEL,
  generateContentWithRetry,
  getFriendlyGeminiError,
  isQuotaError,
  streamContentWithRetry,
} from './src/lib/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '25mb' }));

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const VALID_LEADERBOARD_AVATARS = new Set(['condor', 'puma', 'colibri', 'alpaca', 'amauta', 'chaski']);
const VALID_LEADERBOARD_GRADES = new Set([
  '3° COAR',
  '4° COAR',
  '5° COAR',
  '1° Secundaria',
  '2° Secundaria',
  '3° Secundaria',
  '4° Secundaria',
  '5° Secundaria',
]);

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

// Public real-players leaderboard backed by PostgreSQL (zero PII)
app.get('/api/leaderboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const currentUser = req.user!;
    await getOrCreateUser(
      currentUser.uid,
      currentUser.email || `${currentUser.uid}@yachay.edu.pe`,
      typeof currentUser.name === 'string' ? currentUser.name : undefined
    );

    const storedRows = await db
      .select()
      .from(leaderboardEntries)
      .orderBy(
        desc(leaderboardEntries.points),
        desc(leaderboardEntries.gamesPlayed),
        desc(leaderboardEntries.streak),
        desc(leaderboardEntries.badgesCount),
        desc(leaderboardEntries.updatedAt)
      )
      .limit(200);

    const knownUids = new Set(storedRows.map((r) => r.uid));
    const registeredUsers = await db.select().from(users).limit(200);

    const combinedRows = [
      ...storedRows.map((row) => ({
        uid: row.uid,
        nickname: row.nickname,
        school: row.school,
        grade: row.grade,
        avatar: row.avatar,
        points: row.points,
        gamesPlayed: row.gamesPlayed,
        streak: row.streak,
        level: row.level,
        badgesCount: row.badgesCount,
        updatedAt: row.updatedAt ? row.updatedAt.getTime() : Date.now(),
        isCurrentUser: row.uid === currentUser.uid,
      })),
      ...registeredUsers
        .filter((u) => !knownUids.has(u.uid))
        .map((u) => {
          const fallbackName = (u.fullName || u.email.split('@')[0] || 'Explorador COAR')
            .trim()
            .slice(0, 30);
          return {
            uid: u.uid,
            nickname: fallbackName.length >= 2 ? fallbackName : 'Explorador COAR',
            school: 'COAR Apurímac',
            grade: u.grade && VALID_LEADERBOARD_GRADES.has(u.grade) ? u.grade : '4° COAR',
            avatar: 'condor',
            points: 0,
            gamesPlayed: 0,
            streak: 1,
            level: 1,
            badgesCount: 0,
            updatedAt: u.createdAt ? u.createdAt.getTime() : Date.now(),
            isCurrentUser: u.uid === currentUser.uid,
          };
        }),
    ];

    combinedRows.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gamesPlayed !== a.gamesPlayed) return b.gamesPlayed - a.gamesPlayed;
      if (b.streak !== a.streak) return b.streak - a.streak;
      if (b.badgesCount !== a.badgesCount) return b.badgesCount - a.badgesCount;
      return a.nickname.localeCompare(b.nickname, 'es');
    });

    const entries = combinedRows.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));

    res.json({ entries });
  } catch (error) {
    console.error('Failed to fetch server leaderboard:', error);
    res.status(500).json({ error: 'No se pudo cargar la tabla de posiciones del servidor.' });
  }
});

// Sync authenticated student's real progress into PostgreSQL leaderboard
app.post('/api/leaderboard/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const currentUser = req.user!;
    const rawNickname = typeof req.body?.nickname === 'string' ? req.body.nickname.trim().slice(0, 30) : '';
    const nickname =
      rawNickname.length >= 2
        ? rawNickname
        : ((typeof currentUser.name === 'string' ? currentUser.name : '') ||
            currentUser.email?.split('@')[0] ||
            'Explorador COAR')
            .trim()
            .slice(0, 30) || 'Explorador COAR';

    const rawSchool = typeof req.body?.school === 'string' ? req.body.school.trim().slice(0, 80) : '';
    const school = rawSchool.length >= 2 ? rawSchool : 'COAR Apurímac';

    const rawGrade = typeof req.body?.grade === 'string' ? req.body.grade.trim() : '4° COAR';
    const grade = VALID_LEADERBOARD_GRADES.has(rawGrade) ? rawGrade : '4° COAR';

    const rawAvatar = typeof req.body?.avatar === 'string' ? req.body.avatar.trim() : 'condor';
    const avatar = VALID_LEADERBOARD_AVATARS.has(rawAvatar) ? rawAvatar : 'condor';

    const fullName =
      typeof req.body?.fullName === 'string' && req.body.fullName.trim().length >= 2
        ? req.body.fullName.trim().slice(0, 80)
        : undefined;

    await getOrCreateUser(
      currentUser.uid,
      currentUser.email || `${currentUser.uid}@yachay.edu.pe`,
      fullName,
      grade,
      nickname
    );

    const points = clampInt(req.body?.points, 0, 0, 10_000_000);
    const gamesPlayed = clampInt(req.body?.gamesPlayed, 0, 0, 1_000_000);
    const streak = clampInt(req.body?.streak, 1, 0, 10_000);
    const level = clampInt(req.body?.level, 1, 1, 1_000);
    const badgesCount = clampInt(req.body?.badgesCount, 0, 0, 100);

    const [saved] = await db
      .insert(leaderboardEntries)
      .values({
        uid: currentUser.uid,
        nickname,
        school,
        grade,
        avatar,
        points,
        gamesPlayed,
        streak,
        level,
        badgesCount,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: leaderboardEntries.uid,
        set: {
          nickname,
          school,
          grade,
          avatar,
          points,
          gamesPlayed,
          streak,
          level,
          badgesCount,
          updatedAt: new Date(),
        },
      })
      .returning();

    res.json({ ok: true, entry: saved });
  } catch (error) {
    console.error('Failed to sync leaderboard entry:', error);
    res.status(500).json({ error: 'No se pudo actualizar la tabla de posiciones.' });
  }
});

// Get IB topics knowledge base
app.get('/api/topics', requireAuth, async (req: AuthRequest, res) => {
  try {
    const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : 'todas';
    const topics = await getTopicsContextForSubject(subjectId);
    res.json({ topics });
  } catch (error: any) {
    console.error('Error fetching topics:', error);
    res.status(500).json({ error: error.message || 'No se pudo cargar el temario.' });
  }
});

// Autonomously enrich/refresh IB topic knowledge in PostgreSQL with Gemini
app.post('/api/topics/refresh', requireAuth, async (req: AuthRequest, res) => {
  try {
    const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId : 'todas';
    const focusQuery = typeof req.body?.focusQuery === 'string' ? req.body.focusQuery : undefined;
    const topics = await refreshTopicWithAi(subjectId, focusQuery);
    res.json({ topics });
  } catch (error: any) {
    console.error('Error refreshing topic:', error);
    res.status(500).json({ error: error.message || 'No se pudo actualizar el temario.' });
  }
});

// Fetch/generate non-repeating AI game questions for the authenticated student
app.post('/api/games/questions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    await getOrCreateUser(user.uid, user.email || `${user.uid}@yachay.edu.pe`);

    const gameId = typeof req.body?.gameId === 'string' ? req.body.gameId : 'duelo-ib';
    const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId : 'todas';
    const difficulty = typeof req.body?.difficulty === 'string' ? req.body.difficulty : 'Intermedio';
    const count = Number(req.body?.count) || 6;
    const excludeKeys = Array.isArray(req.body?.excludeKeys) ? req.body.excludeKeys : [];
    const allowAiGeneration = req.body?.allowAiGeneration === true;

    const result = await fetchUnseenGameItems({
      userUid: user.uid,
      gameId,
      subjectId,
      difficulty,
      count,
      excludeKeys,
      allowAiGeneration,
    });

    res.json(result);
  } catch (error: any) {
    console.error('Game AI generation error:', error);
    const friendly = getFriendlyGeminiError(error);
    if (error instanceof Error && error.message === 'GEMINI_API_KEY_MISSING') {
      return res.status(503).json({
        error: friendly.message,
        code: 'GEMINI_API_KEY_MISSING',
      });
    }
    res.status(friendly.httpStatus).json({ error: friendly.message });
  }
});

// Record locally played question keys as seen so offline sessions also stay synced
app.post('/api/games/seen', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const gameId = typeof req.body?.gameId === 'string' ? req.body.gameId : 'unknown';
    const itemKeys = Array.isArray(req.body?.itemKeys) ? req.body.itemKeys.filter((k: unknown) => typeof k === 'string') : [];
    if (itemKeys.length > 0) {
      await db
        .insert(userSeenItems)
        .values(
          itemKeys.slice(0, 50).map((itemKey: string) => ({
            userUid: user.uid,
            gameId,
            itemKey,
          }))
        )
        .onConflictDoNothing();
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Failed to mark seen items:', error);
    res.status(500).json({ error: 'No se pudo registrar el historial.' });
  }
});

// Academic AI Assistant: List sessions
app.get('/api/assistant/sessions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    await getOrCreateUser(user.uid, user.email || `${user.uid}@yachay.edu.pe`);
    const sessions = await db
      .select()
      .from(assistantSessions)
      .where(eq(assistantSessions.userUid, user.uid))
      .orderBy(desc(assistantSessions.updatedAt))
      .limit(25);
    res.json({ sessions });
  } catch (error) {
    console.error('Failed to list assistant sessions:', error);
    res.status(500).json({ error: 'No se pudo cargar tu historial académico.' });
  }
});

// Academic AI Assistant: Get messages in a session
app.get('/api/assistant/sessions/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({ error: 'Sesión inválida.' });
    }

    const [session] = await db
      .select()
      .from(assistantSessions)
      .where(and(eq(assistantSessions.id, sessionId), eq(assistantSessions.userUid, user.uid)));

    if (!session) {
      return res.status(404).json({ error: 'Consulta no encontrada.' });
    }

    const messages = await db
      .select()
      .from(assistantMessages)
      .where(and(eq(assistantMessages.sessionId, sessionId), eq(assistantMessages.userUid, user.uid)))
      .orderBy(assistantMessages.id);

    res.json({ session, messages });
  } catch (error) {
    console.error('Failed to load session messages:', error);
    res.status(500).json({ error: 'No se pudieron cargar los mensajes.' });
  }
});

// Academic AI Assistant: Delete ALL sessions for current user
app.delete('/api/assistant/sessions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    await db
      .delete(assistantSessions)
      .where(eq(assistantSessions.userUid, user.uid));
    res.json({ ok: true });
  } catch (error) {
    console.error('Failed to clear all assistant sessions:', error);
    res.status(500).json({ error: 'No se pudo vaciar el historial de consultas.' });
  }
});

// Academic AI Assistant: Delete single session
app.delete('/api/assistant/sessions/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({ error: 'Sesión inválida.' });
    }
    await db
      .delete(assistantSessions)
      .where(and(eq(assistantSessions.id, sessionId), eq(assistantSessions.userUid, user.uid)));
    res.json({ ok: true });
  } catch (error) {
    console.error('Failed to delete assistant session:', error);
    res.status(500).json({ error: 'No se pudo eliminar la conversación.' });
  }
});

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/aac',
  'audio/x-m4a',
]);

// Academic AI Assistant: Transcribe voice microphone audio using Gemini
app.post('/api/assistant/transcribe', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Falta configurar GEMINI_API_KEY en Settings > Secrets.',
      });
    }
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
    const baseMime = rawMime.split(';')[0].trim().toLowerCase();
    const mimeType = ALLOWED_AUDIO_MIMES.has(baseMime) ? baseMime : 'audio/webm';

    if (!audioBase64 || audioBase64.length > 12_000_000) {
      return res.status(400).json({ error: 'Audio inválido o demasiado largo.' });
    }

    const cleanBase64 = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
    if (!cleanBase64 || cleanBase64.length < 200) {
      return res.status(400).json({ error: 'El audio grabado está vacío. Habla un poco más cerca del micrófono.' });
    }

    const response = await generateContentWithRetry(
      {
        model: GEMINI_TRANSCRIBE_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: 'Transcribe con exactitud lo que dice el estudiante (en español o inglés, conservando términos matemáticos, químicos o científicos). Si solo hay silencio o ruido, devuelve cadena vacía. Devuelve únicamente el texto transcrito sin comillas ni notas.',
            },
          ],
        },
      },
      {
        fallbackModels: [GEMINI_FREE_MODEL, GEMINI_FALLBACK_FREE_MODEL],
        maxAttemptsPerModel: 2,
      }
    );

    res.json({ text: (response.text || '').trim() });
  } catch (error: any) {
    console.error('Transcription error:', error);
    const friendly = getFriendlyGeminiError(error);
    res.status(friendly.httpStatus).json({ error: friendly.message });
  }
});

function extractGraphSpec(rawText: string): { cleanText: string; graphSpec: AcademicGraphSpec | null } {
  const regex = /```yachay-graph\s*([\s\S]*?)```/i;
  const match = rawText.match(regex);
  if (!match) {
    return { cleanText: rawText.trim(), graphSpec: null };
  }
  let graphSpec: AcademicGraphSpec | null = null;
  try {
    const candidate = JSON.parse(match[1].trim());
    if (candidate && Array.isArray(candidate.series) && candidate.series.length > 0) {
      graphSpec = candidate as AcademicGraphSpec;
    }
  } catch {
    graphSpec = null;
  }
  const cleanText = rawText.replace(regex, '').trim();
  return { cleanText, graphSpec };
}

function extractGroundedSources(response: any): AssistantSource[] {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const sources: AssistantSource[] = [];

  for (const ch of chunks) {
    const uri = ch?.web?.uri;
    const title = ch?.web?.title;
    if (typeof uri !== 'string' || !uri.trim()) continue;
    try {
      const parsed = new URL(uri.trim());
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      const safeUrl = parsed.toString();
      if (seen.has(safeUrl)) continue;
      seen.add(safeUrl);
      sources.push({
        title: typeof title === 'string' && title.trim() ? title.trim().slice(0, 120) : parsed.hostname,
        url: safeUrl,
      });
      if (sources.length >= 6) break;
    } catch {
      // ignore invalid URL
    }
  }
  return sources;
}

// Cooldown timestamp if free-tier Google Search grounding quota returns 429
let searchGroundingCooldownUntil = 0;

function shouldUseGoogleSearch(prompt: string, explicitToggle: boolean, hasAttachments: boolean): boolean {
  if (hasAttachments || Date.now() < searchGroundingCooldownUntil) {
    return false;
  }
  if (explicitToggle) {
    return true;
  }
  return /\b(202[5-9]|actualidad|hoy|reciente|recientemente|últim[oa]s?\s+noticias|current\s+events|latest\s+news|en\s+tiempo\s+real|presidente\s+actual|premio\s+nobel\s+202)\b/i.test(
    prompt
  );
}

async function fetchWikipediaAcademicContext(
  rawQuery: string,
  lang: 'es' | 'en' = 'es'
): Promise<{ contextText: string; sources: AssistantSource[] }> {
  const cleaned = rawQuery
    .replace(/\$[\s\S]*?\$/g, ' ')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 4) {
    return { contextText: '', sources: [] };
  }

  try {
    const searchQuery = cleaned.slice(0, 120);
    const endpoint = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      searchQuery
    )}&utf8=&format=json&srlimit=3`;

    const res = await fetch(endpoint, {
      headers: {
        'User-Agent': 'YachayOfflineAcademicTutor/1.0',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(2500),
    });

    if (!res.ok) return { contextText: '', sources: [] };
    const data: any = await res.json();
    const hits = Array.isArray(data?.query?.search) ? data.query.search : [];
    if (hits.length === 0) return { contextText: '', sources: [] };

    const sources: AssistantSource[] = [];
    const lines: string[] = [];

    for (const hit of hits.slice(0, 3)) {
      const title = typeof hit?.title === 'string' ? hit.title.trim() : '';
      const rawSnippet = typeof hit?.snippet === 'string' ? hit.snippet : '';
      const snippet = rawSnippet.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!title) continue;
      const url = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
      sources.push({
        title: `${title} (Wikipedia ${lang.toUpperCase()})`,
        url,
      });
      if (snippet) {
        lines.push(`• ${title}: ${snippet}`);
      }
    }

    return {
      contextText: lines.join('\n'),
      sources,
    };
  } catch {
    return { contextText: '', sources: [] };
  }
}

const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/csv',
  'text/markdown',
]);

interface PreparedAssistantContext {
  userUid: string;
  prompt: string;
  subjectId: string;
  sessionId: number | null;
  useWebSearch: boolean;
  userDisplayText: string;
  attachmentsMeta: AttachmentMeta[];
  mediaParts: { inlineData: { mimeType: string; data: string } }[];
  systemInstruction: string;
  fullUserPrompt: string;
}

class AssistantValidationError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function prepareAssistantContext(req: AuthRequest): Promise<PreparedAssistantContext> {
  if (!process.env.GEMINI_API_KEY) {
    throw new AssistantValidationError(
      503,
      'La clave de Gemini aún no está configurada en Settings > Secrets.'
    );
  }

  const user = req.user!;
  await getOrCreateUser(user.uid, user.email || `${user.uid}@yachay.edu.pe`);

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const subjectId = typeof req.body?.subjectId === 'string' ? req.body.subjectId : 'todas';
  const rawSessionId = req.body?.sessionId ? Number(req.body.sessionId) : null;
  const useWebSearch = req.body?.useWebSearch === true;
  const rawAttachments = Array.isArray(req.body?.attachments) ? req.body.attachments.slice(0, 3) : [];

  if (!prompt && rawAttachments.length === 0) {
    throw new AssistantValidationError(400, 'Escribe una pregunta académica o adjunta un archivo.');
  }

  const attachmentsMeta: AttachmentMeta[] = [];
  const mediaParts: { inlineData: { mimeType: string; data: string } }[] = [];

  for (const att of rawAttachments) {
    if (!att || typeof att.dataBase64 !== 'string' || typeof att.mimeType !== 'string') continue;
    if (!ALLOWED_ATTACHMENT_MIMES.has(att.mimeType)) {
      throw new AssistantValidationError(
        400,
        `Tipo de archivo no admitido (${att.mimeType}). Sube imágenes (PNG/JPG/WEBP), PDF o documentos de texto.`
      );
    }
    const cleanBase64 = att.dataBase64.includes(',') ? att.dataBase64.split(',')[1] : att.dataBase64;
    const byteLength = Buffer.byteLength(cleanBase64, 'base64');
    if (byteLength > 8 * 1024 * 1024) {
      throw new AssistantValidationError(400, 'Cada archivo adjunto debe pesar máximo 8 MB.');
    }
    attachmentsMeta.push({
      name: String(att.name || 'archivo').slice(0, 120),
      mimeType: att.mimeType,
      sizeBytes: byteLength,
    });
    mediaParts.push({
      inlineData: {
        mimeType: att.mimeType,
        data: cleanBase64,
      },
    });
  }

  let sessionId = rawSessionId;
  if (sessionId) {
    const [owned] = await db
      .select()
      .from(assistantSessions)
      .where(and(eq(assistantSessions.id, sessionId), eq(assistantSessions.userUid, user.uid)));
    if (!owned) sessionId = null;
  }

  const userDisplayText =
    prompt || `Analiza el archivo adjunto: ${attachmentsMeta.map((a) => a.name).join(', ')}`;

  let historyTranscript = '';
  if (sessionId) {
    const historyRows = await db
      .select()
      .from(assistantMessages)
      .where(and(eq(assistantMessages.sessionId, sessionId), eq(assistantMessages.userUid, user.uid)))
      .orderBy(assistantMessages.id);

    historyTranscript = historyRows
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Estudiante' : 'Tutor Académico'}: ${m.content}`)
      .join('\n\n');
  }

  const kbTopics = await getTopicsContextForSubject(subjectId, userDisplayText);
  const kbText = kbTopics
    .slice(0, 14)
    .map(
      (t) =>
        `[${t.subjectName} ${t.level}] ${t.topicTitle}: ${t.summary} | Fórmulas: ${t.formulasLatex.join(' ; ')} | Tip: ${t.examTips}`
    )
    .join('\n');

  const systemInstruction = `Eres el Buscador Académico e Investigativo Oficial de YACHAY OFFLINE (COAR Apurímac · Programa del Diploma del Bachillerato Internacional IB).

PROPÓSITO DE BUSCADOR INTEGRAL Y EDUCATIVO:
- Actúas como un buscador de conocimiento amplio, riguroso y didáctico (similar a un buscador académico inteligente con acceso a información actualizada).
- Responde con profundidad, claridad y ejemplos concretos sobre cualquier tema académico, investigación escolar o universitaria inicial, ciencias, matemáticas, historia, literatura, filosofía, tecnología, economía, arte, metodología de investigación (Monografía, TdC, APA) o cultura general educativa.
- Si dispones de resultados de búsqueda web, sintetiza la información verificada en español claro y directo para que el estudiante aprenda y comprenda el porqué de cada punto.

POLÍTICA ESTRICTA DE SEGURIDAD Y BUENA CONDUCTA:
- RECHAZA de manera firme, breve y respetuosa cualquier solicitud con contenido obsceno, vulgar, pornográfico, sexualmente explícito, violencia gráfica, autolesiones, discursos de odio, acoso, fraude escolar malicioso o temas de mal gusto que dañen la reputación institucional. Redirige inmediatamente al estudiante hacia temas constructivos y educativos.

REGLAS DE PRESENTACIÓN LIMPIA (PROHIBIDO USAR ####):
- NUNCA escribas almohadillas Markdown como "#", "##", "###" o "####", ni líneas de guiones "---" o "***" en tu respuesta.
- Para organizar secciones o pasos, usa únicamente títulos en negrita en su propia línea (por ejemplo: **1. Fundamento teórico** o **Ejemplo resuelto paso a paso:**) y listas limpias con guion o numeración.

FORMATO OBLIGATORIO DE ECUACIONES (ESTILO LIBRO DE TEXTO / LaTeX):
- Todas las ecuaciones matemáticas, químicas, físicas, financieras y estadísticas DEBEN ir en formato LaTeX válido usando $...$ en línea y $$...$$ en su propia línea para ecuaciones destacadas paso a paso.
- Ejemplo de resolución paso a paso:
$$= \\left(5 + \\frac{nx}{1!} + \\frac{n(n-1)x^2}{2!} + 2\\right)$$
- Usa fracciones reales \\frac{a}{b}, exponentes x^2, subíndices H_2O, raíces \\sqrt{x}, derivadas \\frac{dy}{dx}, integrales \\int_a^b, sumatorias \\sum y flechas químicas \\rightarrow / \\rightleftharpoons.

GRÁFICOS INTERACTIVOS PARA PROBLEMAS CON FUNCIONES O CURVAS:
- Cuando el tema o ejercicio involucre una función matemática, movimiento rectilíneo, curva biológica/pH o modelo económico, incluye AL FINAL de tu respuesta un bloque exacto \`\`\`yachay-graph ... \`\`\` con un JSON válido (entre 12 y 25 puntos muestreados con precisión):
\`\`\`yachay-graph
{
  "title": "Título del gráfico",
  "xLabel": "Eje X (unidad)",
  "yLabel": "Eje Y (unidad)",
  "formulaLatex": "f(x) = x^2 - 4x + 3",
  "series": [
    {
      "label": "f(x)",
      "color": "#063D35",
      "points": [{"x": 0, "y": 3}, {"x": 1, "y": 0}, {"x": 2, "y": -1}, {"x": 3, "y": 0}, {"x": 4, "y": 3}]
    }
  ]
}
\`\`\`

BASE DE CONOCIMIENTO EN POSTGRESQL:
${kbText}`;

  const fullUserPrompt = historyTranscript
    ? `HISTORIAL RECIENTE DE LA CONVERSACIÓN:\n${historyTranscript}\n\nNUEVA CONSULTA DEL ESTUDIANTE:\n${userDisplayText}`
    : userDisplayText;

  return {
    userUid: user.uid,
    prompt,
    subjectId,
    sessionId,
    useWebSearch,
    userDisplayText,
    attachmentsMeta,
    mediaParts,
    systemInstruction,
    fullUserPrompt,
  };
}

async function persistAssistantExchange(params: {
  ctx: PreparedAssistantContext;
  rawReply: string;
  sources: AssistantSource[];
}) {
  const { ctx, rawReply, sources } = params;
  const { cleanText, graphSpec } = extractGraphSpec(rawReply);

  let sessionId = ctx.sessionId;
  if (!sessionId) {
    const titleSource = ctx.prompt || ctx.attachmentsMeta[0]?.name || 'Consulta académica IB';
    const [created] = await db
      .insert(assistantSessions)
      .values({
        userUid: ctx.userUid,
        title: titleSource.slice(0, 80),
        subjectId: ctx.subjectId,
      })
      .returning();
    sessionId = created.id;
  } else {
    await db
      .update(assistantSessions)
      .set({ updatedAt: new Date(), subjectId: ctx.subjectId })
      .where(eq(assistantSessions.id, sessionId));
  }

  await db.insert(assistantMessages).values({
    sessionId,
    userUid: ctx.userUid,
    role: 'user',
    content: ctx.userDisplayText,
    attachmentsMeta: ctx.attachmentsMeta.length > 0 ? ctx.attachmentsMeta : null,
    graphSpec: null,
    sources: null,
  });

  const [savedReply] = await db
    .insert(assistantMessages)
    .values({
      sessionId,
      userUid: ctx.userUid,
      role: 'assistant',
      content: cleanText,
      attachmentsMeta: null,
      graphSpec,
      sources: sources.length > 0 ? sources : null,
    })
    .returning();

  if (ctx.prompt.length >= 25 && cleanText.length >= 250 && sources.length > 0) {
    const cleanSummary = cleanText
      .replace(/\$\$[\s\S]*?\$\$/g, ' ')
      .replace(/#{1,6}\s*/g, '')
      .replace(/\*\*/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 360);
    saveResearchedTopicToKb({
      subjectId: ctx.subjectId,
      subjectName: ctx.subjectId === 'todas' ? 'Investigación General' : ctx.subjectId,
      level: 'Ampliado',
      groupName: 'Consultas Verificadas',
      topicTitle: ctx.prompt.slice(0, 120),
      summary: cleanSummary,
      formulasLatex: [],
      keyConcepts: sources.map((s) => s.title).slice(0, 4),
      examTips: 'Información investigada con fuentes web verificadas en tiempo real.',
    }).catch(() => {});
  }

  return { sessionId, savedReply };
}

// Academic AI Assistant: Real-time Server-Sent Events (SSE) Streaming via gemini-2.5-flash
app.post('/api/assistant/stream', requireAuth, async (req: AuthRequest, res) => {
  let ctx: PreparedAssistantContext;
  try {
    ctx = await prepareAssistantContext(req);
  } catch (err: any) {
    if (err instanceof AssistantValidationError) {
      return res.status(err.status).json({ error: err.message });
    }
    const friendly = getFriendlyGeminiError(err);
    return res.status(friendly.httpStatus).json({ error: friendly.message });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  const sendSse = (payload: Record<string, unknown>) => {
    if (clientClosed || res.writableEnded) return;
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendSse({ type: 'thinking', model: GEMINI_CHAT_MODEL });

  try {
    let rawReply = '';
    let sources: AssistantSource[] = [];
    let streamedWithSearch = false;
    const tryGoogleSearch = shouldUseGoogleSearch(
      ctx.userDisplayText,
      ctx.useWebSearch,
      ctx.mediaParts.length > 0
    );

    if (tryGoogleSearch) {
      try {
        const searchStream = streamContentWithRetry(
          {
            model: GEMINI_CHAT_MODEL,
            contents: {
              parts: [...ctx.mediaParts, { text: ctx.fullUserPrompt }],
            },
            config: {
              systemInstruction: ctx.systemInstruction,
              tools: [{ googleSearch: {} }],
            },
          },
          {
            fallbackModels: [GEMINI_FALLBACK_FREE_MODEL],
            maxAttemptsPerModel: 1,
            fallbackAttemptsPerModel: 1,
          }
        );

        for await (const chunk of searchStream) {
          if (clientClosed) break;
          streamedWithSearch = true;
          const delta = chunk.text || '';
          if (delta) {
            rawReply += delta;
            sendSse({ type: 'delta', text: delta });
          }
          const chunkSources = extractGroundedSources(chunk);
          if (chunkSources.length > 0) {
            sources = chunkSources;
          }
        }
      } catch (searchErr) {
        if (isQuotaError(searchErr)) {
          searchGroundingCooldownUntil = Date.now() + 15 * 60 * 1000;
        }
        if (streamedWithSearch && rawReply.trim()) {
          console.info('Google Search stream interrupted after partial output.');
        } else {
          streamedWithSearch = false;
          rawReply = '';
        }
      }
    }

    if (!streamedWithSearch && !clientClosed) {
      const wikiLang = ctx.subjectId === 'ingles-b-ns' ? 'en' : 'es';
      const wikiResult = await fetchWikipediaAcademicContext(ctx.userDisplayText, wikiLang);
      const enrichedSystemInstruction = wikiResult.contextText
        ? `${ctx.systemInstruction}\n\nREFERENCIAS ENCICLOPÉDICAS EN LÍNEA CONSULTADAS PARA ESTA BÚSQUEDA:\n${wikiResult.contextText}`
        : ctx.systemInstruction;

      const fallbackStream = streamContentWithRetry(
        {
          model: GEMINI_CHAT_MODEL,
          contents: {
            parts: [...ctx.mediaParts, { text: ctx.fullUserPrompt }],
          },
          config: {
            systemInstruction: enrichedSystemInstruction,
          },
        },
        {
          fallbackModels: [GEMINI_FREE_MODEL, GEMINI_FALLBACK_FREE_MODEL],
          maxAttemptsPerModel: 2,
          fallbackAttemptsPerModel: 2,
        }
      );

      for await (const chunk of fallbackStream) {
        if (clientClosed) break;
        const delta = chunk.text || '';
        if (delta) {
          rawReply += delta;
          sendSse({ type: 'delta', text: delta });
        }
        const chunkSources = extractGroundedSources(chunk);
        if (chunkSources.length > 0) {
          sources = chunkSources;
        }
      }

      if (sources.length === 0) {
        sources = wikiResult.sources;
      }
    }

    if (clientClosed) {
      if (!res.writableEnded) res.end();
      return;
    }

    const finalText = rawReply.trim() || 'No pude generar una respuesta académica en este momento.';
    const persisted = await persistAssistantExchange({
      ctx,
      rawReply: finalText,
      sources,
    });

    sendSse({
      type: 'done',
      sessionId: persisted.sessionId,
      message: persisted.savedReply,
    });
    res.end();
  } catch (error: any) {
    const friendly = getFriendlyGeminiError(error);
    console.warn(`Assistant stream unavailable (${friendly.httpStatus}): ${error?.message || error}`);
    sendSse({
      type: 'error',
      error: friendly.message,
      httpStatus: friendly.httpStatus,
    });
    if (!res.writableEnded) res.end();
  }
});

// Academic AI Assistant: Ask academic question (non-streaming JSON endpoint powered by gemini-2.5-flash)
app.post('/api/assistant/ask', requireAuth, async (req: AuthRequest, res) => {
  try {
    const ctx = await prepareAssistantContext(req);

    let response: any = null;
    let sources: AssistantSource[] = [];
    const tryGoogleSearch = shouldUseGoogleSearch(
      ctx.userDisplayText,
      ctx.useWebSearch,
      ctx.mediaParts.length > 0
    );

    if (tryGoogleSearch) {
      try {
        response = await generateContentWithRetry(
          {
            model: GEMINI_CHAT_MODEL,
            contents: {
              parts: [...ctx.mediaParts, { text: ctx.fullUserPrompt }],
            },
            config: {
              systemInstruction: ctx.systemInstruction,
              tools: [{ googleSearch: {} }],
            },
          },
          {
            fallbackModels: [GEMINI_FALLBACK_FREE_MODEL],
            maxAttemptsPerModel: 1,
            fallbackAttemptsPerModel: 1,
          }
        );
        sources = extractGroundedSources(response);
      } catch (searchErr) {
        if (isQuotaError(searchErr)) {
          searchGroundingCooldownUntil = Date.now() + 15 * 60 * 1000;
        }
      }
    }

    if (!response) {
      const wikiLang = ctx.subjectId === 'ingles-b-ns' ? 'en' : 'es';
      const wikiResult = await fetchWikipediaAcademicContext(ctx.userDisplayText, wikiLang);
      const enrichedSystemInstruction = wikiResult.contextText
        ? `${ctx.systemInstruction}\n\nREFERENCIAS ENCICLOPÉDICAS EN LÍNEA CONSULTADAS PARA ESTA BÚSQUEDA:\n${wikiResult.contextText}`
        : ctx.systemInstruction;

      response = await generateContentWithRetry(
        {
          model: GEMINI_CHAT_MODEL,
          contents: {
            parts: [...ctx.mediaParts, { text: ctx.fullUserPrompt }],
          },
          config: {
            systemInstruction: enrichedSystemInstruction,
          },
        },
        {
          fallbackModels: [GEMINI_FREE_MODEL, GEMINI_FALLBACK_FREE_MODEL],
          maxAttemptsPerModel: 2,
          fallbackAttemptsPerModel: 2,
        }
      );

      sources = wikiResult.sources;
    }

    const rawReply = (response.text || 'No pude generar una respuesta académica en este momento.').trim();
    if (sources.length === 0) {
      sources = extractGroundedSources(response);
    }

    const persisted = await persistAssistantExchange({
      ctx,
      rawReply,
      sources,
    });

    res.json({
      sessionId: persisted.sessionId,
      message: persisted.savedReply,
    });
  } catch (error: any) {
    if (error instanceof AssistantValidationError) {
      return res.status(error.status).json({ error: error.message });
    }
    const friendly = getFriendlyGeminiError(error);
    console.warn(`Assistant unavailable (${friendly.httpStatus}): ${error?.message || error}`);
    res.status(friendly.httpStatus).json({
      error: friendly.message,
    });
  }
});

async function startServer() {
  // Seed IB curriculum knowledge lazily once server boots (does not crash if DB transient)
  ensureIbKnowledgeSeeded().catch(() => {});

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    if (!process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });

    // When HMR is disabled (e.g. Cloud Run iframe preview), Vite 8's bundled
    // /@vite/client still opens a WebSocket to port 24678 and emits an unhandled
    // rejection. Serve a lightweight WebSocket-free client shim preserving CSS
    // style injection (updateStyle / removeStyle) and import.meta.hot no-ops.
    if (process.env.DISABLE_HMR === 'true') {
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id) || !("document" in globalThis)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (!("document" in globalThis)) return;
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext(_moduleUrl) {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== "." && url[0] !== "/")) return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
const BaseHTMLElement = typeof HTMLElement !== "undefined" ? HTMLElement : class {};
export class ErrorOverlay extends BaseHTMLElement {}
`);
      });
    }

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YACHAY OFFLINE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
