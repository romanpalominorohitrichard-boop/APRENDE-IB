import React, { useState, useEffect, useCallback } from 'react';
import { Brain, ArrowRight, RotateCcw, CheckCircle2, XCircle, Lightbulb, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { MENTE_CHALLENGES, MenteChallenge } from '../../data/menteData';
import { IB_EXAM_QUESTIONS } from '../../data/ibQuizAndDuelData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';
import { shuffleMcqOptions } from '../../utils/mcqShuffle';

interface MenteMaestraProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string, meta?: GameCompletionMeta) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

export const MenteMaestra: React.FC<MenteMaestraProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [challenges, setChallenges] = useState<MenteChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionUsedHints, setSessionUsedHints] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const difficultySummary =
    difficulty === 'Fácil'
      ? 'Progresión inicial · pistas gratis · ×1.0'
      : difficulty === 'Intermedio'
      ? 'Lógica combinada · pistas −10 pts · ×1.15'
      : 'Máximo rigor deductivo · retos avanzados primero · ×1.3';

  const initChallenges = useCallback(async () => {
    setLoading(true);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setIsFinished(false);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowHint(false);
    setSessionUsedHints(false);

    const ibAnalytical: MenteChallenge[] = IB_EXAM_QUESTIONS.filter((q) =>
      subjectId === 'todas' ? q.difficulty === difficulty : q.subjectId === subjectId
    ).map((q, idx) => ({
      id: `mente-ib-${q.id}`,
      level: q.difficulty === 'Fácil' ? 2 : q.difficulty === 'Intermedio' ? 4 : 6 + idx,
      type: 'Matriz Deductiva',
      title: `${q.subjectLabel} · ${q.commandTerm}`,
      problemStatement: q.question,
      visualClue: q.topicTag,
      options: q.options,
      correctIndex: q.correctIndex,
      hint: q.hints[0],
      explanation: q.explanation,
    }));

    const baseSorted =
      difficulty === 'Avanzado'
        ? [...MENTE_CHALLENGES].sort((a, b) => b.level - a.level)
        : [...MENTE_CHALLENGES].sort((a, b) => a.level - b.level);

    const localPool =
      subjectId === 'todas' ? [...ibAnalytical, ...baseSorted] : [...ibAnalytical, ...baseSorted];

    const { items } = await loadNonRepeatingGameItems<any>({
      gameId: 'mente-maestra',
      subjectId,
      difficulty,
      count: 6,
      localFallbackPool: localPool,
    });

    const normalized: MenteChallenge[] = items.map((item: any, idx: number) => {
      const shuffled = shuffleMcqOptions(item.options || [], Number(item.correctIndex) || 0);
      return {
        id: item.itemKey || item.id,
        level: Number(item.level) || idx + 1,
        type: item.type || 'Matriz Deductiva',
        title: item.title || `${item.subjectLabel || 'Razonamiento IB'} · ${item.commandTerm || 'Analizar'}`,
        problemStatement: item.problemStatement || item.question,
        visualClue: item.visualClue || item.topicTag,
        options: shuffled.options,
        correctIndex: shuffled.correctIndex,
        hint: item.hint || (Array.isArray(item.hints) ? item.hints[0] : ''),
        explanation: item.explanation || '',
      };
    });

    setChallenges(normalized);
    setLoading(false);
  }, [subjectId, difficulty]);

  useEffect(() => {
    initChallenges();
  }, [initChallenges]);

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

  if (challenges.length === 0) return null;

  const currentC = challenges[currentIndex];
  const totalChallenges = challenges.length;
  const maxPts = difficulty === 'Avanzado' ? 40 : 30;
  const hintCost = difficulty === 'Fácil' ? 0 : 10;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentC.correctIndex) {
      const pts = showHint ? Math.max(15, maxPts - hintCost) : maxPts;
      setScore((s) => s + pts);
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalChallenges) {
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
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#8FE16B', '#063D35', '#A6E879'],
        });
      } catch {
        // Fallback
      }
      const maxScore = totalChallenges * maxPts;
      onComplete(
        score,
        maxScore,
        correctCount,
        totalChallenges,
        `Mente Maestra (${difficulty}): ${correctCount}/${totalChallenges} desafíos resueltos`,
        { usedHints: sessionUsedHints }
      );
    }
  };

  if (isFinished) {
    const accuracy = Math.round((correctCount / totalChallenges) * 100);
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#063D35] text-[#8FE16B] shadow-md">
            <Brain className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Mente Maestra Superada!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Completaste la batería de pensamiento crítico y deducción en dificultad <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{score} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Aciertos</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">
              {correctCount}/{totalChallenges}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={initChallenges}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reintentar desafíos</span>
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
          <span className="px-2.5 py-1 rounded-md bg-[#063D35] text-[#8FE16B] font-semibold">
            Nivel {currentC.level}: {currentC.type}
          </span>
          <span>·</span>
          <span>
            Desafío {currentIndex + 1} de {totalChallenges}
          </span>
        </div>

        <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/20 px-3 py-1 rounded-md">
          {score} pts
        </div>
      </div>

      <div className="p-6 md:p-7 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
        <div>
          <h3 className="text-lg md:text-xl font-bold text-[#063D35]">{currentC.title}</h3>
          <div className="mt-2 text-sm md:text-base text-[#192522] leading-relaxed">
            <MathRichText text={currentC.problemStatement} />
          </div>
        </div>

        {currentC.visualClue && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] text-center text-sm md:text-base text-[#063D35] font-bold tracking-wide">
            <MathRichText text={currentC.visualClue} inlineOnly />
          </div>
        )}

        {!isAnswered && difficulty !== 'Avanzado' && (
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                if (!showHint) setSessionUsedHints(true);
                setShowHint(!showHint);
              }}
              className="flex items-center gap-1.5 text-xs text-[#75817A] hover:text-[#063D35] transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {showHint
                  ? 'Ocultar pista'
                  : `Ver pista ${hintCost === 0 ? '(Gratis)' : `(−${hintCost} pts)`}`}
              </span>
            </button>
          </div>
        )}

        {showHint && !isAnswered && (
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 animate-fadeIn">
            <strong>Pista:</strong> <MathRichText text={currentC.hint} inlineOnly />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {currentC.options.map((option, idx) => {
            let btnStyle = 'border-[#E2EBE0] bg-[#FDFEFD] text-[#192522] hover:border-[#8FE16B] hover:bg-[#EEF6EA]/60';
            if (isAnswered) {
              if (idx === currentC.correctIndex) {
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
                    {idx + 1}
                  </span>
                  <span>
                    <MathRichText text={option} inlineOnly />
                  </span>
                </div>
                {isAnswered && idx === currentC.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isAnswered && idx === selectedOption && idx !== currentC.correctIndex && (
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
              <span>Deducción Lógica Paso a Paso</span>
            </div>
            <div className="text-xs md:text-sm text-[#192522] leading-relaxed">
              <MathRichText text={currentC.explanation} />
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
            <span>{currentIndex + 1 < totalChallenges ? 'Siguiente Desafío' : 'Ver Puntuación'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
