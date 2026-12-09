import React, { useState, useEffect, useCallback } from 'react';
import {
  Zap,
  Clock,
  Flame,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  Lightbulb,
  Pause,
  Play,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { IBExamQuestion, getQuestionsBySubjectAndDifficulty } from '../../data/ibQuizAndDuelData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';
import { shuffleMcqOptions } from '../../utils/mcqShuffle';

interface DueloIBProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string, meta?: GameCompletionMeta) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

const getDifficultyConfig = (diff: Difficulty) => {
  if (diff === 'Fácil') {
    return { timeLimit: 50, basePoints: 25, hintCost: 0, questionCount: 6, label: '50s/preg · pistas sin penalización · ×1.0' };
  }
  if (diff === 'Intermedio') {
    return { timeLimit: 32, basePoints: 30, hintCost: 5, questionCount: 7, label: '32s/preg · pistas −5 pts · ×1.15' };
  }
  return { timeLimit: 20, basePoints: 35, hintCost: 10, questionCount: 8, label: '20s/preg · rigor examen IB · ×1.3' };
};

export const DueloIB: React.FC<DueloIBProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const config = getDifficultyConfig(difficulty);

  const [questions, setQuestions] = useState<IBExamQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.timeLimit);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [sessionUsedHints, setSessionUsedHints] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const startRound = useCallback(async () => {
    const cfg = getDifficultyConfig(difficulty);
    setLoading(true);
    setCurrentIndex(0);
    setTimeLeft(cfg.timeLimit);
    setIsPaused(false);
    setSelectedOption(null);
    setIsAnswered(false);
    setTimedOut(false);
    setHintsRevealed(0);
    setSessionUsedHints(false);
    setStreak(0);
    setBestStreak(0);
    setScore(0);
    setCorrectCount(0);
    setIsFinished(false);

    const localPool = getQuestionsBySubjectAndDifficulty(subjectId, difficulty);
    const { items } = await loadNonRepeatingGameItems<IBExamQuestion>({
      gameId: 'duelo-ib',
      subjectId,
      difficulty,
      count: cfg.questionCount,
      localFallbackPool: localPool,
    });
    const normalized = items.map((q) => {
      const shuffled = shuffleMcqOptions(q.options || [], Number(q.correctIndex) || 0);
      return {
        ...q,
        options: shuffled.options,
        correctIndex: shuffled.correctIndex,
      };
    });
    setQuestions(normalized);
    setLoading(false);
  }, [subjectId, difficulty]);

  useEffect(() => {
    startRound();
  }, [startRound]);

  // Per-question countdown timer
  useEffect(() => {
    if (loading || isFinished || isAnswered || isPaused || questions.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsAnswered(true);
          setTimedOut(true);
          setStreak(0);
          playAudioEffect('wrong', soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isFinished, isAnswered, isPaused, questions.length, currentIndex, soundEnabled]);

  if (loading) {
    return (
      <div className="p-5 md:p-8 space-y-5">
        <InGameDifficultyBanner
          subjectId={subjectId}
          onSubjectChange={onSubjectChange}
          difficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
          difficultySummary={config.label}
        />
        <GameLoadingState />
      </div>
    );
  }

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;
  const maxPossibleScore = totalQuestions * (config.basePoints + 15);

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    setTimedOut(false);

    if (idx === currentQ.correctIndex) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      const speedBonus = Math.round((timeLeft / config.timeLimit) * 10);
      const streakBonus = nextStreak >= 2 ? Math.min(10, nextStreak * 3) : 0;
      const penalty = hintsRevealed * config.hintCost;
      const earned = Math.max(10, config.basePoints + speedBonus + streakBonus - penalty);
      setScore((s) => s + earned);
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      setStreak(0);
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleRevealHint = () => {
    if (isAnswered || hintsRevealed >= 2) return;
    setHintsRevealed((h) => h + 1);
    setSessionUsedHints(true);
    playAudioEffect('click', soundEnabled);
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setTimedOut(false);
      setHintsRevealed(0);
      setTimeLeft(config.timeLimit);
      setIsPaused(false);
      playAudioEffect('click', soundEnabled);
    } else {
      setIsFinished(true);
      playAudioEffect('victory', soundEnabled);
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#8FE16B', '#063D35', '#A6E879'],
        });
      } catch {
        // Ignore confetti fallback
      }
      onComplete(
        score,
        maxPossibleScore,
        correctCount,
        totalQuestions,
        `Duelo IB (${difficulty}): ${correctCount}/${totalQuestions} aciertos · racha máx. ${bestStreak}`,
        { usedHints: sessionUsedHints }
      );
    }
  };

  if (isFinished) {
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#063D35] text-[#8FE16B] shadow-md">
            <Award className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Duelo IB Completado!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Completaste la simulación cronometrada en dificultad <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-xl mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{score} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Aciertos</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">{correctCount}/{totalQuestions}</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Racha Máx.</span>
            <span className="text-2xl font-bold text-amber-600 tabular-nums">{bestStreak}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={startRound}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nuevo Duelo IB</span>
          </button>
          <button
            onClick={onExit}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] hover:bg-[#0A4D43] text-white font-semibold text-sm shadow-sm transition-all"
          >
            <span>Volver al Catálogo</span>
          </button>
        </div>
      </div>
    );
  }

  const timePercent = Math.round((timeLeft / config.timeLimit) * 100);
  const timerColor = timeLeft <= 7 ? 'bg-rose-500' : timeLeft <= 15 ? 'bg-amber-500' : 'bg-[#8FE16B]';

  return (
    <div className="p-5 md:p-8 space-y-5">
      <InGameDifficultyBanner
        subjectId={subjectId}
        onSubjectChange={onSubjectChange}
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        difficultySummary={config.label}
      />

      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[#75817A]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[#063D35] text-[#8FE16B] font-bold">
            {currentQ.subjectLabel}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#EEF6EA] text-[#063D35] font-semibold">
            {currentQ.commandTerm}
          </span>
          <span>
            Pregunta {currentIndex + 1} de {totalQuestions}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {streak > 0 && (
            <span className="flex items-center gap-1 text-amber-600 font-bold tabular-nums">
              <Flame className="w-3.5 h-3.5 fill-amber-500" />
              <span>Racha ×{streak}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            disabled={isAnswered}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#DCE8D8] bg-white text-[#063D35] hover:bg-[#EEF6EA] disabled:opacity-40"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Reanudar' : 'Pausar'}</span>
          </button>
          <div
            className={`flex items-center gap-1.5 tabular-nums font-extrabold px-2.5 py-1 rounded-lg ${
              timeLeft <= 7 ? 'bg-rose-50 text-rose-700' : 'bg-[#EEF6EA] text-[#063D35]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{timeLeft}s</span>
          </div>
          <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/25 px-2.5 py-1 rounded-lg">
            {score} pts
          </div>
        </div>
      </div>

      {/* Countdown progress */}
      <div className="w-full h-2 bg-[#EEF6EA] rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${timerColor}`}
          style={{ width: `${timePercent}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="p-6 md:p-7 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5 relative">
        {isPaused && !isAnswered && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] text-center space-y-2">
            <p className="text-sm font-bold text-[#063D35]">Cronómetro en pausa</p>
            <button
              onClick={() => setIsPaused(false)}
              className="px-4 py-1.5 rounded-lg bg-[#063D35] text-white text-xs font-bold"
            >
              Continuar Duelo
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#75817A]">
            <span>{currentQ.topicTag}</span>
            {currentQ.subjectId === 'ingles-b-ns' && (
              <span className="text-[#063D35] font-bold">
                Estímulo en inglés · Guía en español
              </span>
            )}
          </div>
          <div className="text-base md:text-xl font-bold text-[#192522] leading-snug">
            <MathRichText text={currentQ.question} />
          </div>
        </div>

        {/* Progressive Hints */}
        {!isAnswered && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleRevealHint}
                disabled={hintsRevealed >= 2}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#063D35] hover:underline disabled:opacity-40"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>
                  {hintsRevealed === 0
                    ? `Pedir Pista 1 ${config.hintCost > 0 ? `(−${config.hintCost} pts)` : '(Gratis)'}`
                    : hintsRevealed === 1
                    ? `Pedir Pista 2 ${config.hintCost > 0 ? `(−${config.hintCost} pts)` : '(Gratis)'}`
                    : 'Pistas agotadas (2/2)'}
                </span>
              </button>
              <span className="text-[11px] text-[#75817A]">Nivel del ítem: {currentQ.difficulty}</span>
            </div>

            {hintsRevealed >= 1 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 animate-fadeIn">
                <strong>Pista 1:</strong> <MathRichText text={currentQ.hints[0]} inlineOnly />
              </div>
            )}
            {hintsRevealed >= 2 && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 animate-fadeIn">
                <strong>Pista 2:</strong> <MathRichText text={currentQ.hints[1]} inlineOnly />
              </div>
            )}
          </div>
        )}

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {currentQ.options.map((option, idx) => {
            let btnStyle = 'border-[#E2EBE0] bg-[#FDFEFD] text-[#192522] hover:border-[#8FE16B] hover:bg-[#EEF6EA]/60';
            if (isAnswered) {
              if (idx === currentQ.correctIndex) {
                btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-2 ring-emerald-400';
              } else if (idx === selectedOption) {
                btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
              } else {
                btnStyle = 'border-gray-200 bg-gray-50 text-gray-400 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered || isPaused}
                onClick={() => handleSelectOption(idx)}
                className={`p-4 rounded-xl border text-left text-sm md:text-base transition-all flex items-start justify-between gap-3 ${btnStyle}`}
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#063D35]/5 text-[#063D35] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-relaxed">
                    <MathRichText text={option} inlineOnly />
                  </span>
                </div>
                {isAnswered && idx === currentQ.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback */}
        {isAnswered && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4" />
                <span>{timedOut ? 'Tiempo Agotado · Explicación IB' : 'Criterio Oficial IB'}</span>
              </div>
              <Zap className="w-4 h-4 text-[#063D35]" />
            </div>
            <div className="text-xs md:text-sm text-[#192522] leading-relaxed">
              <MathRichText text={currentQ.explanation} />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1">
        <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522] transition-colors">
          Salir al Catálogo
        </button>

        {isAnswered && (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm transition-all"
          >
            <span>{currentIndex + 1 < totalQuestions ? 'Siguiente Ítem' : 'Ver Balance IB'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
