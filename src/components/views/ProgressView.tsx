import React from 'react';
import {
  TrendingUp,
  Award,
  CheckCircle,
  Clock,
  Flame,
  Calendar,
  Gamepad2,
  Sparkles,
} from 'lucide-react';
import { UserProfile } from '../../types';
import { GAMES_CATALOG, ALL_BADGES } from '../../data/constants';

interface ProgressViewProps {
  userProfile: UserProfile;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ userProfile }) => {
  // Aggregate total questions and correct across games
  let totalAnswered = 0;
  let totalCorrect = 0;

  Object.values(userProfile.gameStats).forEach((st) => {
    totalAnswered += st.totalQuestions;
    totalCorrect += st.totalCorrect;
  });

  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  // Find favorite game (most played)
  let favoriteGameId = 'quiz-master';
  let maxPlays = -1;
  Object.entries(userProfile.gameStats).forEach(([id, st]) => {
    if (st.played > maxPlays) {
      maxPlays = st.played;
      favoriteGameId = id;
    }
  });

  const favoriteGame = GAMES_CATALOG.find((g) => g.id === favoriteGameId) || GAMES_CATALOG[0];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-[#063D35] tracking-tight">
          Mis Progresos y Estadísticas
        </h2>
        <p className="text-sm text-[#75817A] mt-1">
          Registro analítico del aprendizaje, precisión y competencias desarrolladas
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-sm transition-shadow space-y-2">
          <span className="text-xs text-[#75817A] font-semibold block">Total de Puntos</span>
          <span className="text-2xl md:text-3xl font-extrabold text-[#063D35] tabular-nums block">
            {userProfile.totalPoints}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium">Experiencia acumulada</span>
        </div>

        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-sm transition-shadow space-y-2">
          <span className="text-xs text-[#75817A] font-semibold block">Partidas Jugadas</span>
          <span className="text-2xl md:text-3xl font-extrabold text-[#063D35] tabular-nums block">
            {userProfile.totalGamesPlayed}
          </span>
          <span className="text-[11px] text-[#75817A]">En las modalidades IB</span>
        </div>

        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-sm transition-shadow space-y-2">
          <span className="text-xs text-[#75817A] font-semibold block">Precisión Global</span>
          <span className="text-2xl md:text-3xl font-extrabold text-emerald-700 tabular-nums block">
            {totalAnswered > 0 ? `${overallAccuracy}%` : '---'}
          </span>
          <span className="text-[11px] text-[#75817A]">
            {totalCorrect} de {totalAnswered} aciertos
          </span>
        </div>

        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-sm transition-shadow space-y-2">
          <span className="text-xs text-[#75817A] font-semibold block">Racha Vigente</span>
          <span className="text-2xl md:text-3xl font-extrabold text-amber-600 tabular-nums block flex items-center gap-1.5">
            <Flame className="w-6 h-6 fill-amber-500 text-amber-600" />
            <span>{userProfile.streakDays}</span>
          </span>
          <span className="text-[11px] text-[#75817A]">Días consecutivos</span>
        </div>
      </div>

      {/* Breakdown per Game Table/Cards */}
      <section className="bg-white/92 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-[#063D35] flex items-center gap-2">
          <Gamepad2 className="w-4 h-4 text-[#8FE16B]" />
          <span>Rendimiento por Juego</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES_CATALOG.map((game) => {
            const st = userProfile.gameStats[game.id];
            const rate = st && st.totalQuestions > 0 ? Math.round((st.totalCorrect / st.totalQuestions) * 100) : 0;

            return (
              <div key={game.id} className="p-4 rounded-2xl bg-[#EEF6EA]/60 border border-[#DCE8D8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#063D35]">{game.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white text-[#75817A] border border-[#DCE8D8]">
                    {game.category}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-white rounded-xl border border-[#DCE8D8]/70">
                    <span className="text-[10px] text-[#75817A] block">Jugadas</span>
                    <strong className="text-[#063D35] tabular-nums text-sm">{st ? st.played : 0}</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-[#DCE8D8]/70">
                    <span className="text-[10px] text-[#75817A] block">Récord</span>
                    <strong className="text-emerald-700 tabular-nums text-sm">{st ? st.bestScore : 0}</strong>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-[#DCE8D8]/70">
                    <span className="text-[10px] text-[#75817A] block">Acierto</span>
                    <strong className="text-[#063D35] tabular-nums text-sm">{rate}%</strong>
                  </div>
                </div>

                <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                  <div className="h-full bg-[#063D35] rounded-full" style={{ width: `${rate}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Activity History */}
      <section className="bg-white/92 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#063D35] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#8FE16B]" />
            <span>Historial Reciente de Actividad</span>
          </h3>
          <span className="text-xs text-[#75817A]">
            {userProfile.activityHistory.length} registros guardados
          </span>
        </div>

        {userProfile.activityHistory.length === 0 ? (
          <div className="p-8 text-center bg-[#EEF6EA]/50 rounded-2xl border border-dashed border-[#DCE8D8]">
            <p className="text-xs text-[#75817A]">
              Aún no has jugado ninguna partida. ¡Elige un juego en el catálogo para registrar tu progreso!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EEF6EA] max-h-96 overflow-y-auto">
            {userProfile.activityHistory.map((act) => {
              const dateStr = new Date(act.timestamp).toLocaleDateString('es-PE', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div key={act.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#EEF6EA] flex items-center justify-center text-[#063D35] font-bold text-xs shrink-0">
                      ✓
                    </div>
                    <div>
                      <span className="font-bold text-sm text-[#063D35] block">{act.gameName}</span>
                      <span className="text-[#75817A] text-[11px] block">{act.summary || 'Partida completada'}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-emerald-700 block">+{act.pointsEarned} pts</span>
                    <span className="text-[10px] text-[#75817A]">{dateStr}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
