import {
  UserProfile,
  GameId,
  ActivityEntry,
  Difficulty,
  RegistrationMeta,
  IBSubjectId,
  GameCompletionMeta,
  CompetitiveStats,
} from '../types';

const STORAGE_PREFIX = 'yachay_offline_user_profile_v2';
const PENDING_META_PREFIX = 'yachay_pending_meta_';

export function createDefaultCompetitiveStats(
  overrides?: Partial<CompetitiveStats>
): CompetitiveStats {
  return {
    perfectRounds: overrides?.perfectRounds ?? 0,
    perfectAdvancedRounds: overrides?.perfectAdvancedRounds ?? 0,
    noHintAdvancedRounds: overrides?.noHintAdvancedRounds ?? 0,
    currentHighAccuracyStreak: overrides?.currentHighAccuracyStreak ?? 0,
    bestHighAccuracyStreak: overrides?.bestHighAccuracyStreak ?? 0,
    masteredSubjectIds: Array.isArray(overrides?.masteredSubjectIds)
      ? overrides.masteredSubjectIds.slice(0, 20)
      : [],
    bestRankAchieved: overrides?.bestRankAchieved ?? null,
  };
}

export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createDefaultProfile(overrides?: Partial<UserProfile>): UserProfile {
  const rawNickname = overrides?.nickname?.trim() || 'Explorador COAR';
  const rawFullName = overrides?.fullName?.trim() || rawNickname;
  const rawSchool = overrides?.school?.trim() || 'COAR Apurímac';

  return {
    uid: overrides?.uid,
    fullName: rawFullName.slice(0, 80),
    nickname: rawNickname.slice(0, 30),
    email: (overrides?.email || '').slice(0, 120),
    school: rawSchool.slice(0, 80),
    grade: overrides?.grade || '4° COAR',
    avatar: overrides?.avatar || 'condor',
    soundEnabled: overrides?.soundEnabled ?? true,
    totalPoints: overrides?.totalPoints ?? 0,
    totalGamesPlayed: overrides?.totalGamesPlayed ?? 0,
    level: overrides?.level ?? 1,
    currentXp: overrides?.currentXp ?? 0,
    streakDays: overrides?.streakDays ?? 1,
    lastActiveDate: overrides?.lastActiveDate || getTodayDateString(),
    gameStats: {
      'quiz-master': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'mente-maestra': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'memoria-activa': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'palabras-accion': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'math-challenge': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'conecta-aprende': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'duelo-ib': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'casos-ib': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'lab-ib': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'linea-tiempo-ib': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      'sopa-ingles-ib': { played: 0, won: 0, bestScore: 0, lastPlayed: null, totalCorrect: 0, totalQuestions: 0 },
      ...(overrides?.gameStats || {}),
    },
    competitiveStats: createDefaultCompetitiveStats(overrides?.competitiveStats),
    unlockedBadgeIds: Array.isArray(overrides?.unlockedBadgeIds)
      ? overrides.unlockedBadgeIds.slice(0, 60)
      : [],
    activityHistory: overrides?.activityHistory || [],
  };
}

function getStorageKey(uid?: string): string {
  return uid ? `${STORAGE_PREFIX}_${uid}` : STORAGE_PREFIX;
}

export function savePendingRegistrationMeta(uid: string, meta: RegistrationMeta): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${PENDING_META_PREFIX}${uid}`, JSON.stringify(meta));
  } catch {
    // Ignore storage error
  }
}

export function loadPendingRegistrationMeta(uid: string): RegistrationMeta | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${PENDING_META_PREFIX}${uid}`);
    if (!raw) return null;
    return JSON.parse(raw) as RegistrationMeta;
  } catch {
    return null;
  }
}

export function clearPendingRegistrationMeta(uid: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(`${PENDING_META_PREFIX}${uid}`);
  } catch {
    // Ignore
  }
}

