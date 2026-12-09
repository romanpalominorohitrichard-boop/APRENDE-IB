import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  Menu,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { UserProfile } from '../../types';
import { OfflineIndicator } from '../pwa/OfflineIndicator';

interface TopBarProps {
  userProfile: UserProfile;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenMobileMenu: () => void;
  onToggleSound: () => void;
  onOpenProfile: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  userProfile,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onToggleSound,
  onOpenProfile,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);

  // Keyboard shortcut '/' to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close notification dropdown on click outside
  useEffect(() => {
    if (!showNotifications) return;
    const handleOutside = (e: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showNotifications]);

  const getAvatarBadge = (avatar: string) => {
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

  return (
    <header className="sticky top-0 z-30 bg-[#EEF6EA]/85 backdrop-blur-md border-b border-[#DCE8D8] px-4 md:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Left: Mobile hamburger + Greetings */}
      <div className="flex items-center justify-between md:justify-start gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl bg-white/90 border border-[#DCE8D8] text-[#063D35] hover:bg-white"
          title="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-base md:text-lg font-bold text-[#063D35] tracking-tight leading-tight">
            ¡Hola, {userProfile.nickname || 'explorador del conocimiento'}!
          </h2>
          <p className="text-xs text-[#75817A] hidden sm:block">
            Hoy es un buen día para aprender jugando
          </p>
        </div>

        {/* Mobile quick profile trigger */}
        <button
          onClick={onOpenProfile}
          className="md:hidden flex items-center gap-1.5 px-2 py-1 rounded-xl bg-white/90 border border-[#DCE8D8]"
        >
          <span className="text-base">{getAvatarBadge(userProfile.avatar)}</span>
          <span className="text-xs font-bold text-[#063D35] tabular-nums">Nv.{userProfile.level}</span>
        </button>
      </div>

      {/* Center / Right Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3 justify-between md:justify-end w-full md:w-auto">
        {/* Search input with '/' shortcut */}
        <div className="relative flex-1 md:w-64 max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#75817A]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar juegos..."
            aria-label="Buscar juegos educativos"
            className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-white/90 border border-[#DCE8D8] text-xs md:text-sm text-[#192522] placeholder:text-[#75817A] focus:outline-hidden focus:bg-white focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30 transition-all"
          />
          {searchQuery ? (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#75817A] hover:text-[#192522]"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden lg:inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-mono text-[#75817A] bg-[#EEF6EA] border border-[#DCE8D8] rounded absolute right-2 top-1/2 -translate-y-1/2">
              /
            </kbd>
          )}
        </div>

        {/* Offline indicator */}
        <OfflineIndicator compact />

        {/* Sound toggle */}
        <button
          onClick={onToggleSound}
          className="p-2 rounded-xl bg-white/90 border border-[#DCE8D8] text-[#75817A] hover:text-[#063D35] hover:bg-white transition-colors"
          title={userProfile.soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
          aria-label="Alternar efectos de sonido"
        >
          {userProfile.soundEnabled ? (
            <Volume2 className="w-4 h-4 text-[#063D35]" />
          ) : (
            <VolumeX className="w-4 h-4 text-rose-500" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifContainerRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-white/90 border border-[#DCE8D8] text-[#75817A] hover:text-[#063D35] hover:bg-white transition-colors relative"
            title="Avisos y notificaciones"
            aria-label="Notificaciones"
          >
            <Bell className="w-4 h-4 text-[#063D35]" />
            {userProfile.unlockedBadgeIds.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-[#8FE16B] ring-2 ring-white absolute top-1.5 right-1.5" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-[#DCE8D8] shadow-xl p-4 z-50 animate-fadeIn">
              <div className="flex items-center justify-between pb-2 border-b border-[#EEF6EA]">
                <span className="text-xs font-bold text-[#063D35]">Notificaciones del Explorador</span>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-[#75817A] hover:text-[#192522] p-1"
                  aria-label="Cerrar notificaciones"
                >
                  ✕
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-xs text-[#192522]">
                <div className="p-2.5 rounded-xl bg-[#EEF6EA] flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#063D35] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-[#063D35]">Racha activa: {userProfile.streakDays} días</span>
                    <span className="text-[#75817A] text-[11px]">¡Sigue así! Cada día de práctica consolida tus aprendizajes.</span>
                  </div>
                </div>

                {userProfile.unlockedBadgeIds.length > 0 ? (
                  <div className="p-2.5 rounded-xl bg-emerald-50 flex items-start gap-2.5">
                    <Trophy className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block text-emerald-950">Insignias obtenidas</span>
                      <span className="text-emerald-800 text-[11px]">Has desbloqueado {userProfile.unlockedBadgeIds.length} insignias de mérito.</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-gray-50 text-[#75817A] text-[11px]">
                    Juega tu primera partida para desbloquear la insignia <strong>Primer Desafío</strong>.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Student Profile Button (Desktop) */}
        <button
          onClick={onOpenProfile}
          className="hidden md:flex items-center gap-2.5 pl-2.5 pr-3.5 py-1.5 rounded-xl bg-white/90 border border-[#DCE8D8] hover:bg-white hover:border-[#8FE16B] transition-all text-left shadow-2xs"
          title="Ver perfil de estudiante y configuración"
        >
          <div className="w-7 h-7 rounded-lg bg-[#EEF6EA] flex items-center justify-center text-sm">
            {getAvatarBadge(userProfile.avatar)}
          </div>
          <div className="leading-none">
            <span className="text-xs font-bold text-[#063D35] block truncate max-w-28">
              {userProfile.nickname}
            </span>
            <span className="text-[10px] text-[#75817A] font-medium tabular-nums">
              Nivel {userProfile.level} · {userProfile.grade}
            </span>
          </div>
        </button>
      </div>
    </header>
  );
};
