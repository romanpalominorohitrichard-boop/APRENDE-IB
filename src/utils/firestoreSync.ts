import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, LeaderboardEntry, RegistrationMeta } from '../types';
import {
  createDefaultProfile,
  createDefaultCompetitiveStats,
  saveUserProfile,
  loadUserProfile,
  loadPendingRegistrationMeta,
  clearPendingRegistrationMeta,
  applyDailyStreakCheck,
} from './storage';

const VALID_AVATARS = ['condor', 'puma', 'colibri', 'alpaca', 'amauta', 'chaski'];
const VALID_GRADES = [
  '3° COAR',
  '4° COAR',
  '5° COAR',
  '1° Secundaria',
  '2° Secundaria',
  '3° Secundaria',
  '4° Secundaria',
  '5° Secundaria',
];

const inFlightProfiles = new Map<string, Promise<UserProfile>>();

function sanitizeProfileStrings(profile: UserProfile, user: User): UserProfile {
  const safeNickname = (profile.nickname || user.displayName || 'Explorador COAR').trim().slice(0, 30);
  const finalNickname = safeNickname.length >= 2 ? safeNickname : 'Explorador COAR';

  const safeFullName = (profile.fullName || user.displayName || finalNickname).trim().slice(0, 80);
  const finalFullName = safeFullName.length >= 2 ? safeFullName : finalNickname;

  const safeSchool = (profile.school || 'COAR Apurímac').trim().slice(0, 80);
  const finalSchool = safeSchool.length >= 2 ? safeSchool : 'COAR Apurímac';

  const safeEmail = (profile.email || user.email || 'estudiante@yachay.edu.pe').trim().slice(0, 120);
  const safeGrade = VALID_GRADES.includes(profile.grade) ? profile.grade : '4° COAR';
  const safeAvatar = VALID_AVATARS.includes(profile.avatar) ? profile.avatar : 'condor';

  return {
    ...profile,
    uid: user.uid,
    fullName: finalFullName,
    nickname: finalNickname,
    email: safeEmail,
    school: finalSchool,
    grade: safeGrade,
    avatar: safeAvatar,
    currentXp: Math.max(0, Math.min(249, profile.totalPoints % 250)),
    competitiveStats: createDefaultCompetitiveStats(profile.competitiveStats),
    unlockedBadgeIds: profile.unlockedBadgeIds.slice(0, 60),
    activityHistory: profile.activityHistory.slice(0, 50),
  };
}

export async function syncLeaderboardToServer(
  firebaseUser: User | null,
  payload: {
    nickname: string;
    fullName?: string;
    school?: string;
    grade?: string;
    avatar?: string;
    points?: number;
    gamesPlayed?: number;
    streak?: number;
    level?: number;
    badgesCount?: number;
  }
): Promise<void> {
  const user = firebaseUser || auth.currentUser;
  if (!user || (typeof navigator !== 'undefined' && !navigator.onLine)) return;

  try {
    const token = await user.getIdToken();
    await fetch('/api/leaderboard/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        nickname: payload.nickname,
        fullName: payload.fullName,
        school: payload.school || 'COAR Apurímac',
        grade: payload.grade || '4° COAR',
        avatar: payload.avatar || 'condor',
        points: payload.points ?? 0,
        gamesPlayed: payload.gamesPlayed ?? 0,
        streak: payload.streak ?? 1,
        level: payload.level ?? 1,
        badgesCount: payload.badgesCount ?? 0,
      }),
    });
  } catch {
    // Non-blocking server backup
  }
}

export async function fetchServerLeaderboard(currentUid: string): Promise<LeaderboardEntry[]> {
  const user = auth.currentUser;
  if (!user || (typeof navigator !== 'undefined' && !navigator.onLine)) return [];

  try {
    const token = await user.getIdToken();
    const res = await fetch('/api/leaderboard', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.entries)) return [];
    return data.entries.map((entry: any, idx: number) => ({
      uid: entry.uid,
      rank: typeof entry.rank === 'number' ? entry.rank : idx + 1,
      nickname: entry.nickname || 'Explorador COAR',
      school: entry.school || 'COAR Apurímac',
      grade: entry.grade || '4° COAR',
      avatar: entry.avatar || 'condor',
      points: typeof entry.points === 'number' ? entry.points : 0,
      gamesPlayed: typeof entry.gamesPlayed === 'number' ? entry.gamesPlayed : 0,
      streak: typeof entry.streak === 'number' ? entry.streak : 1,
      level: typeof entry.level === 'number' ? entry.level : 1,
      badgesCount: typeof entry.badgesCount === 'number' ? entry.badgesCount : 0,
      updatedAt: typeof entry.updatedAt === 'number' ? entry.updatedAt : undefined,
      isCurrentUser: entry.uid === currentUid,
    }));
  } catch {
    return [];
  }
}