export function applyDailyStreakCheck(profile: UserProfile): { profile: UserProfile; changed: boolean } {
  const today = getTodayDateString();
  if (profile.lastActiveDate === today) {
    return { profile, changed: false };
  }
  const last = new Date(profile.lastActiveDate);
  const curr = new Date(today);
  const diffDays = Math.round((curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  const updated = { ...profile, lastActiveDate: today };
  if (diffDays === 1) {
    updated.streakDays += 1;
  } else if (diffDays > 1) {
    updated.streakDays = 1;
  }
  return { profile: updated, changed: true };
}

export function loadUserProfile(uid?: string): UserProfile {
  if (typeof window === 'undefined') return createDefaultProfile({ uid });
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) {
      const def = createDefaultProfile({ uid });
      saveUserProfile(def, uid);
      return def;
    }
    const parsed = JSON.parse(raw) as UserProfile;
    const normalized = createDefaultProfile({ ...parsed, uid: uid || parsed.uid });
    const { profile: checked, changed } = applyDailyStreakCheck(normalized);
    if (changed) {
      saveUserProfile(checked, uid);
    }
    return checked;
  } catch {
    return createDefaultProfile({ uid });
  }
}

export function saveUserProfile(profile: UserProfile, uid?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getStorageKey(uid || profile.uid);
    localStorage.setItem(key, JSON.stringify(profile));
  } catch {
    // Local storage quota or security exception
  }
}

export interface GameCompletionResult {
  updatedProfile: UserProfile;
  newlyUnlockedBadges: string[];
  pointsEarned: number;
  leveledUp: boolean;
}

