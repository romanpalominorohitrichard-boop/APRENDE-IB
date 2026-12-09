import crypto from 'crypto';
import { and, desc, eq, notInArray } from 'drizzle-orm';
import { Type } from '@google/genai';
import { db } from '../db/index.ts';
import { gameItems, userSeenItems } from '../db/schema.ts';
import { getTopicsContextForSubject } from '../db/knowledge.ts';
import {
  GEMINI_FALLBACK_FREE_MODEL,
  GEMINI_FREE_MODEL,
  generateContentWithRetry,
} from '../lib/gemini.ts';

export type GameModality = 'mcq' | 'case' | 'timeline' | 'lab' | 'vocab' | 'pairs';

export interface GameFetchRequest {
  userUid: string;
  gameId: string;
  subjectId: string;
  difficulty: string;
  count: number;
  excludeKeys?: string[];
  allowAiGeneration?: boolean;
}

export function mapGameIdToModality(gameId: string): GameModality {
  switch (gameId) {
    case 'casos-ib':
      return 'case';
    case 'linea-tiempo-ib':
      return 'timeline';
    case 'lab-ib':
      return 'lab';
    case 'palabras-accion':
      return 'vocab';
    case 'memoria-activa':
    case 'conecta-aprende':
      return 'pairs';
    case 'duelo-ib':
    case 'quiz-master':
    case 'mente-maestra':
    case 'math-challenge':
    default:
      return 'mcq';
  }
}

function makeItemKey(gameType: string, subjectId: string, signature: string): string {
  const normalized = signature
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N}\s+\-*/=^]/gu, '')
    .trim();
  const hash = crypto
    .createHash('sha256')
    .update(`${gameType}:${subjectId}:${normalized}`)
    .digest('hex')
    .slice(0, 24);
  return `${gameType}_${subjectId}_${hash}`;
}

const LATEX_PROMPT_RULES = `
REGLA OBLIGATORIA DE FORMATO DE ECUACIONES Y GRÁFICOS:
- Toda expresión matemática, fórmula física, ecuación química, fracción, exponente, raíz, integral, sumatoria, vector o unidad compuesta DEBE escribirse en LaTeX estándar delimitado por $...$ (en línea) o $$...$$ (bloque centrado).
- Ejemplo correcto: "Calcula el coeficiente cuando $$= (5 + \\frac{nx}{1!} + \\frac{n(n-1)x^2}{2!} + 2)$$" o "$$Q_{PE} = \\frac{CF}{P - CV_u}$$", "$$\\text{pH} = -\\log_{10}[H^+]$$", "$$v^2 = u^2 + 2as$$".
- NUNCA escribas fracciones como a/b en texto plano cuando representen fórmulas algebraicas o científicas: usa \\frac{a}{b} dentro de $...$.
- Si la asignatura es Inglés B (NS): redacta los enunciados, lecturas y opciones en inglés académico IB, pero incluye la guía pedagógica, pistas y explicación en español claro.

REGLA CRÍTICA DE EQUILIBRIO Y DISTRACTORES ("PALABRAS TRAMPA"):
- PROHIBIDO que la opción correcta sea notablemente más larga, detallada o técnica que los distractores: las 4 opciones (A, B, C, D) DEBEN tener extensión casi idéntica (máximo ±2 palabras de diferencia entre sí).
- Los 3 distractores DEBEN usar terminología académica auténtica de la misma asignatura ("palabras trampa" verosímiles, errores conceptuales frecuentes o inversión sutil de causa/efecto) para exigir análisis real del estudiante. NUNCA uses opciones absurdas o ridículas.
- Distribuye aleatoriamente correctIndex entre 0, 1, 2 y 3 (evita concentrar respuestas en la B).
`;

