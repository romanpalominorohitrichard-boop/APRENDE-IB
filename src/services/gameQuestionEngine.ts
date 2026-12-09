import { auth } from '../firebase';
import { markSeenGameItems } from './apiClient';
import { Difficulty, IBSubjectId } from '../types';

function seenStorageKey(uid: string, gameId: string): string {
  return `yachay_seen_v1_${uid}_${gameId}`;
}

function cacheStorageKey(uid: string, gameId: string, subjectId: string, difficulty: string): string {
  return `yachay_aicache_v1_${uid}_${gameId}_${subjectId}_${difficulty}`;
}

export function getLocalSeenKeys(uid: string, gameId: string): string[] {
  try {
    const raw = localStorage.getItem(seenStorageKey(uid, gameId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordLocalSeenKeys(uid: string, gameId: string, newKeys: string[]): void {
  if (newKeys.length === 0) return;
  try {
    const current = getLocalSeenKeys(uid, gameId);
    const merged = Array.from(new Set([...current, ...newKeys])).slice(-2000);
    localStorage.setItem(seenStorageKey(uid, gameId), JSON.stringify(merged));
  } catch {
    // Ignore storage quota issues
  }
}

function readFromOfflineAiCache<T>(
  uid: string,
  gameId: string,
  subjectId: string,
  difficulty: string
): T[] {
  try {
    const raw = localStorage.getItem(cacheStorageKey(uid, gameId, subjectId, difficulty));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export interface LoadGameBatchResult<T> {
  items: T[];
  source: 'ai-db' | 'offline-cache' | 'local-bank';
}

export async function loadNonRepeatingGameItems<T extends { id?: string; itemKey?: string }>(params: {
  gameId: string;
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  count: number;
  localFallbackPool: T[];
}): Promise<LoadGameBatchResult<T>> {
  const uid = auth.currentUser?.uid || 'guest';
  const localSeen = getLocalSeenKeys(uid, params.gameId);
  const seenSet = new Set(localSeen);

  // 1. Check any previously cached AI items not yet seen by this student
  const cachedAi = readFromOfflineAiCache<T>(uid, params.gameId, params.subjectId, params.difficulty);
  const unseenCached = cachedAi.filter((item) => {
    const k = item.itemKey || item.id || '';
    return k && !seenSet.has(k);
  });

  // 2. Serve directly from rich local IB curriculum banks (zero automatic Gemini quota usage)
  const unseenLocal = params.localFallbackPool.filter((item) => {
    const k = item.itemKey || item.id || '';
    return k && !seenSet.has(k);
  });

  const combinedUnseen = [...unseenCached, ...unseenLocal];
  if (combinedUnseen.length >= params.count) {
    const picked = combinedUnseen.slice(0, params.count);
    const pickedKeys = picked.map((it) => it.itemKey || it.id || '').filter(Boolean);
    recordLocalSeenKeys(uid, params.gameId, pickedKeys);
    if (typeof navigator !== 'undefined' && navigator.onLine && auth.currentUser) {
      markSeenGameItems(params.gameId, pickedKeys).catch(() => {});
    }
    return {
      items: picked,
      source: unseenCached.length > 0 ? 'offline-cache' : 'local-bank',
    };
  }

  // 3. When all local items have been seen, cycle with randomized order preserving unseen items first
  const remainder = [...params.localFallbackPool]
    .filter((it) => !combinedUnseen.includes(it))
    .sort(() => 0.5 - Math.random());
  const finalPicked = [...combinedUnseen, ...remainder].slice(0, params.count);
  const pickedKeys = finalPicked.map((it) => it.itemKey || it.id || '').filter(Boolean);
  recordLocalSeenKeys(uid, params.gameId, pickedKeys);

  return {
    items: finalPicked,
    source: unseenCached.length > 0 ? 'offline-cache' : 'local-bank',
  };
}
