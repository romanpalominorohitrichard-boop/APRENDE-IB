import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Trophy,
  CheckCircle,
  TrendingUp,
  Flame,
  ArrowRight,
  Filter,
  Layers,
  Play,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Bot,
  X,
} from 'lucide-react';
import { UserProfile, GameDefinition, Category, Difficulty, IBSubjectId, IBTopicRecord } from '../../types';
import { GAMES_CATALOG, getGamesForSubject } from '../../data/constants';
import { IB_GROUPS, IB_SUBJECTS, getIBSubjectById } from '../../data/ibCurriculum';
import { fetchTopics } from '../../services/apiClient';
import { MathRichText } from '../common/MathRichText';

interface DashboardViewProps {
  userProfile: UserProfile;
  searchQuery: string;
  selectedCategory: Category;
  onSelectCategory: (cat: Category) => void;
  selectedDifficulty: Difficulty | 'Todos';
  onSelectDifficulty: (diff: Difficulty | 'Todos') => void;
  selectedSubject: IBSubjectId;
  onSelectSubject: (subjectId: IBSubjectId) => void;
  onLaunchGame: (game: GameDefinition) => void;
  onNavigateToProgress: () => void;
  onOpenAssistant: () => void;
}

const renderFallbackSvg = (game: GameDefinition) => {
  if (game.coverTheme === 'duelo') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#063D35] via-[#0B5347] to-[#042A24] relative overflow-hidden">
        <svg viewBox="0 0 360 180" className="w-full h-full opacity-90" aria-hidden="true">
          <circle cx="290" cy="40" r="70" fill="#8FE16B" fillOpacity="0.14" />
          <circle cx="70" cy="145" r="55" fill="#A6E879" fillOpacity="0.1" />
          <path d="M180 28 L195 75 L220 75 L178 138 L188 92 L162 92 Z" fill="#8FE16B" fillOpacity="0.88" />
          <circle cx="184" cy="84" r="58" stroke="#8FE16B" strokeOpacity="0.3" strokeWidth="1.5" fill="none" strokeDasharray="6 4" />
        </svg>
      </div>
    );
  }
  if (game.coverTheme === 'casos') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0A4D43] via-[#063D35] to-[#123830] relative overflow-hidden">
        <svg viewBox="0 0 360 180" className="w-full h-full opacity-90" aria-hidden="true">
          <rect x="64" y="28" width="96" height="114" rx="12" fill="#FFFFFF" fillOpacity="0.1" stroke="#8FE16B" strokeOpacity="0.35" />
          <rect x="200" y="38" width="96" height="104" rx="12" fill="#8FE16B" fillOpacity="0.14" stroke="#8FE16B" strokeOpacity="0.45" />
          <line x1="80" y1="54" x2="144" y2="54" stroke="#8FE16B" strokeWidth="3" strokeLinecap="round" />
          <line x1="80" y1="72" x2="136" y2="72" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="80" y1="88" x2="128" y2="88" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="216" y1="64" x2="280" y2="64" stroke="#8FE16B" strokeWidth="3" strokeLinecap="round" />
          <line x1="216" y1="82" x2="270" y2="82" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M162 84 L198 84" stroke="#8FE16B" strokeWidth="2.5" strokeDasharray="4 3" />
        </svg>
      </div>
    );
  }
  if (game.coverTheme === 'lab') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#052E28] via-[#063D35] to-[#0E5C4E] relative overflow-hidden">
        <svg viewBox="0 0 360 180" className="w-full h-full opacity-95" aria-hidden="true">
          <path d="M40 130 Q 110 25, 180 95 T 320 55" stroke="#8FE16B" strokeWidth="3" fill="none" />
          <path d="M40 140 L320 140" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx="110" cy="70" r="5" fill="#8FE16B" />
          <circle cx="180" cy="95" r="5" fill="#FFFFFF" />
          <circle cx="255" cy="74" r="5" fill="#8FE16B" />
          <rect x="262" y="24" width="66" height="36" rx="8" fill="#8FE16B" fillOpacity="0.16" stroke="#8FE16B" strokeOpacity="0.4" />
        </svg>
      </div>
    );
  }
  if (game.coverTheme === 'timeline') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#063D35] via-[#0D4F45] to-[#13382F] relative overflow-hidden">
        <svg viewBox="0 0 360 180" className="w-full h-full opacity-95" aria-hidden="true">
          <line x1="48" y1="90" x2="312" y2="90" stroke="#8FE16B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="72" cy="90" r="10" fill="#063D35" stroke="#8FE16B" strokeWidth="3" />
          <circle cx="144" cy="90" r="10" fill="#8FE16B" />
          <circle cx="216" cy="90" r="10" fill="#063D35" stroke="#8FE16B" strokeWidth="3" />
          <circle cx="288" cy="90" r="10" fill="#8FE16B" />
          <rect x="52" y="42" width="42" height="22" rx="6" fill="#FFFFFF" fillOpacity="0.16" />
          <rect x="124" y="114" width="42" height="22" rx="6" fill="#FFFFFF" fillOpacity="0.16" />
          <rect x="196" y="42" width="42" height="22" rx="6" fill="#FFFFFF" fillOpacity="0.16" />
          <rect x="268" y="114" width="42" height="22" rx="6" fill="#FFFFFF" fillOpacity="0.16" />
        </svg>
      </div>
    );
  }
  if (game.coverTheme === 'sopa') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#063D35] via-[#0B5549] to-[#042A24] relative overflow-hidden">
        <svg viewBox="0 0 360 180" className="w-full h-full opacity-95" aria-hidden="true">
          <rect x="76" y="20" width="208" height="140" rx="14" fill="#FFFFFF" fillOpacity="0.07" stroke="#8FE16B" strokeOpacity="0.35" />
          <rect x="92" y="38" width="176" height="26" rx="13" fill="#8FE16B" fillOpacity="0.22" stroke="#8FE16B" strokeOpacity="0.65" />
          <rect x="92" y="76" width="136" height="26" rx="13" fill="#FFFFFF" fillOpacity="0.1" />
          <rect x="128" y="114" width="140" height="26" rx="13" fill="#8FE16B" fillOpacity="0.18" stroke="#8FE16B" strokeOpacity="0.5" />
          <text x="106" y="56" fill="#8FE16B" fontSize="15" fontWeight="bold" fontFamily="monospace" letterSpacing="6">
            NUANCE
          </text>
          <text x="106" y="94" fill="#DCE8D8" fontSize="14" fontWeight="bold" fontFamily="monospace" letterSpacing="6">
            RHETORIC
          </text>
          <text x="142" y="132" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="monospace" letterSpacing="6">
            COGENT
          </text>
        </svg>
      </div>
    );
  }
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#063D35] via-[#0B5347] to-[#042A24] relative overflow-hidden flex items-center justify-center">
      <svg viewBox="0 0 360 180" className="w-full h-full opacity-85" aria-hidden="true">
        <circle cx="180" cy="90" r="56" stroke="#8FE16B" strokeOpacity="0.4" strokeWidth="2" fill="#8FE16B" fillOpacity="0.08" />
        <circle cx="180" cy="90" r="30" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.5" fill="none" />
        <path d="M120 140 L240 40" stroke="#8FE16B" strokeOpacity="0.25" strokeWidth="2" />
      </svg>
    </div>
  );
};