async function generateNewItemsWithGemini(
  modality: GameModality,
  gameId: string,
  subjectId: string,
  difficulty: string,
  batchCount: number,
  avoidSnippets: string[]
): Promise<{ itemKey: string; subjectId: string; topicTag: string; payload: Record<string, unknown> }[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const topics = await getTopicsContextForSubject(subjectId);
  const topicContextText = topics
    .slice(0, 8)
    .map(
      (t) =>
        `• ${t.subjectName} (${t.level}) - ${t.topicTitle}: ${t.summary} | Fórmulas: ${t.formulasLatex.join('; ')} | Consejos: ${t.examTips}`
    )
    .join('\n');

  const avoidText =
    avoidSnippets.length > 0
      ? `\nTEMAS O ENUNCIADOS YA VISTOS POR EL ESTUDIANTE (PROHIBIDO REPETIRLOS O PARAFRASEARLOS):\n- ${avoidSnippets.slice(0, 20).join('\n- ')}`
      : '';

  const subjectScope =
    subjectId === 'todas'
      ? 'Todas las 13 asignaturas del IB (Lengua A NS, Inglés B NS, Historia NS, Gestión Empresarial NM, Sociedad Digital NM, Biología NM, Física NM, Química NM, SAS NM, CDES NM, Mat. AA NM, Mat. AI NM, Artes Visuales NM)'
      : topics[0]
      ? `${topics[0].subjectName} (${topics[0].level})`
      : subjectId;

  const gameContextHint =
    gameId === 'math-challenge'
      ? 'Enfócate en problemas cuantitativos, cálculo, física numérica, estequiometría o finanzas empresariales con resolución paso a paso en LaTeX.'
      : gameId === 'mente-maestra'
      ? 'Enfócate en razonamiento deductivo, patrones lógicos, análisis cuantitativo y pensamiento crítico IB.'
      : 'Enfócate en preguntas auténticas tipo examen oficial IB con rigor académico de secundaria avanzada (COAR).';

  if (modality === 'mcq') {
    const response = await generateContentWithRetry(
      {
        model: GEMINI_FREE_MODEL,
        contents: `Genera exactamente ${batchCount} preguntas inéditas de opción múltiple (4 opciones A-D) para el juego "${gameId}".
Asignatura objetivo: ${subjectScope}.
Dificultad: ${difficulty}.
${gameContextHint}

BASE DE CONOCIMIENTO OFICIAL IB:
${topicContextText}
${avoidText}`,
        config: {
          systemInstruction: `Eres el motor generador de preguntas académicas de YACHAY OFFLINE (COAR Apurímac - Programa del Diploma IB). Generas ítems completamente originales, rigurosos y verificables. ${LATEX_PROMPT_RULES}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subjectId: { type: Type.STRING },
                subjectLabel: { type: Type.STRING },
                commandTerm: { type: Type.STRING },
                topicTag: { type: Type.STRING },
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctIndex: { type: Type.INTEGER },
                hints: { type: Type.ARRAY, items: { type: Type.STRING } },
                explanation: { type: Type.STRING },
                stepByStep: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'subjectId',
                'subjectLabel',
                'commandTerm',
                'topicTag',
                'question',
                'options',
                'correctIndex',
                'hints',
                'explanation',
              ],
            },
          },
        },
      },
      { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
    );

    const parsed = JSON.parse((response.text || '[]').trim());
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && item.question && Array.isArray(item.options) && item.options.length === 4)
      .map((item) => {
        const resolvedSubj = subjectId === 'todas' ? String(item.subjectId || 'mat-aa-nm') : subjectId;
        const rawOptions = item.options.map((o: unknown) => String(o));
        const safeCorrect = Math.max(0, Math.min(3, Number(item.correctIndex) || 0));
        const paired: { text: string; ok: boolean }[] = rawOptions.map((text: string, idx: number) => ({ text, ok: idx === safeCorrect }));
        for (let i = paired.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [paired[i], paired[j]] = [paired[j], paired[i]];
        }
        const shuffledCorrect = Math.max(0, paired.findIndex((p) => p.ok));
        const safeHints = Array.isArray(item.hints) && item.hints.length >= 2
          ? [String(item.hints[0]), String(item.hints[1])]
          : [String(item.hints?.[0] || 'Analiza los datos y la fórmula clave del tema.'), String(item.explanation || '')];
        const key = makeItemKey(modality, resolvedSubj, String(item.question));
        return {
          itemKey: key,
          subjectId: resolvedSubj,
          topicTag: String(item.topicTag || 'Tema IB'),
          payload: {
            id: key,
            subjectId: resolvedSubj,
            subjectLabel: String(item.subjectLabel || subjectScope),
            difficulty,
            commandTerm: String(item.commandTerm || 'Determinar'),
            topicTag: String(item.topicTag || 'Programa del Diploma IB'),
            question: String(item.question),
            options: paired.map((p) => p.text),
            correctIndex: shuffledCorrect,
            hints: safeHints,
            explanation: String(item.explanation || ''),
            stepByStep: Array.isArray(item.stepByStep)
              ? item.stepByStep.map((s: unknown) => String(s))
              : [safeHints[1], String(item.explanation || '')],
          },
        };
      });
  }

  if (modality === 'case') {
    const response = await generateContentWithRetry(
      {
        model: GEMINI_FREE_MODEL,
        contents: `Genera exactamente ${batchCount} estudios de caso inéditos estilo Prueba 1 / Prueba 2 del IB para "${subjectScope}" en nivel ${difficulty}. Cada caso incluye un estímulo textual o cuantitativo con datos/fórmulas y 3 preguntas argumentativas de 4 opciones.
BASE DE CONOCIMIENTO OFICIAL IB:
${topicContextText}
${avoidText}`,
        config: {
          systemInstruction: `Eres evaluador oficial de Prueba 1 y Prueba 2 del IB. Genera casos originales con fuentes verosímiles y rúbricas precisas. ${LATEX_PROMPT_RULES}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subjectId: { type: Type.STRING },
                subjectLabel: { type: Type.STRING },
                paperLabel: { type: Type.STRING },
                title: { type: Type.STRING },
                stimulusExcerpt: { type: Type.STRING },
                sourceAttribution: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      prompt: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctIndex: { type: Type.INTEGER },
                      hint: { type: Type.STRING },
                      rubricNote: { type: Type.STRING },
                    },
                    required: ['prompt', 'options', 'correctIndex', 'hint', 'rubricNote'],
                  },
                },
              },
              required: ['subjectId', 'subjectLabel', 'paperLabel', 'title', 'stimulusExcerpt', 'sourceAttribution', 'tasks'],
            },
          },
        },
      },
      { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
    );

    const parsed = JSON.parse((response.text || '[]').trim());
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c) => c && c.title && c.stimulusExcerpt && Array.isArray(c.tasks) && c.tasks.length > 0)
      .map((c) => {
        const resolvedSubj = subjectId === 'todas' ? String(c.subjectId || 'historia-ns') : subjectId;
        const key = makeItemKey(modality, resolvedSubj, `${c.title} ${c.stimulusExcerpt.slice(0, 80)}`);
        return {
          itemKey: key,
          subjectId: resolvedSubj,
          topicTag: String(c.title),
          payload: {
            id: key,
            subjectId: resolvedSubj,
            subjectLabel: String(c.subjectLabel || subjectScope),
            paperLabel: String(c.paperLabel || 'Prueba 1 / 2 IB'),
            title: String(c.title),
            stimulusExcerpt: String(c.stimulusExcerpt),
            sourceAttribution: String(c.sourceAttribution || 'Fuente de análisis académico IB'),
            tasks: c.tasks.slice(0, 3).map((t: any, idx: number) => {
              const rawOpts = Array.isArray(t.options) ? t.options.slice(0, 4).map(String) : ['A', 'B', 'C', 'D'];
              const safeIdx = Math.max(0, Math.min(3, Number(t.correctIndex) || 0));
              const paired: { text: string; ok: boolean }[] = rawOpts.map((text: string, oIdx: number) => ({ text, ok: oIdx === safeIdx }));
              for (let i = paired.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [paired[i], paired[j]] = [paired[j], paired[i]];
              }
              return {
                id: `${key}-t${idx}`,
                prompt: String(t.prompt),
                options: paired.map((p) => p.text),
                correctIndex: Math.max(0, paired.findIndex((p) => p.ok)),
                hint: String(t.hint || ''),
                rubricNote: String(t.rubricNote || ''),
              };
            }),
          },
        };
      });
  }

  if (modality === 'timeline') {
    const response = await generateContentWithRetry(
      {
        model: GEMINI_FREE_MODEL,
        contents: `Genera exactamente ${batchCount} desafíos inéditos de Secuencia Cronológica/Procesos (5 etapas ordenadas por orderIndex 1..5) y 3 pares Causa-Efecto para "${subjectScope}" en dificultad ${difficulty}.
BASE DE CONOCIMIENTO IB:
${topicContextText}
${avoidText}`,
        config: {
          systemInstruction: `Eres especialista pedagógico del IB. Crea secuencias lógicas, históricas o científicas exactas (5 etapas + 3 pares causa-efecto). ${LATEX_PROMPT_RULES}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subjectId: { type: Type.STRING },
                subjectLabel: { type: Type.STRING },
                title: { type: Type.STRING },
                sequenceDescription: { type: Type.STRING },
                insight: { type: Type.STRING },
                stages: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      dateOrPhase: { type: Type.STRING },
                      orderIndex: { type: Type.INTEGER },
                    },
                    required: ['label', 'dateOrPhase', 'orderIndex'],
                  },
                },
                causeEffects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      cause: { type: Type.STRING },
                      effect: { type: Type.STRING },
                    },
                    required: ['cause', 'effect'],
                  },
                },
              },
              required: ['subjectId', 'subjectLabel', 'title', 'sequenceDescription', 'insight', 'stages', 'causeEffects'],
            },
          },
        },
      },
      { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
    );

    const parsed = JSON.parse((response.text || '[]').trim());
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((tl) => tl && tl.title && Array.isArray(tl.stages) && tl.stages.length >= 4)
      .map((tl) => {
        const resolvedSubj = subjectId === 'todas' ? String(tl.subjectId || 'historia-ns') : subjectId;
        const key = makeItemKey(modality, resolvedSubj, String(tl.title));
        return {
          itemKey: key,
          subjectId: resolvedSubj,
          topicTag: String(tl.title),
          payload: {
            id: key,
            subjectId: resolvedSubj,
            subjectLabel: String(tl.subjectLabel || subjectScope),
            title: String(tl.title),
            sequenceDescription: String(tl.sequenceDescription),
            insight: String(tl.insight),
            stages: tl.stages.slice(0, 5).map((s: any, i: number) => ({
              id: `${key}-s${i}`,
              label: String(s.label),
              dateOrPhase: String(s.dateOrPhase),
              orderIndex: Number(s.orderIndex) || i + 1,
            })),
            causeEffects: (tl.causeEffects || []).slice(0, 3).map((ce: any, i: number) => ({
              id: `${key}-ce${i}`,
              cause: String(ce.cause),
              effect: String(ce.effect),
            })),
          },
        };
      });
  }

  if (modality === 'lab') {
    const response = await generateContentWithRetry(
      {
        model: GEMINI_FREE_MODEL,
        contents: `Genera exactamente ${batchCount} retos de clasificación conceptual de Laboratorio IB para "${subjectScope}" en nivel ${difficulty}. Cada reto tiene exactamente 3 categorías (buckets) y 6 ítems para clasificar (bucketIndex 0, 1 o 2).
BASE DE CONOCIMIENTO IB:
${topicContextText}
${avoidText}`,
        config: {
          systemInstruction: `Eres profesor de laboratorio y modelación del Programa del Diploma IB. ${LATEX_PROMPT_RULES}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subjectId: { type: Type.STRING },
                subjectLabel: { type: Type.STRING },
                title: { type: Type.STRING },
                instruction: { type: Type.STRING },
                buckets: { type: Type.ARRAY, items: { type: Type.STRING } },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      bucketIndex: { type: Type.INTEGER },
                    },
                    required: ['text', 'bucketIndex'],
                  },
                },
                explanation: { type: Type.STRING },
              },
              required: ['subjectId', 'subjectLabel', 'title', 'instruction', 'buckets', 'items', 'explanation'],
            },
          },
        },
      },
      { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
    );

    const parsed = JSON.parse((response.text || '[]').trim());
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && r.title && Array.isArray(r.buckets) && r.buckets.length === 3 && Array.isArray(r.items))
      .map((r) => {
        const resolvedSubj = subjectId === 'todas' ? String(r.subjectId || 'quimica-nm') : subjectId;
        const key = makeItemKey(modality, resolvedSubj, String(r.title));
        return {
          itemKey: key,
          subjectId: resolvedSubj,
          topicTag: String(r.title),
          payload: {
            id: key,
            subjectId: resolvedSubj,
            subjectLabel: String(r.subjectLabel || subjectScope),
            title: String(r.title),
            instruction: String(r.instruction),
            buckets: r.buckets.slice(0, 3).map(String),
            items: r.items.slice(0, 6).map((it: any, idx: number) => ({
              id: `${key}-i${idx}`,
              text: String(it.text),
              bucketIndex: Math.max(0, Math.min(2, Number(it.bucketIndex) || 0)),
            })),
            explanation: String(r.explanation || ''),
          },
        };
      });
  }

  if (modality === 'vocab') {
    const response = await generateContentWithRetry(
      {
        model: GEMINI_FREE_MODEL,
        contents: `Genera exactamente ${batchCount} desafíos léxicos/conceptuales inéditos para el juego "Palabras en Acción" sobre "${subjectScope}" en nivel ${difficulty}.
Usa tipos: "Adivina la Palabra" (targetWord en MAYÚSCULAS sin espacios ni tildes, de 5 a 12 letras) o "Sinónimos en Contexto" (4 opciones y correctOptionIndex 0..3).
BASE DE CONOCIMIENTO IB:
${topicContextText}
${avoidText}`,
        config: {
          systemInstruction: `Eres diseñador de vocabulario académico IB. targetWord debe ser una sola palabra clave sin espacios ni caracteres especiales. ${LATEX_PROMPT_RULES}`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subjectId: { type: Type.STRING },
                type: { type: Type.STRING },
                targetWord: { type: Type.STRING },
                clue: { type: Type.STRING },
                category: { type: Type.STRING },
                explanation: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctOptionIndex: { type: Type.INTEGER },
              },
              required: ['subjectId', 'type', 'targetWord', 'clue', 'category', 'explanation'],
            },
          },
        },
      },
      { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
    );

    const parsed = JSON.parse((response.text || '[]').trim());
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((w) => w && w.targetWord && w.clue)
      .map((w) => {
        const cleanWord = String(w.targetWord)
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^A-Za-z]/g, '')
          .toUpperCase();
        const resolvedSubj = subjectId === 'todas' ? String(w.subjectId || 'lengua-a-ns') : subjectId;
        const isChoice = String(w.type).includes('Sinónimo') && Array.isArray(w.options) && w.options.length === 4;
        const key = makeItemKey(modality, resolvedSubj, `${cleanWord} ${w.clue}`);
        return {
          itemKey: key,
          subjectId: resolvedSubj,
          topicTag: cleanWord,
          payload: {
            id: key,
            subjectId: resolvedSubj,
            type: isChoice ? 'Sinónimos en Contexto' : 'Adivina la Palabra',
            targetWord: cleanWord || 'ANALISIS',
            clue: String(w.clue),
            category: String(w.category || subjectScope),
            explanation: String(w.explanation || ''),
            ...(isChoice
              ? {
                  options: w.options.map(String),
                  correctOptionIndex: Math.max(0, Math.min(3, Number(w.correctOptionIndex) || 0)),
                }
              : {}),
          },
        };
      });
  }

  // 'pairs' modality (Memoria Activa & Conecta y Aprende)
  const response = await generateContentWithRetry(
    {
      model: GEMINI_FREE_MODEL,
      contents: `Genera exactamente ${batchCount} conjuntos de emparejamiento conceptual (6 pares cada conjunto) sobre "${subjectScope}" en nivel ${difficulty}.
BASE DE CONOCIMIENTO IB:
${topicContextText}
${avoidText}`,
      config: {
        systemInstruction: `Eres diseñador curricular del IB. Crea pares exactos de concepto-definición, fórmula-significado o causa-efecto. ${LATEX_PROMPT_RULES}`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subjectId: { type: Type.STRING },
              title: { type: Type.STRING },
              subjectLabel: { type: Type.STRING },
              description: { type: Type.STRING },
              pairs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    leftText: { type: Type.STRING },
                    leftCategory: { type: Type.STRING },
                    rightText: { type: Type.STRING },
                    rightCategory: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['leftText', 'leftCategory', 'rightText', 'rightCategory', 'explanation'],
                },
              },
            },
            required: ['subjectId', 'title', 'subjectLabel', 'description', 'pairs'],
          },
        },
      },
    },
    { fallbackModels: [GEMINI_FALLBACK_FREE_MODEL], maxAttemptsPerModel: 2 }
  );

  const parsed = JSON.parse((response.text || '[]').trim());
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((set) => set && set.title && Array.isArray(set.pairs) && set.pairs.length >= 4)
    .map((set) => {
      const resolvedSubj = subjectId === 'todas' ? String(set.subjectId || 'biologia-nm') : subjectId;
      const key = makeItemKey(modality, resolvedSubj, String(set.title));
      return {
        itemKey: key,
        subjectId: resolvedSubj,
        topicTag: String(set.title),
        payload: {
          id: key,
          subjectId: resolvedSubj,
          title: String(set.title),
          subjectLabel: String(set.subjectLabel || subjectScope),
          description: String(set.description),
          pairs: set.pairs.slice(0, 6).map((p: any, idx: number) => ({
            id: `${key}-p${idx}`,
            leftText: String(p.leftText),
            leftCategory: String(p.leftCategory || 'Concepto'),
            rightText: String(p.rightText),
            rightCategory: String(p.rightCategory || 'Definición IB'),
            explanation: String(p.explanation),
          })),
        },
      };
    });
}

