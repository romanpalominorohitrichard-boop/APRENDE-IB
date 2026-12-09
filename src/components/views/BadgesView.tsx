import React, { useMemo, useState } from 'react';
import {
  Award,
  Sparkles,
  Brain,
  Calculator,
  Compass,
  Flame,
  BookOpen,
  Layers,
  Mountain,
  Link,
  GraduationCap,
  Crown,
  Lock,
  CheckCircle2,
  Zap,
  Scale,
  FlaskConical,
  GitCommitHorizontal,
  Search,
  Target,
  ShieldCheck,
  EyeOff,
  Crosshair,
  Trophy,
  Medal,
} from 'lucide-react';
import { Badge, BadgeDifficulty, UserProfile } from '../../types';
import { ALL_BADGES } from '../../data/constants';
import { createDefaultCompetitiveStats } from '../../utils/storage';

interface BadgesViewProps {
  userProfile: UserProfile;
}

export const BadgesView: React.FC<BadgesViewProps> = ({ userProfile }) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | BadgeDifficulty>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  const compStats = useMemo(
    () => createDefaultCompetitiveStats(userProfile.competitiveStats),
    [userProfile.competitiveStats]
  );

  const categories = useMemo(() => {
    const set = new Set(ALL_BADGES.map((b) => b.category));
    return ['Todas', ...Array.from(set)];
  }, []);

  const getBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return Sparkles;
      case 'Zap':
        return Zap;
      case 'Scale':
        return Scale;
      case 'FlaskConical':
        return FlaskConical;
      case 'GitCommitHorizontal':
        return GitCommitHorizontal;
      case 'Brain':
        return Brain;
      case 'Calculator':
        return Calculator;
      case 'Compass':
        return Compass;
      case 'Flame':
        return Flame;
      case 'BookOpen':
        return BookOpen;
      case 'Layers':
        return Layers;
      case 'Mountain':
        return Mountain;
      case 'Link':
        return Link;
      case 'GraduationCap':
        return GraduationCap;
      case 'Crown':
        return Crown;
      case 'Search':
        return Search;
      case 'Target':
        return Target;
      case 'ShieldCheck':
        return ShieldCheck;
      case 'EyeOff':
        return EyeOff;
      case 'Crosshair':
        return Crosshair;
      case 'Trophy':
        return Trophy;
      case 'Medal':
        return Medal;
      case 'Award':
      default:
        return Award;
    }
  };

  const getMetricProgress = (badge: Badge): { current: number; target: number } | null => {
    if (!badge.targetValue || !badge.metricKey) return null;
    let current = 0;
    switch (badge.metricKey) {
      case 'totalGamesPlayed':
        current = userProfile.totalGamesPlayed;
        break;
      case 'totalPoints':
        current = userProfile.totalPoints;
        break;
      case 'streakDays':
        current = userProfile.streakDays;
        break;
      case 'level':
        current = userProfile.level;
        break;
      case 'perfectRounds':
        current = compStats.perfectRounds;
        break;
      case 'perfectAdvancedRounds':
        current = compStats.perfectAdvancedRounds;
        break;
      case 'noHintAdvancedRounds':
        current = compStats.noHintAdvancedRounds;
        break;
      case 'bestHighAccuracyStreak':
        current = compStats.bestHighAccuracyStreak;
        break;
      case 'subjectsMastered':
        current = compStats.masteredSubjectIds.length;
        break;
      default:
        return null;
    }
    return {
      current: Math.min(badge.targetValue, current),
      target: badge.targetValue,
    };
  };

  const unlockedSet = useMemo(
    () => new Set(userProfile.unlockedBadgeIds),
    [userProfile.unlockedBadgeIds]
  );

  const unlockedCount = ALL_BADGES.filter((b) => unlockedSet.has(b.id)).length;
  const totalBadges = ALL_BADGES.length;
  const progressPercent = totalBadges > 0 ? Math.round((unlockedCount / totalBadges) * 100) : 0;

  const eliteBadges = ALL_BADGES.filter((b) => b.difficulty === 'Élite');
  const eliteUnlocked = eliteBadges.filter((b) => unlockedSet.has(b.id)).length;

  const filteredBadges = useMemo(() => {
    return ALL_BADGES.filter((badge) => {
      const isUnlocked = unlockedSet.has(badge.id);
      if (statusFilter === 'unlocked' && !isUnlocked) return false;
      if (statusFilter === 'locked' && isUnlocked) return false;
      const tier = badge.difficulty || 'Estándar';
      if (difficultyFilter !== 'all' && tier !== difficultyFilter) return false;
      if (categoryFilter !== 'Todas' && badge.category !== categoryFilter) return false;
      return true;
    });
  }, [unlockedSet, statusFilter, difficultyFilter, categoryFilter]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="p-6 md:p-8 bg-white/95 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-bold text-[#063D35]/80">
            <Award className="w-3.5 h-3.5 text-[#063D35]" />
            <span>Sistema Competitivo de Logros IB</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#063D35] tracking-tight">
            Insignias y Desafíos de Élite
          </h2>
          <p className="text-sm text-[#75817A] max-w-xl">
            Supera partidas perfectas en Avanzado sin pistas, sostén rachas largas, domina múltiples asignaturas IB y conquista el podio real.
          </p>
          <p className="text-xs font-semibold text-[#063D35] pt-1 tabular-nums">
            Logros Élite desbloqueados: {eliteUnlocked} / {eliteBadges.length} · Asignaturas dominadas: {compStats.masteredSubjectIds.length}
          </p>
        </div>

        <div className="p-4 bg-[#EEF6EA] rounded-2xl border border-[#DCE8D8] text-center min-w-48 space-y-2">
          <span className="text-xs text-[#75817A] block font-semibold">Progreso Total</span>
          <span className="text-3xl font-extrabold text-[#063D35] tabular-nums block">
            {unlockedCount} / {totalBadges}
          </span>
          <div className="w-full h-2 bg-white rounded-full overflow-hidden">
            <div
              className="h-full bg-[#8FE16B] rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 bg-white/95 rounded-2xl border border-[#DCE8D8] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8]">
            {(
              [
                { id: 'all', label: `Todas (${totalBadges})` },
                { id: 'unlocked', label: `Logradas (${unlockedCount})` },
                { id: 'locked', label: `Por lograr (${totalBadges - unlockedCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  statusFilter === opt.id
                    ? 'bg-[#063D35] text-white'
                    : 'text-[#75817A] hover:text-[#063D35]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="inline-flex p-0.5 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8]">
            {(['all', 'Estándar', 'Competitivo', 'Élite'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setDifficultyFilter(tier)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  difficultyFilter === tier
                    ? 'bg-[#063D35] text-white'
                    : 'text-[#75817A] hover:text-[#063D35]'
                }`}
              >
                {tier === 'all' ? 'Todo rango' : tier}
              </button>
            ))}
          </div>
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FDFEFD] text-xs font-semibold text-[#063D35] focus:outline-hidden focus:border-[#8FE16B]"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'Todas' ? 'Todas las categorías' : cat}
            </option>
          ))}
        </select>
      </div>

      {/* Badges Grid */}
      {filteredBadges.length === 0 ? (
        <div className="p-10 bg-white/90 rounded-3xl border border-[#DCE8D8] text-center space-y-2">
          <p className="text-sm font-bold text-[#063D35]">
            No hay insignias en esta combinación de filtros
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setDifficultyFilter('all');
              setCategoryFilter('Todas');
            }}
            className="px-4 py-1.5 rounded-xl bg-[#EEF6EA] text-[#063D35] text-xs font-bold hover:bg-[#DCE8D8] transition-colors"
          >
            Mostrar todas las insignias
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBadges.map((badge) => {
            const isUnlocked = unlockedSet.has(badge.id);
            const Icon = getBadgeIcon(badge.icon);
            const tier = badge.difficulty || 'Estándar';
            const metric = getMetricProgress(badge);
            const metricPct = metric
              ? Math.min(100, Math.round((metric.current / metric.target) * 100))
              : 0;

            return (
              <div
                key={badge.id}
                className={`p-5 rounded-3xl border transition-all flex items-start gap-4 ${
                  isUnlocked
                    ? 'bg-white/95 backdrop-blur-xs border-[#8FE16B]/70 shadow-xs'
                    : tier === 'Élite'
                    ? 'bg-white/80 backdrop-blur-xs border-amber-200/80 opacity-90'
                    : 'bg-white/70 backdrop-blur-xs border-[#DCE8D8] opacity-80'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs ${
                    isUnlocked
                      ? 'bg-[#063D35] text-[#8FE16B]'
                      : tier === 'Élite'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {isUnlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#75817A] truncate">
                      {badge.category} ·{' '}
                      <span
                        className={
                          tier === 'Élite'
                            ? 'text-amber-700'
                            : tier === 'Competitivo'
                            ? 'text-[#063D35]'
                            : 'text-[#75817A]'
                        }
                      >
                        {tier}
                      </span>
                    </span>
                    {isUnlocked && (
                      <span className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Logrado</span>
                      </span>
                    )}
                  </div>

                  <h3
                    className={`font-bold text-sm leading-tight ${
                      isUnlocked ? 'text-[#063D35]' : 'text-gray-700'
                    }`}
                  >
                    {badge.title}
                  </h3>

                  <p className="text-xs text-[#75817A] leading-relaxed">{badge.description}</p>

                  {metric && (
                    <div className="pt-1 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#75817A] tabular-nums">
                        <span>Avance</span>
                        <span>
                          {metric.current.toLocaleString('es-PE')} /{' '}
                          {metric.target.toLocaleString('es-PE')}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#EEF6EA] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isUnlocked ? 'bg-[#8FE16B]' : 'bg-[#063D35]/40'
                          }`}
                          style={{ width: `${isUnlocked ? 100 : metricPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
