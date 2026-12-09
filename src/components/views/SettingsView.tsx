import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Save,
  AlertTriangle,
  Smartphone,
  HardDrive,
  Check,
  RotateCcw,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { UserProfile, StudentGrade } from '../../types';
import { saveUserProfile } from '../../utils/storage';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface SettingsViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetProgress: () => void;
  onToggleSound: () => void;
  onSignOut: () => void;
}

const GRADES: StudentGrade[] = [
  '3° COAR',
  '4° COAR',
  '5° COAR',
  '1° Secundaria',
  '2° Secundaria',
  '3° Secundaria',
  '4° Secundaria',
  '5° Secundaria',
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  userProfile,
  onUpdateProfile,
  onResetProgress,
  onToggleSound,
  onSignOut,
}) => {
  const [fullName, setFullName] = useState(userProfile.fullName);
  const [nickname, setNickname] = useState(userProfile.nickname);
  const [school, setSchool] = useState(userProfile.school);
  const [grade, setGrade] = useState<StudentGrade>(userProfile.grade);
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [showSaveNotice, setShowSaveNotice] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);

  useEffect(() => {
    setFullName(userProfile.fullName);
    setNickname(userProfile.nickname);
    setSchool(userProfile.school);
    setGrade(userProfile.grade);
    setAvatar(userProfile.avatar);
  }, [userProfile]);

  const avatars = [
    { id: 'condor', label: 'Cóndor Andino', emoji: '🦅' },
    { id: 'puma', label: 'Puma de Apurímac', emoji: '🐆' },
    { id: 'colibri', label: 'Colibrí de Cola Espátula', emoji: '🦜' },
    { id: 'alpaca', label: 'Alpaca de Altura', emoji: '🦙' },
    { id: 'amauta', label: 'Amauta del Saber', emoji: '🎓' },
    { id: 'chaski', label: 'Chaski Veloz', emoji: '🏃' },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...userProfile,
      fullName: (fullName.trim() || userProfile.fullName || 'Explorador COAR').slice(0, 80),
      nickname: (nickname.trim() || 'Explorador COAR').slice(0, 30),
      school: (school.trim() || 'COAR Apurímac').slice(0, 80),
      grade,
      avatar,
    };
    saveUserProfile(updated, updated.uid);
    onUpdateProfile(updated);
    setShowSaveNotice(true);
    setTimeout(() => setShowSaveNotice(false), 2500);
  };

  return (
    <div className="space-y-8 pb-12 max-w-3xl">
      <div>
        <h2 className="text-2xl font-extrabold text-[#063D35] tracking-tight">
          Configuración y Perfil
        </h2>
        <p className="text-sm text-[#75817A] mt-1">
          Personaliza tu cuenta validada y administra tus preferencias en Yachay Offline
        </p>
      </div>

      {/* 1. Student Profile Card */}
      <form onSubmit={handleSaveProfile} className="bg-white/92 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EEF6EA]">
          <div>
            <h3 className="text-base font-bold text-[#063D35]">Datos del Estudiante</h3>
            {userProfile.email && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Cuenta validada: {userProfile.email}</span>
              </div>
            )}
          </div>
          {showSaveNotice && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full animate-fadeIn">
              <Check className="w-3.5 h-3.5" />
              <span>Guardado exitosamente</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Nombre Completo
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={80}
              minLength={2}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30 transition-all"
              placeholder="Ej: Lucía Quispe"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Apodo de Explorador
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={30}
              minLength={2}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30 transition-all"
              placeholder="Ej: Kusi_Apurímac"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Institución / Sede
            </label>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              maxLength={80}
              minLength={2}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE8D8] text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B] focus:ring-2 focus:ring-[#8FE16B]/30 transition-all"
              placeholder="COAR Apurímac"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
              Grado Académico
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value as StudentGrade)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCE8D8] bg-white text-sm text-[#192522] focus:outline-hidden focus:border-[#8FE16B]"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Avatar selection */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
            Selecciona tu Avatar
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {avatars.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => setAvatar(av.id)}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                  avatar === av.id
                    ? 'border-[#063D35] bg-[#EEF6EA] ring-2 ring-[#063D35]/30'
                    : 'border-[#DCE8D8] bg-white hover:border-[#8FE16B]'
                }`}
              >
                <span className="text-2xl">{av.emoji}</span>
                <span className="text-xs font-bold text-[#063D35] leading-tight block">
                  {av.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit & Sign Out */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-semibold text-sm transition-all shadow-sm active:scale-95"
          >
            <Save className="w-4 h-4 text-[#8FE16B]" />
            <span>Actualizar Perfil</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCE8D8] hover:bg-rose-50 hover:border-rose-200 text-[#75817A] hover:text-rose-700 text-xs font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </form>

      {/* 2. Preferences & Audio Card */}
      <div className="bg-white/92 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-[#063D35] pb-2 border-b border-[#EEF6EA]">
          Preferencias de Juego
        </h3>

        <div className="flex items-center justify-between py-2">
          <div>
            <span className="text-sm font-bold text-[#063D35] block">Efectos de Sonido</span>
            <span className="text-xs text-[#75817A] block">
              Tonos sintetizados para aciertos, fallos y victoria (100% offline)
            </span>
          </div>

          <button
            onClick={onToggleSound}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              userProfile.soundEnabled
                ? 'bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {userProfile.soundEnabled ? <Volume2 className="w-4 h-4 text-[#063D35]" /> : <VolumeX className="w-4 h-4" />}
            <span>{userProfile.soundEnabled ? 'Activado' : 'Silenciado'}</span>
          </button>
        </div>
      </div>

      {/* 3. Offline & Storage Management */}
      <div className="bg-white/92 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-[#063D35] pb-2 border-b border-[#EEF6EA] flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-[#8FE16B]" />
          <span>Almacenamiento y Funcionamiento Offline</span>
        </h3>

        <div className="space-y-3 text-xs text-[#192522]">
          <div className="p-3 bg-[#EEF6EA] rounded-2xl flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-[#063D35] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Yachay Offline sincroniza tu cuenta validada en la nube y además almacena todos los bancos de preguntas y tu progreso en este dispositivo para que sigas jugando sin conexión.
            </p>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-[#EEF6EA]">
            <span className="text-[#75817A]">Instalación en la pantalla de inicio:</span>
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* 4. Danger Zone: Reset Progress */}
      <div className="bg-white/92 backdrop-blur-xs rounded-3xl border border-rose-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-rose-700">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-base font-bold">Zona de Reinicio</h3>
        </div>

        <p className="text-xs text-[#75817A] leading-relaxed">
          Si deseas comenzar tu progreso desde cero, puedes reiniciar todas tus estadísticas, puntos e insignias desbloqueadas. Esta acción no se puede deshacer.
        </p>

        <div>
          <button
            onClick={() => setShowResetConfirmModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-semibold text-xs transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reiniciar Todo mi Progreso</span>
          </button>
        </div>
      </div>

      {/* Two-step Confirmation Modal */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h4 className="text-lg font-bold text-[#063D35]">¿Estás completamente seguro?</h4>
              <p className="text-xs text-[#75817A]">
                Se eliminarán tus {userProfile.totalPoints} puntos, nivel {userProfile.level} y todas las insignias obtenidas.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onResetProgress();
                  setShowResetConfirmModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm"
              >
                Sí, Reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
