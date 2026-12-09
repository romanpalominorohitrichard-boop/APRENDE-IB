import { db } from './index.ts';
import { leaderboardEntries, users } from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  fullName?: string,
  grade?: string,
  nickname?: string
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: fullName || null,
        grade: grade || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(fullName ? { fullName } : {}),
          ...(grade ? { grade } : {}),
        },
      })
      .returning();

    const safeNickname = (nickname || fullName || email.split('@')[0] || 'Explorador COAR')
      .trim()
      .slice(0, 30);

    await db
      .insert(leaderboardEntries)
      .values({
        uid,
        nickname: safeNickname.length >= 2 ? safeNickname : 'Explorador COAR',
        school: 'COAR Apurímac',
        grade: grade || '4° COAR',
        avatar: 'condor',
        points: 0,
        gamesPlayed: 0,
        streak: 1,
        level: 1,
        badgesCount: 0,
      })
      .onConflictDoNothing();

    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('No se pudo sincronizar la cuenta en la base de datos.', { cause: error });
  }
}