export function recordGameCompletion(
  baseProfile: UserProfile,
  gameId: GameId,
  gameTitle: string,
  score: number,
  maxScore: number,
  correctCount: number,
  totalCount: number,
  difficulty?: Difficulty,
  summary?: string,
  subjectId?: IBSubjectId,
  meta?: GameCompletionMeta
): GameCompletionResult {
  const compStats = createDefaultCompetitiveStats(baseProfile.competitiveStats);
  const profile: UserProfile = {
    ...baseProfile,
    gameStats: { ...baseProfile.gameStats },
    competitiveStats: {
      ...compStats,
      masteredSubjectIds: [...compStats.masteredSubjectIds],
    },
    unlockedBadgeIds: [...baseProfile.unlockedBadgeIds],
    activityHistory: [...baseProfile.activityHistory],
  };

  const oldLevel = profile.level;

  // Points calculation: proportional score + difficulty multiplier
  const scoreAccuracy = maxScore > 0 ? score / maxScore : 0;
  const correctAccuracy = totalCount > 0 ? correctCount / totalCount : scoreAccuracy;
  const accuracy = Math.max(scoreAccuracy, correctAccuracy);
  const difficultyMultiplier = difficulty === 'Avanzado' ? 1.3 : difficulty === 'Intermedio' ? 1.15 : 1.0;
  const basePoints = Math.round((score * 1.4 + (accuracy >= 0.8 ? 30 : 10)) * difficultyMultiplier);
  const pointsEarned = Math.max(20, basePoints);

  profile.totalPoints += pointsEarned;
  profile.totalGamesPlayed += 1;

  // Level computation: 250 XP per level
  const newLevel = Math.floor(profile.totalPoints / 250) + 1;
  const leveledUp = newLevel > oldLevel;
  profile.level = newLevel;
  profile.currentXp = profile.totalPoints % 250;

  // Update Game Stats
  const existingStat = profile.gameStats[gameId] || {
    played: 0,
    won: 0,
    bestScore: 0,
    lastPlayed: null,
    totalCorrect: 0,
    totalQuestions: 0,
  };

  const currentStat = { ...existingStat };
  currentStat.played += 1;
  if (accuracy >= 0.7) {
    currentStat.won += 1;
  }
  if (score > currentStat.bestScore) {
    currentStat.bestScore = score;
  }
  currentStat.lastPlayed = Date.now();
  currentStat.totalCorrect += correctCount;
  currentStat.totalQuestions += totalCount;
  profile.gameStats[gameId] = currentStat;

  // Update Competitive Stats
  const isPerfectRound = totalCount > 0 && correctCount >= totalCount && score > 0;
  const usedHints = meta?.usedHints ?? false;
  const effectiveSubjectId: IBSubjectId | undefined =
    subjectId && subjectId !== 'todas'
      ? subjectId
      : gameId === 'sopa-ingles-ib'
      ? 'ingles-b-ns'
      : subjectId;

  const nextComp = profile.competitiveStats!;
  if (isPerfectRound) {
    nextComp.perfectRounds += 1;
    if (difficulty === 'Avanzado') {
      nextComp.perfectAdvancedRounds += 1;
    }
  }
  if (!usedHints && difficulty === 'Avanzado' && correctAccuracy >= 0.85 && score > 0) {
    nextComp.noHintAdvancedRounds += 1;
  }
  if (correctAccuracy >= 0.9 && score > 0) {
    nextComp.currentHighAccuracyStreak += 1;
    if (nextComp.currentHighAccuracyStreak > nextComp.bestHighAccuracyStreak) {
      nextComp.bestHighAccuracyStreak = nextComp.currentHighAccuracyStreak;
    }
  } else {
    nextComp.currentHighAccuracyStreak = 0;
  }
  if (
    effectiveSubjectId &&
    effectiveSubjectId !== 'todas' &&
    accuracy >= 0.75 &&
    score > 0 &&
    !nextComp.masteredSubjectIds.includes(effectiveSubjectId)
  ) {
    nextComp.masteredSubjectIds.push(effectiveSubjectId);
    nextComp.masteredSubjectIds = nextComp.masteredSubjectIds.slice(0, 20);
  }

  // Record Activity (capped at 50 entries to align with firestore.rules)
  const activity: ActivityEntry = {
    id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    gameId,
    gameName: gameTitle,
    score,
    maxScore,
    pointsEarned,
    timestamp: Date.now(),
    difficulty,
    subjectId: effectiveSubjectId,
    usedHints,
    summary,
  };

  profile.activityHistory.unshift(activity);
  if (profile.activityHistory.length > 50) {
    profile.activityHistory = profile.activityHistory.slice(0, 50);
  }

  // Check Badge conditions
  const newlyUnlockedBadges: string[] = [];

  const checkBadge = (badgeId: string, condition: boolean) => {
    if (condition && !profile.unlockedBadgeIds.includes(badgeId)) {
      profile.unlockedBadgeIds.push(badgeId);
      newlyUnlockedBadges.push(badgeId);
    }
  };

  // Standard & Modality Badges
  checkBadge('primer-paso', profile.totalGamesPlayed >= 1);
  checkBadge('mente-brillante', (profile.gameStats['mente-maestra']?.played || 0) >= 3);
  checkBadge('matematico-destacado', (profile.gameStats['math-challenge']?.played || 0) >= 1 && accuracy >= 0.85);
  const playedModalities = Object.values(profile.gameStats).filter((st) => st.played >= 1).length;
  checkBadge('explorador-integral', playedModalities >= 10);
  checkBadge('constancia-apurimac', profile.streakDays >= 3);
  checkBadge('maestro-lexico', (profile.gameStats['palabras-accion']?.played || 0) >= 1 && accuracy >= 0.75);
  checkBadge('cazador-cefr', (profile.gameStats['sopa-ingles-ib']?.played || 0) >= 1);
  checkBadge('memoria-prodigio', (profile.gameStats['memoria-activa']?.played || 0) >= 1);
  checkBadge('sabio-saywite', (profile.gameStats['quiz-master']?.played || 0) >= 1 && accuracy >= 0.7);
  checkBadge('conector-experto', (profile.gameStats['conecta-aprende']?.played || 0) >= 1 && accuracy >= 0.8);
  checkBadge('duelista-ib', (profile.gameStats['duelo-ib']?.played || 0) >= 1 && accuracy >= 0.75);
  checkBadge('analista-casos', (profile.gameStats['casos-ib']?.played || 0) >= 1 && accuracy >= 0.75);
  checkBadge('investigador-lab', (profile.gameStats['lab-ib']?.played || 0) >= 1 && accuracy >= 0.75);
  checkBadge('cronista-ib', (profile.gameStats['linea-tiempo-ib']?.played || 0) >= 1 && accuracy >= 0.75);
  checkBadge('centurion-del-saber', profile.totalPoints >= 500);
  checkBadge('amauta-supremo', profile.level >= 4);
  checkBadge('maestria-total', profile.totalPoints >= 1200);

  // Competitive & Elite Badges: Precision & Avanzado without hints
  checkBadge('precision-absoluta', nextComp.perfectRounds >= 1);
  checkBadge('maestro-avanzado', nextComp.perfectAdvancedRounds >= 1);
  checkBadge('mente-autonoma', nextComp.noHintAdvancedRounds >= 1);
  checkBadge('cirujano-ib', nextComp.perfectRounds >= 3);
  checkBadge('invicto-elite', nextComp.bestHighAccuracyStreak >= 3);
  checkBadge('sabio-sin-red', nextComp.noHintAdvancedRounds >= 3);

  // Competitive & Elite Badges: Long Streaks, Games Played & Points Milestones
  checkBadge('racha-fuego', profile.streakDays >= 7);
  checkBadge('disciplina-inquebrantable', profile.streakDays >= 14);
  checkBadge('maratonista-ib', profile.totalGamesPlayed >= 25);
  checkBadge('veterano-coar', profile.totalGamesPlayed >= 50);
  checkBadge('centenario-yachay', profile.totalGamesPlayed >= 100);
  checkBadge('leyenda-2500', profile.totalPoints >= 2500);
  checkBadge('gran-maestro-5000', profile.totalPoints >= 5000);
  checkBadge('estratega-nivel-10', profile.level >= 10);

  // Competitive & Elite Badges: Subject Mastery
  checkBadge('polimata-diploma', nextComp.masteredSubjectIds.length >= 4);
  checkBadge('dominio-completo-ib', nextComp.masteredSubjectIds.length >= 6);

  profile.unlockedBadgeIds = profile.unlockedBadgeIds.slice(0, 60);

  saveUserProfile(profile, profile.uid);

  return {
    updatedProfile: profile,
    newlyUnlockedBadges,
    pointsEarned,
    leveledUp,
  };
}

