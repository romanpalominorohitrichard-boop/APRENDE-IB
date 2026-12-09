import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Award, Lightbulb, Clock, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { QUIZ_QUESTIONS } from '../../data/quizData';
import { IB_EXAM_QUESTIONS } from '../../data/ibQuizAndDuelData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';
import { shuffleMcqOptions } from '../../utils/mcqShuffle';

interface QuizMasterProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string, meta?: GameCompletionMeta) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

interface UnifiedQuizItem {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
}

export const QuizMaster: React.FC<QuizMasterProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [questions, setQuestions] = useState<UnifiedQuizItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionUsedHints, setSessionUsedHints] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const countForDiff = difficulty === 'Fácil' ? 6 : difficulty === 'Intermedio' ? 8 : 9;
  const ptsPerQuestion = difficulty === 'Fácil' ? 20 : difficulty === 'Intermedio' ? 25 : 30;

  const initQuiz = useCallback(async () => {
    setLoading(true);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setIsFinished(false);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowHint(false);
    setSessionUsedHints(false);
    setSeconds(0);

    const ibMapped: UnifiedQuizItem[] = IB_EXAM_QUESTIONS.filter((q) =>
      subjectId === 'todas' ? true : q.subjectId === subjectId
    )
      .sort((a, b) => (a.difficulty === difficulty ? 0 : 1) - (b.difficulty === difficulty ? 0 : 1))
      .map((q) => ({
        id: q.id,
        category: q.subjectLabel,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        hint: q.hints[0],
      }));

    const coarMapped: UnifiedQuizItem[] = QUIZ_QUESTIONS.map((q) => ({
      id: q.id,
      category: q.category,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));

    const localPool =
      subjectId === 'todas' ? [...ibMapped, ...coarMapped] : [...ibMapped, ...coarMapped];

    const { items } = await loadNonRepeatingGameItems<any>({
      gameId: 'quiz-master',
      subjectId,
      difficulty,
      count: countForDiff,
      localFallbackPool: localPool,
    });

    const normalized: UnifiedQuizItem[] = items.map((item: any) => {
      const shuffled = shuffleMcqOptions(item.options || [], Number(item.correctIndex) || 0);
      return {
        id: item.itemKey || item.id,
        category: item.subjectLabel || item.category || 'Programa IB',
        question: item.question,
        options: shuffled.options,
        correctIndex: shuffled.correctIndex,
        explanation: item.explanation || '',
        hint: item.hint || (Array.isArray(item.hints) ? item.hints[0] : undefined),
      };
    });

    setQuestions(normalized);
    setLoading(false);
  }, [subjectId, difficulty, countForDiff]);

  useEffect(() => {
    initQuiz();
  }, [initQuiz]);

  useEffect(() => {
    if (loading || isFinished) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [loading, isFinished]);

  const difficultySummary =
    difficulty === 'Fácil'
      ? '6 preguntas · pistas gratuitas · ×1.0'
      : difficulty === 'Intermedio'
      ? '8 preguntas · pistas −5 pts · ×1.15'
      : '9 preguntas · prioridad ítems Avanzados · sin pistas · ×1.3';

  if (loading) {
    return (
      <div className="p-5 md:p-8 space-y-5">
        <InGameDifficultyBanner
          subjectId={subjectId}
          onSubjectChange={onSubjectChange}
          difficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
          difficultySummary={difficultySummary}
        />
        <GameLoadingState />
      </div>
    );
  }

  if (questions.length === 0) return null;

  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;
  const progressPercent = ((currentIndex + 1) / totalQuestions) * 100;

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    if (index === currentQ.correctIndex) {
      const penalty = difficulty === 'Intermedio' && showHint ? 5 : 0;
      setScore((s) => s + Math.max(10, ptsPerQuestion - penalty));
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
      playAudioEffect('click', soundEnabled);
    } else {
      setIsFinished(true);
      playAudioEffect('victory', soundEnabled);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#8FE16B', '#063D35', '#A6E879', '#FFFFFF'],
        });
      } catch {
        // Fallback
      }
      const maxScore = totalQuestions * ptsPerQuestion;
      onComplete(
        score,
        maxScore,
        correctCount,
        totalQuestions,
        `Quiz IB (${difficulty}) en ${seconds}s: ${correctCount}/${totalQuestions} aciertos`,
        { usedHints: sessionUsedHints }
      );
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isFinished) {
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Award className="w-9 h-9 text-[#063D35]" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Partida Concluida!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Has completado el entrenamiento conceptual IB y cultura regional en nivel <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-xl mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{score} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Aciertos</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">
              {correctCount}/{totalQuestions}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{percentage}%</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Tiempo</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{formatTime(seconds)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={initQuiz}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Jugar otra ronda</span>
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

  return (
    <div className="p-5 md:p-8 space-y-5">
      <InGameDifficultyBanner
        subjectId={subjectId}
        onSubjectChange={onSubjectChange}
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        difficultySummary={difficultySummary}
      />

      <div className="flex items-center justify-between gap-4 text-xs font-medium text-[#75817A]">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[#EEF6EA] text-[#063D35] font-semibold">
            {currentQ.category}
          </span>
          <span>·</span>
          <span>
            Pregunta {currentIndex + 1} de {totalQuestions}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 tabular-nums text-[#063D35] font-semibold">
            <Clock className="w-4 h-4 text-[#75817A]" />
            <span>{formatTime(seconds)}</span>
          </div>
          <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/20 px-2.5 py-1 rounded-md">
            {score} pts
          </div>
        </div>
      </div>

      <div className="w-full h-2 bg-[#EEF6EA] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#063D35] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="p-6 md:p-7 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
        <div className="text-lg md:text-xl font-bold text-[#192522] leading-snug">
          <MathRichText text={currentQ.question} />
        </div>

        {!isAnswered && currentQ.hint && difficulty !== 'Avanzado' && (
          <div>
            <button
              type="button"
              onClick={() => {
                if (!showHint) setSessionUsedHints(true);
                setShowHint((h) => !h);
              }}
              className="flex items-center gap-1.5 text-xs text-[#063D35] font-semibold hover:underline"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {showHint
                  ? 'Ocultar pista'
                  : `Ver pista guía ${difficulty === 'Intermedio' ? '(−5 pts)' : '(Gratis)'}`}
              </span>
            </button>
            {showHint && (
              <div className="mt-2 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 animate-fadeIn">
                <strong>Pista:</strong> <MathRichText text={currentQ.hint} inlineOnly />
              </div>
            )}
          </div>
        )}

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
                disabled={isAnswered}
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

        {isAnswered && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-2 animate-fadeIn">
            <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-[#063D35]" />
              <span>Explicación Pedagógica</span>
            </div>
            <div className="text-xs md:text-sm text-[#192522] leading-relaxed">
              <MathRichText text={currentQ.explanation} />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-1">
        <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522] transition-colors">
          Salir al Catálogo
        </button>

        {isAnswered && (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm transition-all"
          >
            <span>{currentIndex + 1 < totalQuestions ? 'Siguiente Pregunta' : 'Ver Resultados'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
