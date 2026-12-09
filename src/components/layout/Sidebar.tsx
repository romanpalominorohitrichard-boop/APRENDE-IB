import React from 'react';
import {
  Home,
  Gamepad2,
  Grid,
  TrendingUp,
  Trophy,
  Award,
  Settings,
  Sparkles,
  Bot,
  X,
  LogOut,
} from 'lucide-react';
import { ViewMode } from '../../types';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface SidebarProps {
  currentView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  unlockedBadgesCount: number;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  isOpenMobile,
  onCloseMobile,
  unlockedBadgesCount,
  onSignOut,
}) => {
  const navItems: { id: ViewMode; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'inicio', label: 'Inicio', icon: Home },
    { id: 'juegos', label: 'Juegos', icon: Gamepad2 },
    { id: 'categorias', label: 'Categorías', icon: Grid },
    { id: 'asistente', label: 'Asistente de IA', icon: Bot },
    { id: 'progresos', label: 'Mis progresos', icon: TrendingUp },
    { id: 'ranking', label: 'Ranking', icon: Trophy },
    { id: 'logros', label: 'Logros', icon: Award, badge: unlockedBadgesCount > 0 ? `${unlockedBadgesCount}` : undefined },
    { id: 'configuracion', label: 'Configuración', icon: Settings },
  ];

  const handleNavClick = (view: ViewMode) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen max-h-screen w-64 bg-white/92 backdrop-blur-md border-r border-[#DCE8D8] flex flex-col overflow-hidden transition-transform duration-300 ease-in-out shrink-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Brand & Logo */}
        <div className="shrink-0 flex items-center justify-between p-4 border-b border-[#EEF6EA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#063D35] flex items-center justify-center text-[#8FE16B] shadow-xs">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-[#063D35] leading-none">
                YACHAY
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-bold text-[#75817A] tracking-wider uppercase">
                  Offline
                </span>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#EEF6EA] text-[#063D35] font-semibold">
                  COAR
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-[#75817A] hover:bg-[#EEF6EA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items (Scrollable when viewport height is tight) */}
        <nav className="flex-1 min-h-0 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#063D35] text-white shadow-xs'
                    : 'text-[#75817A] hover:text-[#063D35] hover:bg-[#EEF6EA]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#8FE16B]' : 'text-[#75817A]'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-[#8FE16B] text-[#063D35]'
                        : 'bg-[#EEF6EA] text-[#063D35]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Card / Initiative info & Cerrar Sesión */}
        <div className="shrink-0 p-3.5 space-y-2.5 border-t border-[#EEF6EA] bg-white/95">
          <div className="p-2.5 rounded-2xl bg-[#EEF6EA] border border-[#DCE8D8]">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#063D35]">
              <Sparkles className="w-3.5 h-3.5 text-[#063D35] shrink-0" />
              <span>Iniciativa COAR Apurímac</span>
            </div>
            <p className="mt-1 text-[11px] text-[#75817A] leading-tight">
              Diseñado para estudiar, practicar y aprender sin depender de conexión a internet.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
