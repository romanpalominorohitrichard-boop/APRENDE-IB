import React, { useState } from 'react';
import { X, Volume2, VolumeX, Maximize2, Minimize2, Gamepad2 } from 'lucide-react';
import { GameId, GameDefinition, Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { QuizMaster } from './QuizMaster';
import { MenteMaestra } from './MenteMaestra';
import { MemoriaActiva } from './MemoriaActiva';
import { PalabrasAccion } from './PalabrasAccion';
import { MathChallenge } from './MathChallenge';
import { ConectaAprende } from './ConectaAprende';
import { DueloIB } from './DueloIB';
import { CasosDebateIB } from './CasosDebateIB';
import { LabIB } from './LabIB';
import { LineaTiempoIB } from './LineaTiempoIB';
import { SopaLetrasIngles } from './SopaLetrasIngles';

interface GameModalProps {
  game: GameDefinition;
  initialSubjectId: IBSubjectId;
  initialDifficulty: Difficulty | 'Todos';
  onClose: () => void;
  onComplete: (
    gameId: GameId,
    score: number,
    maxScore: number,
    correctCount: number,
    totalCount: number,
    difficulty?: Difficulty,
    summary?: string,
    subjectId?: IBSubjectId,
    meta?: GameCompletionMeta
  ) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const GameModal: React.FC<GameModalProps> = ({
  game,
  initialSubjectId,
  initialDifficulty,
  onClose,
  onComplete,
  soundEnabled,
  onToggleSound,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [inGameSubjectId, setInGameSubjectId] = useState<IBSubjectId>(initialSubjectId);
  const [inGameDifficulty, setInGameDifficulty] = useState<Difficulty>(
    initialDifficulty === 'Todos' ? game.difficulty : initialDifficulty
  );

  const handleComplete = (
    score: number,
    maxScore: number,
    correctCount: number,
    totalCount: number,
    summary?: string,
    meta?: GameCompletionMeta
  ) => {
    onComplete(
      game.id,
      score,
      maxScore,
      correctCount,
      totalCount,
      inGameDifficulty,
      summary,
      inGameSubjectId,
      meta
    );
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  const sharedProps = {
    subjectId: inGameSubjectId,
    difficulty: inGameDifficulty,
    onSubjectChange: setInGameSubjectId,
    onDifficultyChange: setInGameDifficulty,
    onComplete: handleComplete,
    onExit: onClose,
    soundEnabled,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-fadeIn">
      <div className="w-full max-w-4xl bg-[#FDFEFD] rounded-3xl shadow-2xl border border-[#DCE8D8] overflow-hidden my-auto flex flex-col max-h-[96vh]">
        {/* Game Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#EEF6EA]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#EEF6EA] text-[#063D35] flex items-center justify-center shrink-0">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#063D35] flex items-center gap-2 truncate">
                <span className="truncate">{game.title}</span>
                <span className="text-xs font-normal text-[#75817A] hidden sm:inline shrink-0">
                  · {game.category}
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={onToggleSound}
              className="p-2 rounded-xl text-[#75817A] hover:text-[#063D35] hover:bg-[#EEF6EA] transition-colors"
              title={soundEnabled ? 'Silenciar sonidos' : 'Activar efectos de sonido'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl text-[#75817A] hover:text-[#063D35] hover:bg-[#EEF6EA] transition-colors hidden sm:block"
              title="Pantalla completa"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#75817A] hover:text-rose-600 hover:bg-rose-50 transition-colors ml-1"
              title="Salir del juego"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Game Content Frame */}
        <div className="flex-1 overflow-y-auto">
          {game.id === 'duelo-ib' && <DueloIB {...sharedProps} />}
          {game.id === 'casos-ib' && <CasosDebateIB {...sharedProps} />}
          {game.id === 'lab-ib' && <LabIB {...sharedProps} />}
          {game.id === 'linea-tiempo-ib' && <LineaTiempoIB {...sharedProps} />}
          {game.id === 'quiz-master' && <QuizMaster {...sharedProps} />}
          {game.id === 'mente-maestra' && <MenteMaestra {...sharedProps} />}
          {game.id === 'memoria-activa' && <MemoriaActiva {...sharedProps} />}
          {game.id === 'palabras-accion' && <PalabrasAccion {...sharedProps} />}
          {game.id === 'math-challenge' && <MathChallenge {...sharedProps} />}
          {game.id === 'conecta-aprende' && <ConectaAprende {...sharedProps} />}
          {game.id === 'sopa-ingles-ib' && <SopaLetrasIngles {...sharedProps} />}
        </div>
      </div>
    </div>
  );
};
