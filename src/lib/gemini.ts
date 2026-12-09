import {
  GoogleGenAI,
  type GenerateContentParameters,
  type GenerateContentResponse,
} from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY is not configured in environment variables.');
}

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Strictly free-tier eligible models (no billing required)
export const GEMINI_CHAT_MODEL = 'gemini-3.1-flash-lite';
export const GEMINI_FREE_MODEL = 'gemini-3.1-flash-lite';
export const GEMINI_FALLBACK_FREE_MODEL = 'gemini-2.5-flash';
export const GEMINI_TRANSCRIBE_MODEL = 'gemini-3.1-flash-lite';

const MODEL_COOLDOWN_MS = 3 * 60 * 1000;
const modelCooldownUntil = new Map<string, number>();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function markModelCooldown(modelName: string): void {
  modelCooldownUntil.set(modelName, Date.now() + MODEL_COOLDOWN_MS);
}

function orderModelsByCooldown(candidates: string[]): string[] {
  const unique = Array.from(new Set(candidates.filter(Boolean)));
  const now = Date.now();
  const ready: string[] = [];
  const cooling: { model: string; until: number }[] = [];

  for (const model of unique) {
    const until = modelCooldownUntil.get(model) ?? 0;
    if (now >= until) {
      ready.push(model);
    } else {
      cooling.push({ model, until });
    }
  }

  cooling.sort((a, b) => a.until - b.until);
  return [...ready, ...cooling.map((c) => c.model)];
}

function sanitizeParamsForModel(
  params: GenerateContentParameters,
  modelName: string
): GenerateContentParameters {
  // thinkingLevel is only valid on Gemini 4 / Gemini 3 Pro models; omit on flash-lite & gemini-2.5-flash
  const supportsThinkingLevel = modelName.startsWith('gemini-4-');

  if (!supportsThinkingLevel && params.config?.thinkingConfig) {
    return {
      ...params,
      model: modelName,
      config: {
        ...params.config,
        thinkingConfig: undefined,
      },
    };
  }

  return {
    ...params,
    model: modelName,
  };
}

interface ParsedGeminiError {
  status?: number;
  codeStr?: string;
  rawMessage: string;
}

function parseGeminiError(err: unknown): ParsedGeminiError {
  const anyErr = err as any;
  let status: number | undefined =
    typeof anyErr?.status === 'number'
      ? anyErr.status
      : typeof anyErr?.code === 'number'
      ? anyErr.code
      : undefined;
  let codeStr: string | undefined =
    typeof anyErr?.status === 'string'
      ? anyErr.status
      : typeof anyErr?.code === 'string'
      ? anyErr.code
      : undefined;
  let rawMessage =
    err instanceof Error ? err.message : typeof err === 'string' ? err : JSON.stringify(err || {});

  if (rawMessage && rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage);
      const inner = parsed?.error || parsed;
      if (typeof inner?.code === 'number') status = inner.code;
      if (typeof inner?.status === 'string') codeStr = inner.status;
      if (typeof inner?.message === 'string') rawMessage = inner.message;
    } catch {
      // keep rawMessage
    }
  }

  return { status, codeStr, rawMessage };
}

export function isQuotaError(err: unknown): boolean {
  const parsed = parseGeminiError(err);
  if (parsed.status === 429 || parsed.codeStr?.toUpperCase() === 'RESOURCE_EXHAUSTED') {
    return true;
  }
  const lower = parsed.rawMessage.toLowerCase();
  return (
    lower.includes('exceeded your current quota') ||
    lower.includes('resource_exhausted') ||
    lower.includes('rate limit')
  );
}

function isTransientError(parsed: ParsedGeminiError): boolean {
  if (parsed.status && [429, 500, 502, 503, 504].includes(parsed.status)) {
    return true;
  }
  if (
    parsed.codeStr &&
    ['UNAVAILABLE', 'RESOURCE_EXHAUSTED', 'INTERNAL', 'ABORTED', 'DEADLINE_EXCEEDED'].includes(
      parsed.codeStr.toUpperCase()
    )
  ) {
    return true;
  }
  const lower = parsed.rawMessage.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable') ||
    lower.includes('try again later') ||
    lower.includes('temporarily') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('fetch failed')
  );
}