export function mergeLeaderboardEntries(
  firestoreEntries: LeaderboardEntry[],
  serverEntries: LeaderboardEntry[],
  currentUserProfile: UserProfile
): LeaderboardEntry[] {
  const byUid = new Map<string, LeaderboardEntry>();

  const upsertEntry = (entry: LeaderboardEntry) => {
    const key = entry.uid || `nick_${entry.nickname.toLowerCase()}`;
    const existing = byUid.get(key);
    if (!existing) {
      byUid.set(key, entry);
      return;
    }
    const existingTs = existing.updatedAt ?? 0;
    const incomingTs = entry.updatedAt ?? 0;
    const preferIncoming =
      entry.points > existing.points ||
      entry.gamesPlayed > existing.gamesPlayed ||
      (entry.points === existing.points &&
        entry.gamesPlayed === existing.gamesPlayed &&
        incomingTs >= existingTs);

    byUid.set(key, {
      ...(preferIncoming ? entry : existing),
      gamesPlayed: Math.max(existing.gamesPlayed, entry.gamesPlayed),
      badgesCount: Math.max(existing.badgesCount ?? 0, entry.badgesCount ?? 0),
      isCurrentUser: Boolean(existing.isCurrentUser || entry.isCurrentUser),
    });
  };

  for (const entry of serverEntries) {
    upsertEntry(entry);
  }
  for (const entry of firestoreEntries) {
    upsertEntry(entry);
  }

  if (currentUserProfile.uid) {
    upsertEntry({
      uid: currentUserProfile.uid,
      rank: 0,
      nickname: currentUserProfile.nickname,
      school: currentUserProfile.school || 'COAR Apurímac',
      grade: currentUserProfile.grade,
      avatar: currentUserProfile.avatar,
      points: currentUserProfile.totalPoints,
      gamesPlayed: currentUserProfile.totalGamesPlayed,
      streak: currentUserProfile.streakDays,
      level: currentUserProfile.level,
      badgesCount: currentUserProfile.unlockedBadgeIds.length,
      updatedAt: Date.now(),
      isCurrentUser: true,
    });
  }

  const merged = Array.from(byUid.values());
  merged.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gamesPlayed !== a.gamesPlayed) return b.gamesPlayed - a.gamesPlayed;
    if (b.streak !== a.streak) return b.streak - a.streak;
    if ((b.badgesCount ?? 0) !== (a.badgesCount ?? 0)) {
      return (b.badgesCount ?? 0) - (a.badgesCount ?? 0);
    }
    return a.nickname.localeCompare(b.nickname, 'es');
  });

  return merged.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    isCurrentUser: Boolean(
      item.isCurrentUser || (currentUserProfile.uid && item.uid === currentUserProfile.uid)
    ),
  }));
}

export function loadOrCreateFirestoreProfile(
  user: User,
  explicitMeta?: RegistrationMeta
): Promise<UserProfile> {
  const existing = inFlightProfiles.get(user.uid);
  if (existing) {
    return existing;
  }

  const promise = loadOrCreateFirestoreProfileImpl(user, explicitMeta).finally(() => {
    inFlightProfiles.delete(user.uid);
  });
  inFlightProfiles.set(user.uid, promise);
  return promise;
}

