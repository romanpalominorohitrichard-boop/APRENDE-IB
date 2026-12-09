import React, { useState } from 'react';
import { Sparkles, ArrowRight, Check, Compass } from 'lucide-react';
import { UserProfile } from '../../types';

interface OnboardingModalProps {
  onComplete: (nickname: string, grade: '3° COAR' | '4° COAR' | '5° COAR', avatar: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete }) => {
  const [nickname, setNickname] = useState('');
  const [grade, setGrade] = useState<'3° COAR' | '4° COAR' | '5° COAR'>('4° COAR');
  const [avatar, setAvatar] = useState('condor');

  const avatars = [
    { id: 'condor', label: 'Cóndor', emoji: '🦅' },
    { id: 'puma', label: 'Puma', emoji: '🐆' },
    { id: 'colibri', label: 'Colibrí', emoji: '🦜' },
    { id: 'alpaca', label: 'Alpaca', emoji: '🦙' },
    { id: 'amauta', label: 'Amauta', emoji: '🎓' },
    { id: 'chaski', label: 'Chaski', emoji: '🏃' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(nickname.trim() || 'Explorador COAR', grade, avatar);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#DCE8D8] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#063D35] text-[#8FE16B] flex items-center justify-center mx-auto shadow-md">
            <Compass className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D35] tracking-tight">
            ¡Bienvenido a YACHAY OFFLINE!
          </h2>
          <p className="text-xs sm:text-sm text-[#75817A] max-w-xs mx-auto">
            Plataforma de juegos y retos de conocimiento diseñada para estudiantes del COAR Apurímac.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Tu Apodo o Nombre de Jugador
            </label>
            <input
              type="text"
              required
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ej: Kusi_Andahuaylas"
              maxLength={20}
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Tu Grado en Secundaria
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['3° COAR', '4° COAR', '5° COAR'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGrade(g)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    grade === g
                      ? 'bg-[#063D35] text-white border-[#063D35]'
                      : 'bg-[#FDFEFD] text-[#75817A] border-[#DCE8D8] hover:bg-[#EEF6EA]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Elige tu Avatar
            </label>
            <div className="grid grid-cols-3 gap-2">
              {avatars.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatar(av.id)}
                  className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    avatar === av.id
                      ? 'bg-[#EEF6EA] border-[#063D35] ring-2 ring-[#063D35]/30'
                      : 'bg-white border-[#DCE8D8] hover:border-[#8FE16B]'
                  }`}
                >
                  <span className="text-2xl">{av.emoji}</span>
                  <span className="text-[10px] font-bold text-[#063D35] mt-0.5">{av.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-[#EEF6EA] rounded-xl text-[11px] text-[#063D35] flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#8FE16B] shrink-0 mt-0.5" />
            <span>
              <strong>100% Sin Conexión:</strong> Tu perfil y progreso se guardarán en este dispositivo para que juegues cuando quieras sin internet.
            </span>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-bold text-sm shadow-md transition-all active:scale-95"
          >
            <span>COMENZAR A JUGAR</span>
            <ArrowRight className="w-4 h-4 text-[#8FE16B]" />
          </button>
        </form>
      </div>
    </div>
  );
};