export function getFriendlyGeminiError(err: unknown): { httpStatus: number; message: string } {
  if (err instanceof Error && err.message === 'GEMINI_API_KEY_MISSING') {
    return {
      httpStatus: 503,
      message: 'La clave gratuita de Gemini aún no está configurada en Settings > Secrets.',
    };
  }

  const parsed = parseGeminiError(err);
  const lower = parsed.rawMessage.toLowerCase();

  if (
    parsed.status === 403 ||
    parsed.codeStr === 'PERMISSION_DENIED' ||
    lower.includes('api key not valid') ||
    lower.includes('api_key_invalid')
  ) {
    return {
      httpStatus: 403,
      message:
        'La clave de Gemini no es válida o no tiene permisos. Verifica tu clave en Settings > Secrets.',
    };
  }

  if (
    parsed.status === 503 ||
    parsed.codeStr === 'UNAVAILABLE' ||
    lower.includes('high demand') ||
    lower.includes('unavailable')
  ) {
    return {
      httpStatus: 503,
      message:
        'El servicio gratuito de IA tiene alta demanda en este momento. Espera unos segundos y pulsa "Reintentar".',
    };
  }

  if (parsed.status === 429 || parsed.codeStr === 'RESOURCE_EXHAUSTED') {
    return {
      httpStatus: 429,
      message:
        'Se alcanzó temporalmente el límite por minuto del nivel gratuito de Gemini. Espera unos segundos y pulsa "Reintentar".',
    };
  }

  return {
    httpStatus: parsed.status && parsed.status >= 400 && parsed.status < 600 ? parsed.status : 500,
    message: 'No se pudo completar la respuesta con la IA en este momento. Inténtalo nuevamente.',
  };
}

export async function generateContentWithRetry(
  params: GenerateContentParameters,
  options?: {
    fallbackModels?: string[];
    maxAttemptsPerModel?: number;
    fallbackAttemptsPerModel?: number;
  }
): Promise<GenerateContentResponse> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const defaultFallbacks = options?.fallbackModels ?? [GEMINI_FALLBACK_FREE_MODEL];
  const models = orderModelsByCooldown([params.model, ...defaultFallbacks]);
  const maxAttempts = options?.maxAttemptsPerModel ?? 2;
  const fallbackMaxAttempts = options?.fallbackAttemptsPerModel ?? 2;
  let lastError: unknown;

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const modelName = models[mIdx];
    const attemptsForThisModel = mIdx === 0 ? maxAttempts : fallbackMaxAttempts;
    const callParams = sanitizeParamsForModel(params, modelName);

    for (let attempt = 1; attempt <= attemptsForThisModel; attempt++) {
      try {
        return await ai.models.generateContent(callParams);
      } catch (err) {
        lastError = err;
        const parsed = parseGeminiError(err);
        const transient = isTransientError(parsed);
        const quotaHit =
          parsed.status === 429 ||
          parsed.codeStr?.toUpperCase() === 'RESOURCE_EXHAUSTED' ||
          parsed.rawMessage.toLowerCase().includes('quota');
        const isModelMissing =
          parsed.status === 404 || parsed.codeStr?.toUpperCase() === 'NOT_FOUND';

        if (quotaHit) {
          markModelCooldown(modelName);
          if (mIdx < models.length - 1) {
            console.info(`Switching Gemini model from ${modelName} due to free-tier rate/quota limit.`);
            break;
          }
        }

        if (isModelMissing && mIdx < models.length - 1) {
          break;
        }

        if (!transient) {
          throw err;
        }

        if (attempt < attemptsForThisModel) {
          const backoffMs = 450 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 150);
          await sleep(backoffMs);
        }
      }
    }
  }

  throw lastError;
}

export async function* streamContentWithRetry(
  params: GenerateContentParameters,
  options?: {
    fallbackModels?: string[];
    maxAttemptsPerModel?: number;
    fallbackAttemptsPerModel?: number;
  }
): AsyncGenerator<GenerateContentResponse, void, unknown> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const defaultFallbacks = options?.fallbackModels ?? [GEMINI_FALLBACK_FREE_MODEL];
  const models = orderModelsByCooldown([params.model, ...defaultFallbacks]);
  const maxAttempts = options?.maxAttemptsPerModel ?? 2;
  const fallbackMaxAttempts = options?.fallbackAttemptsPerModel ?? 2;
  let lastError: unknown;

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const modelName = models[mIdx];
    const attemptsForThisModel = mIdx === 0 ? maxAttempts : fallbackMaxAttempts;
    const callParams = sanitizeParamsForModel(params, modelName);

    for (let attempt = 1; attempt <= attemptsForThisModel; attempt++) {
      let emittedAny = false;
      try {
        const stream = await ai.models.generateContentStream(callParams);
        for await (const chunk of stream) {
          emittedAny = true;
          yield chunk;
        }
        return;
      } catch (err) {
        lastError = err;
        if (emittedAny) {
          throw err;
        }

        const parsed = parseGeminiError(err);
        const transient = isTransientError(parsed);
        const quotaHit =
          parsed.status === 429 ||
          parsed.codeStr?.toUpperCase() === 'RESOURCE_EXHAUSTED' ||
          parsed.rawMessage.toLowerCase().includes('quota');
        const isModelMissing =
          parsed.status === 404 || parsed.codeStr?.toUpperCase() === 'NOT_FOUND';

        if (quotaHit) {
          markModelCooldown(modelName);
          if (mIdx < models.length - 1) {
            console.info(`Switching Gemini stream from ${modelName} due to free-tier rate/quota limit.`);
            break;
          }
        }

        if (isModelMissing && mIdx < models.length - 1) {
          break;
        }

        if (!transient) {
          throw err;
        }

        if (attempt < attemptsForThisModel) {
          const backoffMs = 450 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 150);
          await sleep(backoffMs);
        }
      }
    }
  }

  throw lastError;
}
