import React, { useEffect } from 'react';
import {
  Award,
  Sparkles,
  X,
  ChevronRight,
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
  Crown,
} from 'lucide-react';
import { ALL_BADGES } from '../../data/constants';

interface AchievementToastProps {
  badgeId: string | null;
  extraBadgesCount?: number;
  isLevelUp: boolean;
  levelNumber?: number;
  onClose: () => void;
  onViewBadges: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  badgeId,
  extraBadgesCount = 0,
  isLevelUp,
  levelNumber,
  onClose,
  onViewBadges,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5500);
    return () => clearTimeout(timer);
  }, [badgeId, isLevelUp, extraBadgesCount, onClose]);

  if (!badgeId && !isLevelUp) return null;

  const badge = badgeId ? ALL_BADGES.find((b) => b.id === badgeId) : null;
  const BadgeIcon =
    badge?.icon === 'Zap'
      ? Zap
      : badge?.icon === 'Scale'
      ? Scale
      : badge?.icon === 'FlaskConical'
      ? FlaskConical
      : badge?.icon === 'GitCommitHorizontal'
      ? GitCommitHorizontal
      : badge?.icon === 'Search'
      ? Search
      : badge?.icon === 'Target'
      ? Target
      : badge?.icon === 'ShieldCheck'
      ? ShieldCheck
      : badge?.icon === 'EyeOff'
      ? EyeOff
      : badge?.icon === 'Crosshair'
      ? Crosshair
      : badge?.icon === 'Trophy'
      ? Trophy
      : badge?.icon === 'Medal'
      ? Medal
      : badge?.icon === 'Crown'
      ? Crown
      : Award;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full animate-bounceIn">
      <div className="p-4 bg-[#063D35] text-white rounded-2xl shadow-2xl border-2 border-[#8FE16B] flex items-start gap-3 relative">
        <div className="w-10 h-10 rounded-xl bg-[#8FE16B] text-[#063D35] flex items-center justify-center shrink-0 font-bold">
          {isLevelUp ? <Sparkles className="w-6 h-6" /> : <BadgeIcon className="w-6 h-6" />}
        </div>

        <div className="flex-1 space-y-1 pr-6">
          <span className="text-[10px] font-bold text-[#8FE16B] uppercase tracking-wider block">
            {isLevelUp ? '¡Subiste de Nivel!' : '¡Nueva Insignia Desbloqueada!'}
          </span>
          <h4 className="text-sm font-extrabold text-white leading-tight">
            {isLevelUp ? `Nivel ${levelNumber} Alcanzado` : badge?.title}
          </h4>
          <p className="text-xs text-[#DCE8D8] leading-tight">
            {isLevelUp
              ? extraBadgesCount > 0
                ? `Además desbloqueaste ${extraBadgesCount} nueva(s) insignia(s) competitiva(s).`
                : 'Has demostrado constancia y mayor dominio del conocimiento.'
              : badge?.description}
          </p>
          {!isLevelUp && extraBadgesCount > 0 && (
            <p className="text-[11px] font-bold text-[#8FE16B]">
              +{extraBadgesCount} insignia{extraBadgesCount > 1 ? 's' : ''} adicional{extraBadgesCount > 1 ? 'es' : ''} lograda{extraBadgesCount > 1 ? 's' : ''}
            </p>
          )}

          <button
            onClick={() => {
              onViewBadges();
              onClose();
            }}
            className="text-[11px] font-bold text-[#8FE16B] hover:underline flex items-center gap-1 pt-1"
          >
            <span>Ver todas mis insignias</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-white/70 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