async function loadOrCreateFirestoreProfileImpl(
  user: User,
  explicitMeta?: RegistrationMeta
): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const leaderboardPath = `leaderboard/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const leaderboardRef = doc(db, 'leaderboard', user.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('offline') || error.message.includes('Failed to get document'))
    ) {
      const localFallback = loadUserProfile(user.uid);
      return sanitizeProfileStrings(localFallback, user);
    }
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (snap.exists()) {
    const data = snap.data();
    const loaded = createDefaultProfile({
      uid: user.uid,
      fullName: data.fullName,
      nickname: data.nickname,
      email: data.email || user.email || '',
      school: data.school,
      grade: data.grade,
      avatar: data.avatar,
      soundEnabled: data.soundEnabled,
      totalPoints: data.totalPoints,
      totalGamesPlayed: data.totalGamesPlayed,
      level: data.level,
      currentXp: data.currentXp,
      streakDays: data.streakDays,
      lastActiveDate: data.lastActiveDate,
      unlockedBadgeIds: data.unlockedBadgeIds,
      gameStats: data.gameStats,
      competitiveStats: data.competitiveStats,
      activityHistory: data.activityHistory,
    });

    const { profile: checked, changed } = applyDailyStreakCheck(loaded);
    const sanitized = sanitizeProfileStrings(checked, user);
    saveUserProfile(sanitized, user.uid);

    if (changed) {
      await syncGameProgressToFirestore(user.uid, sanitized);
    }

    try {
      const lbSnap = await getDoc(leaderboardRef);
      if (!lbSnap.exists()) {
        await createLeaderboardEntry(sanitized);
      } else {
        const lbData = lbSnap.data();
        if (
          typeof lbData?.gamesPlayed !== 'number' ||
          typeof lbData?.badgesCount !== 'number'
        ) {
          await updateDoc(leaderboardRef, {
            gamesPlayed: sanitized.totalGamesPlayed,
            badgesCount: sanitized.unlockedBadgeIds.length,
            updatedAt: serverTimestamp(),
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, leaderboardPath);
    }

    syncLeaderboardToServer(user, {
      nickname: sanitized.nickname,
      fullName: sanitized.fullName,
      school: sanitized.school,
      grade: sanitized.grade,
      avatar: sanitized.avatar,
      points: sanitized.totalPoints,
      gamesPlayed: sanitized.totalGamesPlayed,
      streak: sanitized.streakDays,
      level: sanitized.level,
      badgesCount: sanitized.unlockedBadgeIds.length,
    }).catch(() => {});

    clearPendingRegistrationMeta(user.uid);
    return sanitized;
  }

  // New user: build from explicit meta, pending local meta, or auth provider info
  const pendingMeta = explicitMeta || loadPendingRegistrationMeta(user.uid);
  const displayName = user.displayName || user.email?.split('@')[0] || 'Explorador COAR';
  const initial = createDefaultProfile({
    uid: user.uid,
    fullName: pendingMeta?.fullName || displayName,
    nickname: pendingMeta?.nickname || displayName,
    email: user.email || '',
    school: pendingMeta?.school || 'COAR Apurímac',
    grade: pendingMeta?.grade || '4° COAR',
    avatar: pendingMeta?.avatar || 'condor',
  });

  const sanitized = sanitizeProfileStrings(initial, user);

  try {
    await setDoc(userRef, {
      uid: user.uid,
      fullName: sanitized.fullName,
      nickname: sanitized.nickname,
      email: sanitized.email,
      school: sanitized.school,
      grade: sanitized.grade,
      avatar: sanitized.avatar,
      soundEnabled: sanitized.soundEnabled,
      totalPoints: sanitized.totalPoints,
      totalGamesPlayed: sanitized.totalGamesPlayed,
      level: sanitized.level,
      currentXp: sanitized.currentXp,
      streakDays: sanitized.streakDays,
      lastActiveDate: sanitized.lastActiveDate,
      unlockedBadgeIds: sanitized.unlockedBadgeIds,
      gameStats: sanitized.gameStats,
      competitiveStats: sanitized.competitiveStats,
      activityHistory: sanitized.activityHistory,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  await createLeaderboardEntry(sanitized);

  syncLeaderboardToServer(user, {
    nickname: sanitized.nickname,
    fullName: sanitized.fullName,
    school: sanitized.school,
    grade: sanitized.grade,
    avatar: sanitized.avatar,
    points: sanitized.totalPoints,
    gamesPlayed: sanitized.totalGamesPlayed,
    streak: sanitized.streakDays,
    level: sanitized.level,
    badgesCount: sanitized.unlockedBadgeIds.length,
  }).catch(() => {});

  clearPendingRegistrationMeta(user.uid);
  saveUserProfile(sanitized, user.uid);
  return sanitized;
}

async function createLeaderboardEntry(profile: UserProfile): Promise<void> {
  if (!profile.uid) return;
  const lbRef = doc(db, 'leaderboard', profile.uid);
  const lbPath = `leaderboard/${profile.uid}`;
  try {
    await setDoc(lbRef, {
      uid: profile.uid,
      nickname: profile.nickname.slice(0, 30),
      school: profile.school.slice(0, 80),
      grade: profile.grade.slice(0, 30),
      avatar: VALID_AVATARS.includes(profile.avatar) ? profile.avatar : 'condor',
      points: profile.totalPoints,
      gamesPlayed: profile.totalGamesPlayed,
      streak: profile.streakDays,
      level: profile.level,
      badgesCount: profile.unlockedBadgeIds.length,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, lbPath);
  }
}

export async function syncProfileSettingsToFirestore(uid: string, profile: UserProfile): Promise<void> {
  const userPath = `users/${uid}`;
  const lbPath = `leaderboard/${uid}`;

  const safeFullName = (profile.fullName || profile.nickname).trim().slice(0, 80) || 'Explorador COAR';
  const safeNickname = profile.nickname.trim().slice(0, 30) || 'Explorador COAR';
  const safeSchool = (profile.school || 'COAR Apurímac').trim().slice(0, 80) || 'COAR Apurímac';
  const safeGrade = VALID_GRADES.includes(profile.grade) ? profile.grade : '4° COAR';
  const safeAvatar = VALID_AVATARS.includes(profile.avatar) ? profile.avatar : 'condor';

  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: safeFullName,
      nickname: safeNickname,
      school: safeSchool,
      grade: safeGrade,
      avatar: safeAvatar,
      soundEnabled: profile.soundEnabled,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  try {
    await updateDoc(doc(db, 'leaderboard', uid), {
      nickname: safeNickname,
      school: safeSchool,
      grade: safeGrade,
      avatar: safeAvatar,
      points: profile.totalPoints,
      gamesPlayed: profile.totalGamesPlayed,
      streak: profile.streakDays,
      level: profile.level,
      badgesCount: profile.unlockedBadgeIds.length,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, lbPath);
  }

  syncLeaderboardToServer(auth.currentUser, {
    nickname: safeNickname,
    fullName: safeFullName,
    school: safeSchool,
    grade: safeGrade,
    avatar: safeAvatar,
    points: profile.totalPoints,
    gamesPlayed: profile.totalGamesPlayed,
    streak: profile.streakDays,
    level: profile.level,
    badgesCount: profile.unlockedBadgeIds.length,
  }).catch(() => {});
}

export async function syncGameProgressToFirestore(uid: string, profile: UserProfile): Promise<void> {
  const userPath = `users/${uid}`;
  const lbPath = `leaderboard/${uid}`;
  const compStats = createDefaultCompetitiveStats(profile.competitiveStats);

  try {
    await updateDoc(doc(db, 'users', uid), {
      totalPoints: profile.totalPoints,
      totalGamesPlayed: profile.totalGamesPlayed,
      level: profile.level,
      currentXp: profile.totalPoints % 250,
      streakDays: profile.streakDays,
      lastActiveDate: profile.lastActiveDate.slice(0, 20),
      unlockedBadgeIds: profile.unlockedBadgeIds.slice(0, 60),
      gameStats: profile.gameStats,
      competitiveStats: compStats,
      activityHistory: profile.activityHistory.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  try {
    await updateDoc(doc(db, 'leaderboard', uid), {
      nickname: profile.nickname.slice(0, 30),
      school: profile.school.slice(0, 80),
      grade: profile.grade.slice(0, 30),
      avatar: VALID_AVATARS.includes(profile.avatar) ? profile.avatar : 'condor',
      points: profile.totalPoints,
      gamesPlayed: profile.totalGamesPlayed,
      streak: profile.streakDays,
      level: profile.level,
      badgesCount: profile.unlockedBadgeIds.length,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, lbPath);
  }

  syncLeaderboardToServer(auth.currentUser, {
    nickname: profile.nickname.slice(0, 30),
    fullName: profile.fullName,
    school: profile.school.slice(0, 80),
    grade: profile.grade.slice(0, 30),
    avatar: VALID_AVATARS.includes(profile.avatar) ? profile.avatar : 'condor',
    points: profile.totalPoints,
    gamesPlayed: profile.totalGamesPlayed,
    streak: profile.streakDays,
    level: profile.level,
    badgesCount: profile.unlockedBadgeIds.length,
  }).catch(() => {});
}

export function subscribeToLeaderboard(
  currentUid: string,
  onUpdate: (entries: LeaderboardEntry[]) => void
): Unsubscribe {
  const lbPath = 'leaderboard';
  const q = query(
    collection(db, lbPath),
    where('points', '>=', 0),
    orderBy('points', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: LeaderboardEntry[] = snapshot.docs.map((d, index) => {
        const data = d.data();
        const updatedMs =
          data.updatedAt && typeof data.updatedAt.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : undefined;
        return {
          uid: data.uid || d.id,
          rank: index + 1,
          nickname: data.nickname || 'Explorador',
          school: data.school || 'COAR Apurímac',
          grade: data.grade || 'Secundaria',
          avatar: data.avatar || 'condor',
          points: typeof data.points === 'number' ? data.points : 0,
          gamesPlayed: typeof data.gamesPlayed === 'number' ? data.gamesPlayed : 0,
          streak: typeof data.streak === 'number' ? data.streak : 1,
          level: typeof data.level === 'number' ? data.level : 1,
          badgesCount: typeof data.badgesCount === 'number' ? data.badgesCount : 0,
          updatedAt: updatedMs,
          isCurrentUser: (data.uid || d.id) === currentUid,
        };
      });
      onUpdate(entries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, lbPath);
    }
  );
}
