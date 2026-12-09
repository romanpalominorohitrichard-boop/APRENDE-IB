import { auth } from '../firebase';
import {
  AssistantMessage,
  AssistantSession,
  IBTopicRecord,
} from '../types';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Debes iniciar sesión para acceder a esta función.');
  }
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = await getAuthHeaders();
  const response = await fetch(url, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Error de red (${response.status})`);
  }
  return data as T;
}

export async function fetchTopics(subjectId = 'todas'): Promise<IBTopicRecord[]> {
  const res = await apiFetch<{ topics: IBTopicRecord[] }>(
    `/api/topics?subjectId=${encodeURIComponent(subjectId)}`
  );
  return res.topics || [];
}

export async function refreshTopicsAi(subjectId = 'todas', focusQuery?: string): Promise<IBTopicRecord[]> {
  const res = await apiFetch<{ topics: IBTopicRecord[] }>('/api/topics/refresh', {
    method: 'POST',
    body: JSON.stringify({ subjectId, focusQuery }),
  });
  return res.topics || [];
}

export async function fetchAiGameItems<T = Record<string, unknown>>(params: {
  gameId: string;
  subjectId: string;
  difficulty: string;
  count: number;
  excludeKeys: string[];
}): Promise<{ modality: string; items: T[] }> {
  return apiFetch<{ modality: string; items: T[] }>('/api/games/questions', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function markSeenGameItems(gameId: string, itemKeys: string[]): Promise<void> {
  if (itemKeys.length === 0) return;
  await apiFetch('/api/games/seen', {
    method: 'POST',
    body: JSON.stringify({ gameId, itemKeys }),
  });
}

export async function listAssistantSessions(): Promise<AssistantSession[]> {
  const res = await apiFetch<{ sessions: AssistantSession[] }>('/api/assistant/sessions');
  return res.sessions || [];
}

export async function getAssistantSession(sessionId: number): Promise<{
  session: AssistantSession;
  messages: AssistantMessage[];
}> {
  return apiFetch<{ session: AssistantSession; messages: AssistantMessage[] }>(
    `/api/assistant/sessions/${sessionId}`
  );
}

export async function deleteAssistantSession(sessionId: number): Promise<void> {
  await apiFetch(`/api/assistant/sessions/${sessionId}`, { method: 'DELETE' });
}

export async function clearAllAssistantSessions(): Promise<void> {
  await apiFetch('/api/assistant/sessions', { method: 'DELETE' });
}

export async function transcribeVoiceAudio(audioBase64: string, mimeType: string): Promise<string> {
  const res = await apiFetch<{ text: string }>('/api/assistant/transcribe', {
    method: 'POST',
    body: JSON.stringify({ audioBase64, mimeType }),
  });
  return res.text || '';
}

export interface AssistantAttachmentPayload {
  name: string;
  mimeType: string;
  dataBase64: string;
}

export async function askAcademicAssistant(params: {
  prompt: string;
  subjectId: string;
  sessionId?: number | null;
  attachments?: AssistantAttachmentPayload[];
  useWebSearch?: boolean;
}): Promise<{ sessionId: number; message: AssistantMessage }> {
  return apiFetch<{ sessionId: number; message: AssistantMessage }>('/api/assistant/ask', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function streamAcademicAssistant(
  params: {
    prompt: string;
    subjectId: string;
    sessionId?: number | null;
    attachments?: AssistantAttachmentPayload[];
    useWebSearch?: boolean;
  },
  callbacks: {
    onThinking?: () => void;
    onDelta: (text: string) => void;
    signal?: AbortSignal;
  }
): Promise<{ sessionId: number; message: AssistantMessage }> {
  const headers = await getAuthHeaders();
  const response = await fetch('/api/assistant/stream', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
    signal: callbacks.signal,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data?.error || `Error de red (${response.status})`);
  }

  if (!response.body) {
    throw new Error('Tu navegador no admite lectura en tiempo real.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let completedResult: { sessionId: number; message: AssistantMessage } | null = null;

  const processEventBlock = (block: string) => {
    const lines = block.split(/\r?\n/);
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      let evt: any;
      try {
        evt = JSON.parse(jsonStr);
      } catch {
        continue;
      }

      if (evt.type === 'thinking') {
        callbacks.onThinking?.();
      } else if (evt.type === 'delta' && typeof evt.text === 'string') {
        callbacks.onDelta(evt.text);
      } else if (evt.type === 'error') {
        throw new Error(evt.error || 'No se pudo completar la respuesta.');
      } else if (evt.type === 'done' && evt.message) {
        completedResult = {
          sessionId: Number(evt.sessionId),
          message: evt.message as AssistantMessage,
        };
      }
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex = buffer.indexOf('\n\n');
    while (sepIndex !== -1) {
      const eventBlock = buffer.slice(0, sepIndex);
      buffer = buffer.slice(sepIndex + 2);
      processEventBlock(eventBlock);
      sepIndex = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    processEventBlock(buffer);
  }

  if (!completedResult) {
    throw new Error('La conexión en tiempo real se interrumpió antes de finalizar.');
  }

  return completedResult;
}
