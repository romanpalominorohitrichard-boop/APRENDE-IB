import React, { useState } from 'react';
import { WifiOff, Wifi, Info, X } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const isOnline = useOnlineStatus();
  const [showInfo, setShowInfo] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowInfo(true)}
        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
          isOnline
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse hover:bg-amber-200'
        }`}
        title="Ver estado de conexión y modo offline"
      >
        {isOnline ? (
          <>
            <Wifi className="w-3.5 h-3.5 text-emerald-600" />
            <span className={compact ? 'hidden sm:inline' : ''}>En línea (Cacheado)</span>
          </>
        ) : (
          <>
            <WifiOff className="w-3.5 h-3.5 text-amber-700" />
            <span className={compact ? 'hidden sm:inline' : ''}>Modo sin conexión</span>
          </>
        )}
      </button>

      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#DCE8D8]">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEF6EA]">
              <div className="flex items-center gap-2 text-[#063D35] font-semibold">
                {isOnline ? <Wifi className="w-5 h-5 text-[#8FE16B]" /> : <WifiOff className="w-5 h-5 text-amber-600" />}
                <span>Estado de YACHAY OFFLINE</span>
              </div>
              <button
                onClick={() => setShowInfo(false)}
                className="p-1 rounded-lg hover:bg-[#EEF6EA] text-[#75817A] hover:text-[#192522]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#192522]">
              <div className="p-3 bg-[#EEF6EA] rounded-xl flex items-start gap-3">
                <Info className="w-5 h-5 text-[#063D35] shrink-0 mt-0.5" />
                <p>
                  <strong>{isOnline ? 'Conexión activa:' : 'Modo sin internet activo:'}</strong>{' '}
                  Todos los 11 juegos IB, temarios oficiales, mazos de memoria y tu progreso están guardados en tu dispositivo. Puedes cerrar la app y volver a abrirla en cualquier momento sin internet.
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE8D8] p-3 space-y-2">
                <div className="flex justify-between text-xs text-[#75817A]">
                  <span>Recursos almacenados</span>
                  <span className="font-semibold text-emerald-700">100% disponibles</span>
                </div>
                <div className="flex justify-between text-xs text-[#75817A]">
                  <span>Banco de preguntas</span>
                  <span className="font-semibold text-emerald-700">Integrado en la app</span>
                </div>
                <div className="flex justify-between text-xs text-[#75817A]">
                  <span>Guardado de progreso</span>
                  <span className="font-semibold text-emerald-700">Almacenamiento Local (Persistente)</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowInfo(false)}
              className="mt-5 w-full rounded-xl bg-[#063D35] text-white py-2 text-sm font-medium hover:bg-[#0A4D43] transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
};