const GameCoverArtwork: React.FC<{ game: GameDefinition }> = ({ game }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!game.coverImage || imgFailed) {
    return renderFallbackSvg(game);
  }

  return (
    <img
      src={game.coverImage}
      alt={game.title}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
    />
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  userProfile,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  selectedDifficulty,
  onSelectDifficulty,
  selectedSubject,
  onSelectSubject,
  onLaunchGame,
  onNavigateToProgress,
  onOpenAssistant,
}) => {
  const [subjectTopicsDb, setSubjectTopicsDb] = useState<IBTopicRecord[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    if (selectedSubject === 'todas' || !navigator.onLine) {
      setSubjectTopicsDb([]);
      return;
    }
    let active = true;
    fetchTopics(selectedSubject)
      .then((rows) => {
        if (active) setSubjectTopicsDb(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedSubject]);

  const categories: Category[] = [
    'Todos',
    'Exámenes y Casos IB',
    'Ciencias y Laboratorio',
    'Matemática y Lógica',
    'Lenguas y Humanidades',
  ];
  const difficulties: (Difficulty | 'Todos')[] = ['Todos', 'Fácil', 'Intermedio', 'Avanzado'];

  const activeSubjectGuide = getIBSubjectById(selectedSubject);
  const subjectGames = getGamesForSubject(selectedSubject);

  const filteredGames = subjectGames.filter((game) => {
    const matchesSearch =
      searchQuery.trim() === '' ||
      game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      game.skillsTrained.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'Todos' || game.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const xpInCurrentLevel = userProfile.currentXp;
  const xpRequiredForLevel = 250;
  const xpPercentage = Math.min(100, Math.round((xpInCurrentLevel / xpRequiredForLevel) * 100));

  let totalQuestions = 0;
  let totalCorrect = 0;
  Object.values(userProfile.gameStats).forEach((st) => {
    if (!st) return;
    totalQuestions += st.totalQuestions;
    totalCorrect += st.totalCorrect;
  });
  const globalAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const mathLogicPlayed =
    (userProfile.gameStats['math-challenge']?.played || 0) +
    (userProfile.gameStats['mente-maestra']?.played || 0) +
    (userProfile.gameStats['duelo-ib']?.played || 0) +
    (userProfile.gameStats['casos-ib']?.played || 0);
  const commPlayed =
    (userProfile.gameStats['palabras-accion']?.played || 0) +
    (userProfile.gameStats['linea-tiempo-ib']?.played || 0) +
    (userProfile.gameStats['sopa-ingles-ib']?.played || 0);
  const scienceCulturePlayed =
    (userProfile.gameStats['quiz-master']?.played || 0) +
    (userProfile.gameStats['conecta-aprende']?.played || 0) +
    (userProfile.gameStats['memoria-activa']?.played || 0) +
    (userProfile.gameStats['lab-ib']?.played || 0);

  const lastPlayedEntry = userProfile.activityHistory[0];
  const lastPlayedGame = lastPlayedEntry
    ? GAMES_CATALOG.find((g) => g.id === lastPlayedEntry.gameId)
    : null;

  return (
    <div className="space-y-8 pb-12">
      {/* 1. HERO BANNER */}
      <section className="relative rounded-3xl overflow-hidden bg-[#063D35] text-white shadow-lg border border-[#063D35]/20">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07] text-[#8FE16B]"
          viewBox="0 0 800 320"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="90" cy="70" r="38" />
          <ellipse cx="90" cy="70" rx="38" ry="14" transform="rotate(35 90 70)" />
          <ellipse cx="90" cy="70" rx="38" ry="14" transform="rotate(-35 90 70)" />
          <path d="M360 270 L360 200 L430 270 Z" />
          <text x="415" y="75" fill="currentColor" stroke="none" fontSize="34" fontFamily="serif" fontStyle="italic">
            ∑ π √x
          </text>
        </svg>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch relative z-10">
          <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[#8FE16B] text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Iniciativa Pedagógica · COAR Apurímac · Programa del Diploma IB</span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-[1.15] text-white [text-wrap:balance] max-w-xl">
                APRENDE. JUEGA. DOMINA EL IB.
              </h1>

              <p className="text-sm md:text-base text-[#DCE8D8] max-w-xl leading-relaxed">
                Entrena con simuladores cronometrados, análisis de casos Prueba 1/2, laboratorios gráficos y temarios oficiales de las 13 asignaturas del IB sin depender de internet.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalogo-juegos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#8FE16B] text-[#063D35] font-bold text-sm shadow-md hover:bg-[#A6E879] transition-all active:scale-95 whitespace-nowrap"
              >
                <span>EXPLORAR JUEGOS IB</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/12 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md transition-all border border-[#8FE16B]/40 whitespace-nowrap"
              >
                <Bot className="w-4 h-4 text-[#8FE16B]" />
                <span>Asistente de IA</span>
              </button>

              {lastPlayedGame && (
                <button
                  onClick={() => onLaunchGame(lastPlayedGame)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm backdrop-blur-md transition-all border border-white/15 whitespace-nowrap"
                >
                  <Play className="w-4 h-4 text-[#8FE16B]" />
                  <span>Reanudar: {lastPlayedGame.title}</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-56 lg:min-h-full bg-[#063D35]">
            {!heroImgFailed ? (
              <img
                src="/images/hero-yachay-banner.jpg"
                alt="Estudiantes de secundaria en Apurímac jugando en Yachay Offline"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#063D35] via-[#0B5347] to-[#042A24] p-6">
                <svg viewBox="0 0 240 140" className="w-full max-w-[220px] opacity-85" aria-hidden="true">
                  <circle cx="120" cy="70" r="46" stroke="#8FE16B" strokeOpacity="0.45" strokeWidth="2" fill="#8FE16B" fillOpacity="0.1" />
                  <path d="M90 85 L120 42 L150 85 Z" stroke="#8FE16B" strokeWidth="2.5" fill="none" />
                  <circle cx="120" cy="70" r="8" fill="#8FE16B" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#063D35] via-[#063D35]/35 to-transparent" />
          </div>
        </div>
      </section>

      {/* 2. REAL STATISTICAL KPI STRIP */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-[#75817A]">
            <span className="text-xs font-semibold">Puntos Obtenidos</span>
            <div className="w-8 h-8 rounded-xl bg-[#EEF6EA] flex items-center justify-center text-[#063D35]">
              <Trophy className="w-4 h-4 text-[#063D35]" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#063D35] tabular-nums">
              {userProfile.totalPoints}
            </div>
            <span className="text-[11px] text-[#75817A] mt-0.5 block">
              Puntos acumulados en partidas
            </span>
          </div>
        </div>

        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-[#75817A]">
            <span className="text-xs font-semibold">Juegos Completados</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#063D35] tabular-nums">
              {userProfile.totalGamesPlayed}
            </div>
            <span className="text-[11px] text-[#75817A] mt-0.5 block">
              Desafíos resueltos con éxito
            </span>
          </div>
        </div>

        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-[#75817A]">
            <span className="text-xs font-semibold">Nivel Actual</span>
            <div className="w-8 h-8 rounded-xl bg-[#EEF6EA] flex items-center justify-center text-[#063D35]">
              <TrendingUp className="w-4 h-4 text-[#063D35]" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#063D35] tabular-nums">
                Nv. {userProfile.level}
              </span>
              <span className="text-xs text-[#75817A] tabular-nums font-semibold">
                {xpInCurrentLevel} / {xpRequiredForLevel} XP
              </span>
            </div>
            <div className="w-full h-2 bg-[#EEF6EA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#8FE16B] transition-all duration-500 rounded-full"
                style={{ width: `${xpPercentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="p-5 bg-white/92 backdrop-blur-xs rounded-2xl border border-[#DCE8D8] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-[#75817A]">
            <span className="text-xs font-semibold">Racha de Aprendizaje</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#063D35] tabular-nums">
                {userProfile.streakDays}
              </span>
              <span className="text-sm font-bold text-amber-600">días</span>
            </div>
            <span className="text-[11px] text-[#75817A] mt-0.5 block">
              Constancia en {userProfile.school || 'COAR Apurímac'}
            </span>
          </div>
        </div>
      </section>

      {/* 3. COMPETENCIES & ACCURACY ANALYTICS */}
      <section className="p-6 bg-white/92 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#EEF6EA] gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#063D35]">
              Competencias IB en Desarrollo
            </h2>
            <p className="text-xs text-[#75817A]">
              Distribución real de tus partidas y precisión académica acumulada
            </p>
          </div>

          <button
            onClick={onNavigateToProgress}
            className="flex items-center gap-1.5 text-xs font-bold text-[#063D35] hover:text-[#0A4D43] transition-colors self-start sm:self-auto"
          >
            <span>Ver estadísticas completas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-center">
          <div className="lg:col-span-3 flex items-center gap-4 border-b lg:border-b-0 lg:border-r border-[#EEF6EA] pb-4 lg:pb-0 lg:pr-6">
            <div className="relative w-16 h-16 shrink-0">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" fill="none" stroke="#EEF6EA" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#063D35"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 26}
                  strokeDashoffset={2 * Math.PI * 26 * (1 - globalAccuracy / 100)}
                  className="transition-all duration-700"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-[#063D35] tabular-nums">
                {totalQuestions > 0 ? `${globalAccuracy}%` : '—'}
              </span>
            </div>
            <div>
              <span className="text-xs font-bold text-[#063D35] block">Precisión Global</span>
              <span className="text-[11px] text-[#75817A] tabular-nums block mt-0.5">
                {totalQuestions > 0
                  ? `${totalCorrect} de ${totalQuestions} aciertos`
                  : 'Completa una partida'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#192522]">Exámenes, Lógica y Matemática</span>
                <span className="text-[#75817A] tabular-nums font-mono">{mathLogicPlayed} partidas</span>
              </div>
              <div className="w-full h-2 bg-[#EEF6EA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#063D35] rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (mathLogicPlayed / 6) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#192522]">Lenguas y Humanidades</span>
                <span className="text-[#75817A] tabular-nums font-mono">{commPlayed} partidas</span>
              </div>
              <div className="w-full h-2 bg-[#EEF6EA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#8FE16B] rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (commPlayed / 5) * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#192522]">Ciencias y Laboratorio IB</span>
                <span className="text-[#75817A] tabular-nums font-mono">{scienceCulturePlayed} partidas</span>
              </div>
              <div className="w-full h-2 bg-[#EEF6EA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#A6E879] rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (scienceCulturePlayed / 6) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CATÁLOGO DE JUEGOS EDUCATIVOS + 13 ASIGNATURAS IB */}
      <section id="catalogo-juegos" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D35] tracking-tight">
              Catálogo de Juegos Educativos IB
            </h2>
            <p className="text-xs sm:text-sm text-[#75817A]">
              Elige tu asignatura del Programa del Diploma para ver su temario oficial y entrenar con los juegos ideales para esa materia
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-white/90 rounded-xl border border-[#DCE8D8] self-start md:self-auto overflow-x-auto max-w-full">
            <span className="text-[11px] font-semibold text-[#75817A] px-2 flex items-center gap-1 whitespace-nowrap">
              <Filter className="w-3 h-3" />
              <span>Dificultad al iniciar:</span>
            </span>
            {difficulties.map((diff) => (
              <button
                key={diff}
                onClick={() => onSelectDifficulty(diff)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                  selectedDifficulty === diff
                    ? 'bg-[#063D35] text-white shadow-2xs'
                    : 'text-[#75817A] hover:text-[#192522] hover:bg-[#EEF6EA]'
                }`}
              >
                {diff === 'Todos' ? 'Automática' : diff}
              </button>
            ))}
          </div>
        </div>

        {/* IB 13 SUBJECTS SELECTOR PANEL */}
        <div className="p-5 bg-white/95 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#EEF6EA]">
            <div className="flex items-center gap-2 text-[#063D35]">
              <GraduationCap className="w-5 h-5 shrink-0" />
              <div>
                <h3 className="text-sm sm:text-base font-bold">Asignaturas Oficiales del Programa del Diploma IB (13)</h3>
                <p className="text-[11px] text-[#75817A]">
                  Haz clic en cualquier asignatura (NM / NS) para consultar los temas de examen y adaptar los juegos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectSubject('todas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap self-start sm:self-auto shrink-0 ${
                selectedSubject === 'todas'
                  ? 'bg-[#063D35] text-[#8FE16B] shadow-2xs'
                  : 'bg-[#EEF6EA] text-[#063D35] hover:bg-[#DCE8D8]'
              }`}
            >
              Todas las asignaturas (Mixto)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {IB_GROUPS.map((group) => {
              const groupSubjects = IB_SUBJECTS.filter((s) => s.group === group.id);
              return (
                <div key={group.id} className="p-3 rounded-2xl bg-[#FDFEFD] border border-[#EEF6EA] space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#75817A] block">
                    {group.title}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {groupSubjects.map((subj) => {
                      const isActive = selectedSubject === subj.id;
                      return (
                        <button
                          key={subj.id}
                          type="button"
                          onClick={() => onSelectSubject(subj.id)}
                          className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all text-left flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-[#063D35] text-white border-[#063D35] shadow-xs'
                              : 'bg-white text-[#192522] border-[#DCE8D8] hover:border-[#8FE16B] hover:bg-[#EEF6EA]/70'
                          }`}
                        >
                          <span>{subj.name}</span>
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0 ${
                              isActive
                                ? 'bg-[#8FE16B] text-[#063D35]'
                                : subj.level === 'NS'
                                ? 'bg-[#063D35]/10 text-[#063D35]'
                                : 'bg-[#EEF6EA] text-[#063D35]'
                            }`}
                          >
                            {subj.level}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* RESUMED IB SYLLABUS PANEL ON SUBJECT CLICK */}
          {activeSubjectGuide && (
            <div className="mt-3 p-5 rounded-2xl bg-[#EEF6EA]/85 border border-[#8FE16B]/50 space-y-4 animate-fadeIn">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-[#DCE8D8]">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#063D35]">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Temario Oficial IB Resumido · {activeSubjectGuide.groupTitle}</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#063D35] text-[#8FE16B] text-[11px]">
                      Nivel {activeSubjectGuide.level}
                    </span>
                  </div>
                  <h4 className="text-lg font-extrabold text-[#063D35]">
                    {activeSubjectGuide.name} ({activeSubjectGuide.level})
                  </h4>
                  <p className="text-xs sm:text-sm text-[#192522] leading-relaxed max-w-3xl">
                    {activeSubjectGuide.summary}
                  </p>
                  <p className="text-xs font-semibold text-[#063D35]">
                    {activeSubjectGuide.levelHighlight}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSubject('todas')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#DCE8D8] text-xs font-semibold text-[#75817A] hover:text-[#063D35] self-start shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Ver todas</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#063D35] block">
                    Ejes y Temas Evaluados en Examen
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeSubjectGuide.coreTopics.map((topic, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-white border border-[#DCE8D8] space-y-1">
                        <span className="text-xs font-bold text-[#063D35] block">{topic.title}</span>
                        <p className="text-[11px] text-[#75817A] leading-snug">{topic.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#063D35] flex items-center gap-1.5">
                      <ClipboardCheck className="w-3.5 h-3.5" />
                      <span>Estructura de Evaluación IB</span>
                    </span>
                    <div className="space-y-1.5">
                      {activeSubjectGuide.assessments.map((a, idx) => (
                        <div
                          key={idx}
                          className="px-3 py-2 rounded-xl bg-white border border-[#DCE8D8] flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="font-bold text-[#063D35]">{a.component}</span>
                          <span className="text-[#75817A] text-right">{a.weightOrFormat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-[11px] text-[#063D35]">
                    <strong>Términos de instrucción clave:</strong> {activeSubjectGuide.commandTerms.join(' · ')}
                  </div>
                  {activeSubjectGuide.id === 'ingles-b-ns' && (
                    <div className="p-2.5 rounded-xl bg-[#063D35] text-white text-[11px] font-medium">
                      Modo bilingüe activo: en todos los juegos verás preguntas y lecturas en inglés con pistas y guía pedagógica en español.
                    </div>
                  )}

                  {subjectTopicsDb.length > 0 && subjectTopicsDb[0].formulasLatex?.length > 0 && (
                    <div className="p-3 rounded-xl bg-white border border-[#DCE8D8] space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#063D35] block">
                        Ecuaciones y Notación Clave IB
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {subjectTopicsDb[0].formulasLatex.slice(0, 4).map((f, fIdx) => (
                          <div
                            key={fIdx}
                            className="px-2.5 py-1.5 rounded-lg bg-[#EEF6EA] border border-[#DCE8D8] text-xs text-[#063D35]"
                          >
                            <MathRichText text={f.includes('$') ? f : `$${f}$`} inlineOnly />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Curated Games Quick-Launch Strip inside the active IB Subject */}
              <div className="pt-4 border-t border-[#DCE8D8] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#063D35]">
                    <Layers className="w-4 h-4 shrink-0" />
                    <span>
                      {subjectGames.length} Juegos curados disponibles para {activeSubjectGuide.shortName} ({activeSubjectGuide.level})
                    </span>
                  </div>
                  <a
                    href="#grid-juegos-ib"
                    className="text-[11px] font-semibold text-[#063D35] hover:underline"
                  >
                    Ver tarjetas detalladas abajo ↓
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                  {subjectGames.map((game, idx) => (
                    <button
                      key={game.id}
                      type="button"
                      onClick={() => onLaunchGame(game)}
                      className="p-2.5 rounded-xl bg-white border border-[#DCE8D8] hover:border-[#063D35] hover:bg-[#FDFEFD] text-left transition-all group flex flex-col justify-between gap-1.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-bold text-[#75817A] tabular-nums">
                          {idx + 1}. {game.category.split(' ')[0]}
                        </span>
                        <span className="text-[10px] font-bold text-[#063D35] tabular-nums">
                          +{game.pointsReward} pts
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#063D35] group-hover:text-[#0A4D43] leading-snug line-clamp-2">
                        {game.title}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                        <Play className="w-3 h-3 fill-emerald-700" />
                        <span>Jugar ahora</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#063D35] text-white shadow-xs'
                    : 'bg-white/90 text-[#75817A] border border-[#DCE8D8] hover:border-[#8FE16B] hover:text-[#063D35]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Games Grid Header Count */}
        <div id="grid-juegos-ib" className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#75817A]">
          <span>
            Mostrando <strong className="text-[#063D35] tabular-nums">{filteredGames.length}</strong> de{' '}
            <strong className="text-[#063D35] tabular-nums">{subjectGames.length}</strong> juegos
            {activeSubjectGuide ? ` seleccionados para ${activeSubjectGuide.shortName} (${activeSubjectGuide.level})` : ' en modo Mixto'}
          </span>
          {(selectedCategory !== 'Todos' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={() => onSelectCategory('Todos')}
              className="text-xs font-semibold text-[#063D35] hover:underline"
            >
              Ver los {subjectGames.length} juegos
            </button>
          )}
        </div>

        {/* Games Grid */}
        {filteredGames.length === 0 ? (
          <div className="p-12 text-center bg-white/92 rounded-3xl border border-[#DCE8D8] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EEF6EA] flex items-center justify-center text-[#063D35] mx-auto">
              <Layers className="w-6 h-6 text-[#063D35]" />
            </div>
            <h3 className="text-base font-bold text-[#063D35]">No se encontraron juegos</h3>
            <p className="text-xs text-[#75817A] max-w-xs mx-auto">
              No hay actividades que coincidan con la categoría o el término de búsqueda seleccionado.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map((game) => {
              const stats = userProfile.gameStats[game.id];
              return (
                <article
                  key={game.id}
                  className="bg-white/95 backdrop-blur-xs rounded-3xl border border-[#DCE8D8] overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-[#063D35]">
                      <GameCoverArtwork game={game} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        {game.isNew ? (
                          <span className="px-2 py-0.5 rounded-md bg-white/90 text-[#063D35] text-[10px] font-extrabold uppercase tracking-wide">
                            Nuevo IB
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="px-2.5 py-1 rounded-lg bg-[#8FE16B] text-[#063D35] text-[11px] font-bold shadow-xs tabular-nums">
                          +{game.pointsReward} pts
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                        <h3 className="text-lg font-extrabold tracking-tight leading-tight">
                          {game.title}
                        </h3>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-semibold text-[#75817A]">
                        <span className="text-[#063D35]">{game.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {selectedDifficulty === 'Todos'
                            ? 'Fácil · Intermedio · Avanzado'
                            : `Inicio: ${selectedDifficulty}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">~{game.estimatedMinutes} min</span>
                      </div>

                      <p className="text-xs sm:text-[13px] text-[#192522]/85 line-clamp-2 leading-relaxed">
                        {game.description}
                      </p>

                      <div className="text-[11px] text-[#75817A] truncate pt-0.5">
                        {game.skillsTrained.slice(0, 3).join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 space-y-3">
                    {stats && stats.played > 0 && (
                      <div className="pt-2.5 text-[11px] text-[#75817A] flex items-center justify-between border-t border-[#EEF6EA]">
                        <span>
                          Partidas: <strong className="text-[#063D35] tabular-nums">{stats.played}</strong>
                        </span>
                        <span>
                          Récord: <strong className="text-emerald-700 tabular-nums">{stats.bestScore} pts</strong>
                        </span>
                      </div>
                    )}

                    <button
                      onClick={() => onLaunchGame(game)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#063D35] group-hover:bg-[#0A4D43] text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all active:scale-98"
                    >
                      <Play className="w-3.5 h-3.5 text-[#8FE16B] fill-[#8FE16B]" />
                      <span>
                        {activeSubjectGuide ? `Jugar · ${activeSubjectGuide.shortName}` : 'Jugar ahora'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
