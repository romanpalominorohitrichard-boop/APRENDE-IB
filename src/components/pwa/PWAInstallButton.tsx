import React, { useState } from 'react';
import { Download, Smartphone, X, CheckCircle } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already installed as standalone PWA, hide
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`flex items-center gap-2 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] transition-all font-medium shadow-sm active:scale-95 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs md:text-sm'
        }`}
        title="Instalar Yachay Offline en tu dispositivo"
      >
        <Download className="w-4 h-4 text-[#8FE16B]" />
        <span className="whitespace-nowrap">Instalar App</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center gap-2 rounded-xl border border-[#063D35]/20 bg-white/80 text-[#063D35] hover:bg-[#EEF6EA] transition-all font-medium ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
          }`}
          title="Instalar en iPhone o iPad"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#063D35]" />
          <span className="whitespace-nowrap">Instalar en iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-[#DCE8D8]">
              <div className="flex items-center justify-between pb-3 border-b border-[#EEF6EA]">
                <div className="flex items-center gap-2 text-[#063D35] font-semibold text-base">
                  <Smartphone className="w-5 h-5 text-[#8FE16B]" />
                  <span>Instalar en iPhone o iPad</span>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg hover:bg-[#EEF6EA] text-[#75817A] hover:text-[#192522]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm text-[#192522]">
                <div className="flex items-start gap-3 p-3 bg-[#EEF6EA] rounded-xl">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#063D35] text-white text-xs font-bold shrink-0">1</span>
                  <p>Toca el botón <strong>Compartir</strong> <span className="inline-block px-1.5 py-0.5 bg-white rounded text-xs border border-gray-200">⎋</span> en la barra inferior de Safari.</p>
                </div>
                <div className="flex items-start gap-3 p-3 bg-[#EEF6EA] rounded-xl">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#063D35] text-white text-xs font-bold shrink-0">2</span>
                  <p>Desplaza hacia abajo y selecciona <strong>"Agregar al inicio"</strong> <span className="inline-block px-1.5 py-0.5 bg-white rounded text-xs border border-gray-200">⊕</span>.</p>
                </div>
                <div className="flex items-start gap-3 p-3 bg-[#EEF6EA] rounded-xl">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[#063D35] text-white text-xs font-bold shrink-0">3</span>
                  <p>Presiona <strong>"Agregar"</strong> en la esquina superior derecha para jugar 100% sin internet.</p>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#063D35] text-white py-2.5 text-sm font-medium hover:bg-[#0A4D43] transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback: quick offline mode info trigger
  return (
    <div className="hidden lg:flex items-center gap-1.5 text-xs text-[#063D35]/80 bg-white/70 px-2.5 py-1.5 rounded-lg border border-[#DCE8D8]">
      <CheckCircle className="w-3.5 h-3.5 text-[#063D35]" />
      <span>Modo Offline Listo</span>
    </div>
  );
};