export async function fetchUnseenGameItems(req: GameFetchRequest) {
  const modality = mapGameIdToModality(req.gameId);
  const targetCount = Math.max(1, Math.min(10, req.count || 6));

  // 1. Gather all itemKeys already seen by this user in PostgreSQL
  const seenRows = await db
    .select({ itemKey: userSeenItems.itemKey })
    .from(userSeenItems)
    .where(eq(userSeenItems.userUid, req.userUid));

  const excludeSet = new Set<string>(seenRows.map((r) => r.itemKey));
  if (Array.isArray(req.excludeKeys)) {
    req.excludeKeys.forEach((k) => {
      if (typeof k === 'string' && k.length > 0) excludeSet.add(k);
    });
  }
  const excludeArray = Array.from(excludeSet);

  // 2. Query unseen items from PostgreSQL
  const conditions = [eq(gameItems.gameType, modality), eq(gameItems.difficulty, req.difficulty)];
  if (req.subjectId !== 'todas') {
    conditions.push(eq(gameItems.subjectId, req.subjectId));
  }
  if (excludeArray.length > 0) {
    conditions.push(notInArray(gameItems.itemKey, excludeArray));
  }

  let available = await db
    .select()
    .from(gameItems)
    .where(and(...conditions))
    .orderBy(desc(gameItems.createdAt))
    .limit(targetCount);

  // 3. Only generate new items via Gemini when explicitly requested (preserves free-tier quota)
  if (req.allowAiGeneration === true && available.length < targetCount) {
    const missing = targetCount - available.length;
    const recentSnippets = available.map((a) => a.topicTag);
    const seenExisting = await db
      .select({ topicTag: gameItems.topicTag, payload: gameItems.payload })
      .from(gameItems)
      .where(eq(gameItems.gameType, modality))
      .orderBy(desc(gameItems.createdAt))
      .limit(18);

    const avoidList = [
      ...recentSnippets,
      ...seenExisting.map((r) => {
        const q = (r.payload as any)?.question || (r.payload as any)?.title || r.topicTag;
        return String(q).slice(0, 100);
      }),
    ];

    const generated = await generateNewItemsWithGemini(
      modality,
      req.gameId,
      req.subjectId,
      req.difficulty,
      Math.max(missing, modality === 'mcq' ? Math.min(8, missing + 2) : missing),
      avoidList
    );

    if (generated.length > 0) {
      await db
        .insert(gameItems)
        .values(
          generated.map((g) => ({
            itemKey: g.itemKey,
            gameType: modality,
            subjectId: g.subjectId,
            difficulty: req.difficulty,
            topicTag: g.topicTag,
            payload: g.payload,
            generatedByAi: true,
          }))
        )
        .onConflictDoNothing();

      // Re-query unseen items now including newly generated ones
      available = await db
        .select()
        .from(gameItems)
        .where(and(...conditions))
        .orderBy(desc(gameItems.createdAt))
        .limit(targetCount);
    }
  }

  // 4. Mark returned items as seen for this student so they never repeat
  if (available.length > 0) {
    await db
      .insert(userSeenItems)
      .values(
        available.map((item) => ({
          userUid: req.userUid,
          gameId: req.gameId,
          itemKey: item.itemKey,
        }))
      )
      .onConflictDoNothing();
  }

  return {
    modality,
    items: available.map((a) => ({
      itemKey: a.itemKey,
      generatedByAi: a.generatedByAi,
      ...a.payload,
    })),
  };
}
