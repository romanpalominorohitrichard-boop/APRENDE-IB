import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  Flame,
  Gamepad2,
  RefreshCw,
  Search,
  Trophy,
  Users,
  Award,
  Crown,
  Medal,
  Sparkles,
} from 'lucide-react';
import { UserProfile, LeaderboardEntry, StudentGrade } from '../../types';
import {
  subscribeToLeaderboard,
  fetchServerLeaderboard,
  mergeLeaderboardEntries,
} from '../../utils/firestoreSync';
import { evaluateLeaderboardRankBadges } from '../../utils/storage';

interface RankingViewProps {
  userProfile: UserProfile;
  onRankBadgesEarned?: (updatedProfile: UserProfile, newlyUnlockedBadges: string[]) => void;
}

const GRADES_FILTER: Array<'Todos' | StudentGrade> = [
  'Todos',
  '3° COAR',
  '4° COAR',
  '5° COAR',
  '1° Secundaria',
  '2° Secundaria',
  '3° Secundaria',
  '4° Secundaria',
  '5° Secundaria',
];

export const RankingView: React.FC<RankingViewProps> = ({
  userProfile,
  onRankBadgesEarned,
}) => {
  const [firestoreEntries, setFirestoreEntries] = useState<LeaderboardEntry[]>([]);
  const [serverEntries, setServerEntries] = useState<LeaderboardEntry[]>([]);
  const [loadingServer, setLoadingServer] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'Todos' | StudentGrade>('Todos');
  const [activityFilter, setActivityFilter] = useState<'all' | 'active'>('all');

  const evaluatedRankSigRef = useRef<string>('');

  const loadServerRanking = useCallback(async (isManual = false) => {
    if (!userProfile.uid) {
      setLoadingServer(false);
      return;
    }
    if (isManual) setRefreshing(true);
    try {
      const entries = await fetchServerLeaderboard(userProfile.uid);
      setServerEntries(entries);
    } finally {
      setLoadingServer(false);
      setRefreshing(false);
    }
  }, [userProfile.uid]);

  useEffect(() => {
    if (!userProfile.uid) {
      setLoadingServer(false);
      return;
    }

    const unsubscribe = subscribeToLeaderboard(userProfile.uid, (entries) => {
      setFirestoreEntries(entries);
    });

    loadServerRanking(false);

    return () => unsubscribe();
  }, [userProfile.uid, loadServerRanking]);

  const combined = useMemo(
    () => mergeLeaderboardEntries(firestoreEntries, serverEntries, userProfile),
    [firestoreEntries, serverEntries, userProfile]
  );

  const activePlayers = useMemo(
    () => combined.filter((entry) => entry.gamesPlayed > 0 || entry.points > 0),
    [combined]
  );

  const currentUserRankEntry = useMemo(
    () => combined.find((e) => e.isCurrentUser || (userProfile.uid && e.uid === userProfile.uid)),
    [combined, userProfile.uid]
  );

  const pointsToNextRank = useMemo(() => {
    if (!currentUserRankEntry || currentUserRankEntry.rank <= 1) return null;
    const above = combined[currentUserRankEntry.rank - 2];
    if (!above) return null;
    return Math.max(0, above.points - currentUserRankEntry.points + 1);
  }, [combined, currentUserRankEntry]);

  // Evaluate podium/rank badges when real rankings update
  useEffect(() => {
    if (!currentUserRankEntry || !onRankBadgesEarned) return;
    const sig = `${currentUserRankEntry.rank}:${activePlayers.length}:${userProfile.totalGamesPlayed}:${userProfile.unlockedBadgeIds.length}`;
    if (evaluatedRankSigRef.current === sig) return;
    evaluatedRankSigRef.current = sig;

    const result = evaluateLeaderboardRankBadges(
      userProfile,
      currentUserRankEntry.rank,
      activePlayers.length
    );
    if (result && result.newlyUnlockedBadges.length > 0) {
      onRankBadgesEarned(result.updatedProfile, result.newlyUnlockedBadges);
    }
  }, [
    currentUserRankEntry,
    activePlayers.length,
    userProfile,
    onRankBadgesEarned,
  ]);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return combined.filter((item) => {
      if (activityFilter === 'active' && item.gamesPlayed === 0 && item.points === 0) {
        return false;
      }
      if (gradeFilter !== 'Todos' && item.grade !== gradeFilter) {
        return false;
      }
      if (q) {
        const matchesNick = item.nickname.toLowerCase().includes(q);
        const matchesSchool = item.school.toLowerCase().includes(q);
        if (!matchesNick && !matchesSchool) return false;
      }
      return true;
    });
  }, [combined, activityFilter, gradeFilter, searchTerm]);

  const getAvatarEmoji = (avatar: string) => {
    switch (avatar) {
      case 'puma':
        return '🐆';
      case 'colibri':
        return '🦜';
      case 'alpaca':
        return '🦙';
      case 'amauta':
        return '🎓';
      case 'chaski':
        return '🏃';
      case 'condor':
      default:
        return '🦅';
    }
  };

  const podiumSlots: Array<{ position: 1 | 2 | 3; player: LeaderboardEntry | null }> = [
    { position: 1, player: activePlayers[0] || null },
    { position: 2, player: activePlayers[1] || null },
    { position: 3, player: activePlayers[2] || null },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#063D35] tracking-tight">
            Tabla de Posiciones Real · COAR Apurímac
          </h2>
          <p className="text-sm text-[#75817A] mt-1">
            Ranking en tiempo real con estudiantes registrados, sus partidas jugadas y puntajes auténticos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadServerRanking(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-white border border-[#DCE8D8] hover:border-[#063D35]/40 text-xs font-bold text-[#063D35] shadow-2xs transition-all disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Actualizando...' : 'Actualizar ranking'}</span>
        </button>
      </div>

      {/* Personal Competitive Snapshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white/95 border border-[#DCE8D8] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#75817A]">
            <span>Tu Puesto Real</span>
            <Trophy className="w-4 h-4 text-[#063D35]" />
          </div>
          <p className="text-2xl font-extrabold text-[#063D35] tabular-nums">
            #{currentUserRankEntry?.rank ?? 1}
          </p>
          <p className="text-[11px] text-[#75817A] tabular-nums">
            de {combined.length} {combined.length === 1 ? 'registrado' : 'registrados'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#DCE8D8] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#75817A]">
            <span>Tu Puntaje</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-[#063D35] tabular-nums">
            {userProfile.totalPoints.toLocaleString('es-PE')} pts
          </p>
          <p className="text-[11px] text-[#75817A] tabular-nums">
            {currentUserRankEntry?.rank === 1 && combined.length > 1
              ? 'Liderando el ranking real'
              : pointsToNextRank !== null
              ? `A ${pointsToNextRank} pts del puesto #${(currentUserRankEntry?.rank ?? 2) - 1}`
              : `Nivel ${userProfile.level} · Racha ${userProfile.streakDays}d`}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#DCE8D8] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#75817A]">
            <span>Tus Partidas</span>
            <Gamepad2 className="w-4 h-4 text-[#063D35]" />
          </div>
          <p className="text-2xl font-extrabold text-[#063D35] tabular-nums">
            {userProfile.totalGamesPlayed}
          </p>
          <p className="text-[11px] text-[#75817A] tabular-nums">
            {activePlayers.length} {activePlayers.length === 1 ? 'jugador activo' : 'jugadores activos'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 border border-[#DCE8D8] shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#75817A]">
            <span>Logros Obtenidos</span>
            <Award className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-[#063D35] tabular-nums">
            {userProfile.unlockedBadgeIds.length}
          </p>
          <p className="text-[11px] text-[#75817A] tabular-nums">
            Racha actual: {userProfile.streakDays} {userProfile.streakDays === 1 ? 'día' : 'días'}
          </p>
        </div>
      </div>

      {/* Real Adaptive Podium (Top 3 Active Players) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {podiumSlots.map(({ position, player }) => {
          const ringColor =
            position === 1
              ? 'border-amber-400 bg-amber-50/60'
              : position === 2
              ? 'border-slate-300 bg-slate-50/70'
              : 'border-amber-700/35 bg-orange-50/40';
          const medalLabel =
            position === 1 ? '1er Lugar' : position === 2 ? '2do Lugar' : '3er Lugar';
          const MedalIcon = position === 1 ? Crown : Medal;

          if (!player) {
            return (
              <div
                key={`empty-slot-${position}`}
                className="p-6 rounded-3xl border border-dashed border-[#DCE8D8] bg-white/70 text-center flex flex-col items-center justify-center space-y-2 min-h-[196px]"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#EEF6EA] border border-[#DCE8D8] flex items-center justify-center text-[#75817A]">
                  <MedalIcon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#75817A]">
                  {medalLabel}
                </span>
                <p className="text-xs font-semibold text-[#063D35]">Puesto disponible</p>
                <p className="text-[11px] text-[#75817A] max-w-[200px]">
                  Solo aparecen estudiantes reales que hayan completado al menos una partida.
                </p>
              </div>
            );
          }

          return (
            <div
              key={player.uid || `${player.nickname}-${position}`}
              className={`p-6 rounded-3xl border-2 backdrop-blur-xs ${ringColor} text-center space-y-3 relative shadow-2xs`}
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white border border-[#DCE8D8] text-2xl shadow-2xs mx-auto">
                {getAvatarEmoji(player.avatar)}
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#75817A] inline-flex items-center gap-1">
                  <MedalIcon className="w-3.5 h-3.5 text-amber-600" />
                  <span>{medalLabel}</span>
                </span>
                <h3 className="text-lg font-bold text-[#063D35] flex items-center justify-center gap-1.5 mt-0.5">
                  <span className="truncate max-w-[180px]">{player.nickname}</span>
                  {player.isCurrentUser && (
                    <span className="text-[10px] bg-[#8FE16B] text-[#063D35] px-1.5 py-0.5 rounded font-bold shrink-0">
                      TÚ
                    </span>
                  )}
                </h3>
                <span className="text-xs text-[#75817A] block truncate">
                  {player.school} · {player.grade}
                </span>
              </div>

              <div className="pt-2.5 border-t border-[#DCE8D8]/60 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold">
                <span className="text-[#063D35] tabular-nums font-bold">
                  {player.points.toLocaleString('es-PE')} pts
                </span>
                <span className="text-[#DCE8D8]">·</span>
                <span className="text-[#192522] tabular-nums">
                  {player.gamesPlayed} {player.gamesPlayed === 1 ? 'partida' : 'partidas'}
                </span>
                <span className="text-[#DCE8D8]">·</span>
                <span className="text-amber-700 inline-flex items-center gap-1 tabular-nums">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{player.streak}d</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters & Full Real Table */}
      <div className="bg-white/95 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#EEF6EA] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#063D35]" />
              <span className="font-bold text-sm text-[#063D35]">
                Estudiantes Registrados en Tiempo Real
              </span>
            </div>
            <span className="text-xs text-[#75817A] tabular-nums">
              {combined.length} {combined.length === 1 ? 'registrado' : 'registrados'} · {activePlayers.length}{' '}
              {activePlayers.length === 1 ? 'activo con partidas' : 'con partidas'}
            </span>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#75817A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar estudiante por apodo o sede..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FDFEFD] text-xs sm:text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value as 'Todos' | StudentGrade)}
                className="px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FDFEFD] text-xs font-semibold text-[#063D35] focus:outline-hidden focus:border-[#8FE16B]"
              >
                {GRADES_FILTER.map((g) => (
                  <option key={g} value={g}>
                    {g === 'Todos' ? 'Todos los grados' : g}
                  </option>
                ))}
              </select>

              <div className="inline-flex p-0.5 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8]">
                <button
                  type="button"
                  onClick={() => setActivityFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    activityFilter === 'all'
                      ? 'bg-[#063D35] text-white'
                      : 'text-[#75817A] hover:text-[#063D35]'
                  }`}
                >
                  Todos ({combined.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActivityFilter('active')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    activityFilter === 'active'
                      ? 'bg-[#063D35] text-white'
                      : 'text-[#75817A] hover:text-[#063D35]'
                  }`}
                >
                  Con partidas ({activePlayers.length})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Column Header on Desktop */}
        <div className="hidden sm:grid sm:grid-cols-12 px-5 py-2.5 bg-[#EEF6EA]/50 border-b border-[#EEF6EA] text-[11px] font-bold uppercase tracking-wider text-[#75817A]">
          <div className="col-span-1">Puesto</div>
          <div className="col-span-5">Estudiante</div>
          <div className="col-span-2 text-right">Partidas</div>
          <div className="col-span-2 text-right">Logros / Racha</div>
          <div className="col-span-2 text-right">Puntaje</div>
        </div>

        {loadingServer && combined.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#75817A]">
            Sincronizando clasificación real de estudiantes...
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-bold text-[#063D35]">
              No hay estudiantes que coincidan con los filtros actuales
            </p>
            <p className="text-xs text-[#75817A]">
              {activityFilter === 'active' && activePlayers.length === 0
                ? 'Aún nadie ha completado una partida. ¡Sé el primero en jugar y marcar el puntaje inicial!'
                : 'Prueba limpiando el buscador o seleccionando todos los grados.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setGradeFilter('Todos');
                setActivityFilter('all');
              }}
              className="mt-2 px-4 py-1.5 rounded-xl bg-[#EEF6EA] text-[#063D35] text-xs font-bold hover:bg-[#DCE8D8] transition-colors"
            >
              Ver todos los registrados
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EEF6EA]">
            {filteredEntries.map((item) => (
              <div
                key={item.uid || item.nickname}
                className={`px-4 sm:px-5 py-3.5 flex sm:grid sm:grid-cols-12 items-center justify-between gap-3 transition-colors ${
                  item.isCurrentUser ? 'bg-[#EEF6EA]/75 font-semibold' : 'hover:bg-gray-50/70'
                }`}
              >
                <div className="flex items-center gap-3 sm:col-span-6 min-w-0">
                  <span className="w-7 text-center font-bold text-sm text-[#75817A] tabular-nums shrink-0">
                    #{item.rank}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#DCE8D8] flex items-center justify-center text-lg shrink-0">
                    {getAvatarEmoji(item.avatar)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#063D35] truncate">
                        {item.nickname}
                      </span>
                      {item.isCurrentUser && (
                        <span className="text-[10px] bg-[#063D35] text-white px-2 py-0.5 rounded font-bold shrink-0">
                          Tú
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#75817A] block truncate">
                      {item.school} · {item.grade} · Nv.{item.level ?? 1}
                    </span>
                  </div>
                </div>

                <div className="hidden sm:block sm:col-span-2 text-right">
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      item.gamesPlayed > 0 ? 'text-[#063D35]' : 'text-[#75817A]'
                    }`}
                  >
                    {item.gamesPlayed} {item.gamesPlayed === 1 ? 'partida' : 'partidas'}
                  </span>
                </div>

                <div className="hidden sm:flex sm:col-span-2 items-center justify-end gap-2.5 text-xs tabular-nums">
                  <span className="text-[#75817A] font-medium">
                    {item.badgesCount ?? 0} logros
                  </span>
                  <span className="text-amber-700 font-semibold inline-flex items-center gap-0.5">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{item.streak}d</span>
                  </span>
                </div>

                <div className="text-right sm:col-span-2 shrink-0">
                  <span className="text-sm font-extrabold text-[#063D35] tabular-nums block">
                    {item.points.toLocaleString('es-PE')} pts
                  </span>
                  <span className="text-[11px] text-[#75817A] sm:hidden tabular-nums">
                    {item.gamesPlayed} part. · {item.streak}d
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