export function evaluateLeaderboardRankBadges(
  baseProfile: UserProfile,
  rank: number,
  activeCompetitorsCount: number
): { updatedProfile: UserProfile; newlyUnlockedBadges: string[] } | null {
  if (baseProfile.totalGamesPlayed < 1 || rank <= 0) {
    return null;
  }

  const compStats = createDefaultCompetitiveStats(baseProfile.competitiveStats);
  const nextBadgeIds = [...baseProfile.unlockedBadgeIds];
  const newlyUnlockedBadges: string[] = [];

  if (rank <= 3 && activeCompetitorsCount >= 3 && !nextBadgeIds.includes('podio-honor')) {
    nextBadgeIds.push('podio-honor');
    newlyUnlockedBadges.push('podio-honor');
  }
  if (rank === 1 && activeCompetitorsCount >= 2 && !nextBadgeIds.includes('numero-uno-real')) {
    nextBadgeIds.push('numero-uno-real');
    newlyUnlockedBadges.push('numero-uno-real');
  }

  const prevBestRank = compStats.bestRankAchieved;
  const nextBestRank = prevBestRank ? Math.min(prevBestRank, rank) : rank;
  const rankImproved = nextBestRank !== prevBestRank;

  if (newlyUnlockedBadges.length === 0 && !rankImproved) {
    return null;
  }

  const updatedProfile: UserProfile = {
    ...baseProfile,
    competitiveStats: {
      ...compStats,
      bestRankAchieved: nextBestRank,
    },
    unlockedBadgeIds: nextBadgeIds.slice(0, 60),
  };

  saveUserProfile(updatedProfile, updatedProfile.uid);
  return { updatedProfile, newlyUnlockedBadges };
}

export function resetAllUserProgress(currentProfile: UserProfile): UserProfile {
  const reset = createDefaultProfile({
    uid: currentProfile.uid,
    fullName: currentProfile.fullName,
    nickname: currentProfile.nickname,
    email: currentProfile.email,
    school: currentProfile.school,
    grade: currentProfile.grade,
    avatar: currentProfile.avatar,
    soundEnabled: currentProfile.soundEnabled,
  });
  saveUserProfile(reset, currentProfile.uid);
  return reset;
}
