import React, { useState, useEffect, useCallback } from 'react';
import {
  Scale,
  FileText,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  BookMarked,
  Clock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { IBCaseQuestion, IBCaseStudy, IB_CASE_STUDIES, getCasesBySubject } from '../../data/ibCasesAndTimelineData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';
import { shuffleMcqOptions } from '../../utils/mcqShuffle';

interface CasosDebateIBProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string, meta?: GameCompletionMeta) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

interface FlattenedCaseTask {
  caseStudy: IBCaseStudy;
  task: IBCaseQuestion;
  tier: Difficulty;
  caseNumber: number;
  totalCases: number;
}

const getDifficultyMeta = (diff: Difficulty) => {
  if (diff === 'Fácil') {
    return {
      timePerTask: null as number | null,
      pointsPerTask: 30,
      hintPenalty: 0,
      summary: '2 casos inéditos · sin reloj · pistas libres',
    };
  }
  if (diff === 'Intermedio') {
    return {
      timePerTask: 55,
      pointsPerTask: 35,
      hintPenalty: 5,
      summary: '3 casos inéditos · 55s por análisis · pistas −5 pts',
    };
  }
  return {
    timePerTask: 35,
    pointsPerTask: 45,
    hintPenalty: 10,
    summary: '3 casos inéditos · 35s rigor Prueba 1/2 · síntesis NS/NM',
  };
};

export const CasosDebateIB: React.FC<CasosDebateIBProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const meta = getDifficultyMeta(difficulty);

  const [tasks, setTasks] = useState<FlattenedCaseTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionUsedHints, setSessionUsedHints] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(meta.timePerTask);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const buildSessionTasks = useCallback(async () => {
    setLoading(true);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowHint(false);
    setSessionUsedHints(false);
    setTimeLeft(getDifficultyMeta(difficulty).timePerTask);
    setScore(0);
    setCorrectCount(0);
    setIsFinished(false);

    const desiredCases = difficulty === 'Fácil' ? 2 : 3;
    const tasksPerCase = difficulty === 'Fácil' ? 2 : 3;
    const matchingCases = getCasesBySubject(subjectId);
    const combinedFallback =
      subjectId === 'todas'
        ? IB_CASE_STUDIES
        : [...matchingCases, ...IB_CASE_STUDIES.filter((c) => c.subjectId !== subjectId)];

    const { items } = await loadNonRepeatingGameItems<any>({
      gameId: 'casos-ib',
      subjectId,
      difficulty,
      count: desiredCases,
      localFallbackPool: combinedFallback,
    });

    const selectedCases: any[] = [...items];
    const usedIds = new Set(selectedCases.map((c) => c.itemKey || c.id || c.title));
    for (const candidate of combinedFallback) {
      if (selectedCases.length >= desiredCases) break;
      const cid = candidate.id;
      if (!usedIds.has(cid)) {
        selectedCases.push(candidate);
        usedIds.add(cid);
      }
    }

    const totalCases = selectedCases.length;
    const list: FlattenedCaseTask[] = [];
    selectedCases.forEach((c: any, cIdx: number) => {
      const caseNumber = cIdx + 1;
      if (Array.isArray(c.tasks)) {
        const normalizedStudy: IBCaseStudy = {
          id: c.itemKey || c.id,
          subjectId: c.subjectId || 'historia-ns',
          subjectLabel: c.subjectLabel || 'Estudio de Caso IB',
          paperLabel: c.paperLabel || 'Prueba 1 / 2 IB',
          title: c.title,
          stimulusExcerpt: c.stimulusExcerpt,
          sourceAttribution: c.sourceAttribution || 'Fuente IB',
          tasksByDifficulty: {
            Fácil: c.tasks,
            Intermedio: c.tasks,
            Avanzado: c.tasks,
          },
        };
        c.tasks.slice(0, tasksPerCase).forEach((t: IBCaseQuestion) => {
          list.push({ caseStudy: normalizedStudy, task: t, tier: difficulty, caseNumber, totalCases });
        });
      } else if (c.tasksByDifficulty) {
        const caseTasks: FlattenedCaseTask[] = [];
        const diffTasks = c.tasksByDifficulty[difficulty] || [];
        diffTasks.forEach((t: IBCaseQuestion) => {
          if (caseTasks.length < tasksPerCase) {
            caseTasks.push({ caseStudy: c, task: t, tier: difficulty, caseNumber, totalCases });
          }
        });
        const otherTiers: Difficulty[] = (['Fácil', 'Intermedio', 'Avanzado'] as Difficulty[]).filter(
          (d) => d !== difficulty
        );
        otherTiers.forEach((tier) => {
          if (caseTasks.length < tasksPerCase) {
            (c.tasksByDifficulty[tier] || []).forEach((t: IBCaseQuestion) => {
              if (caseTasks.length < tasksPerCase) {
                caseTasks.push({ caseStudy: c, task: t, tier, caseNumber, totalCases });
              }
            });
          }
        });
        list.push(...caseTasks);
      }
    });

    const shuffledList = list.map((entry) => {
      const shuffled = shuffleMcqOptions(entry.task.options || [], Number(entry.task.correctIndex) || 0);
      return {
        ...entry,
        task: {
          ...entry.task,
          options: shuffled.options,
          correctIndex: shuffled.correctIndex,
        },
      };
    });

    setTasks(shuffledList);
    setLoading(false);
  }, [subjectId, difficulty]);

  useEffect(() => {
    buildSessionTasks();
  }, [buildSessionTasks]);

  useEffect(() => {
    if (loading || isFinished || isAnswered || meta.timePerTask === null || tasks.length === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(timer);
          setIsAnswered(true);
          playAudioEffect('wrong', soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, isFinished, isAnswered, meta.timePerTask, tasks.length, currentIndex, soundEnabled]);

  if (loading) {
    return (
      <div className="p-5 md:p-8 space-y-5">
        <InGameDifficultyBanner
          subjectId={subjectId}
          onSubjectChange={onSubjectChange}
          difficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
          difficultySummary={meta.summary}
        />
        <GameLoadingState />
      </div>
    );
  }

  if (tasks.length === 0) return null;

  const currentItem = tasks[currentIndex];
  const { caseStudy, task, tier } = currentItem;
  const totalTasks = tasks.length;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === task.correctIndex) {
      const earned = Math.max(15, meta.pointsPerTask - (showHint ? meta.hintPenalty : 0));
      setScore((s) => s + earned);
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalTasks) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
      setTimeLeft(meta.timePerTask);
      playAudioEffect('click', soundEnabled);
    } else {
      setIsFinished(true);
      playAudioEffect('victory', soundEnabled);
      try {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#8FE16B', '#063D35', '#A6E879'],
        });
      } catch {
        // Fallback
      }
      const maxScore = totalTasks * meta.pointsPerTask;
      onComplete(
        score,
        maxScore,
        correctCount,
        totalTasks,
        `Casos y Debate IB (${difficulty}): ${correctCount}/${totalTasks} argumentos defendidos`,
        { usedHints: sessionUsedHints }
      );
    }
  };

  if (isFinished) {
    const accuracy = Math.round((correctCount / totalTasks) * 100);
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Award className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Debate y Análisis Concluidos!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Evaluaste fuentes, evidencias y criterios de rúbrica IB en nivel <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{score} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Aciertos</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">{correctCount}/{totalTasks}</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={buildSessionTasks}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Analizar Nuevos Casos</span>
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
        difficultySummary={meta.summary}
      />

      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[#75817A]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[#063D35] text-[#8FE16B] font-bold">
            {caseStudy.subjectLabel}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#EEF6EA] text-[#063D35] font-semibold">
            {caseStudy.paperLabel}
          </span>
          <span className="tabular-nums font-semibold text-[#063D35]">
            Caso {currentItem.caseNumber} de {currentItem.totalCases}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Pregunta {currentIndex + 1} de {totalTasks} (Nivel {tier})
          </span>
        </div>

        <div className="flex items-center gap-3">
          {timeLeft !== null && (
            <div
              className={`flex items-center gap-1.5 tabular-nums font-bold px-2.5 py-1 rounded-md ${
                timeLeft <= 10 ? 'bg-rose-50 text-rose-700' : 'bg-[#EEF6EA] text-[#063D35]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{timeLeft}s</span>
            </div>
          )}
          <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/25 px-3 py-1 rounded-md">
            {score} pts
          </div>
        </div>
      </div>

      {/* Stimulus Source Panel */}
      <div className="p-5 rounded-2xl bg-[#EEF6EA]/75 border border-[#DCE8D8] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#063D35] font-extrabold text-sm">
            <FileText className="w-4 h-4 shrink-0" />
            <span>{caseStudy.title}</span>
          </div>
          {caseStudy.subjectId === 'ingles-b-ns' && (
            <span className="text-[11px] font-bold text-[#063D35]">English Stimulus · Guía ES</span>
          )}
        </div>
        <blockquote className="text-xs sm:text-sm text-[#192522] leading-relaxed bg-white/90 rounded-xl p-4 border border-[#DCE8D8]">
          <MathRichText text={caseStudy.stimulusExcerpt} />
        </blockquote>
        <p className="text-[11px] text-[#75817A] font-medium">{caseStudy.sourceAttribution}</p>
      </div>

      {/* Argumentation Question */}
      <div className="p-5 md:p-6 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-4">
        <div className="flex items-start gap-2.5">
          <Scale className="w-5 h-5 text-[#063D35] shrink-0 mt-0.5" />
          <div className="text-base md:text-lg font-bold text-[#192522] leading-snug">
            <MathRichText text={task.prompt} />
          </div>
        </div>

        {!isAnswered && (
          <div>
            <button
              type="button"
              onClick={() => {
                if (!showHint) setSessionUsedHints(true);
                setShowHint((h) => !h);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#063D35] hover:underline"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {showHint
                  ? 'Ocultar orientación de rúbrica'
                  : `Ver orientación IB ${meta.hintPenalty > 0 ? `(−${meta.hintPenalty} pts)` : '(Gratis)'}`}
              </span>
            </button>
            {showHint && (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 animate-fadeIn">
                <strong>Guía de Evaluación:</strong> <MathRichText text={task.hint} inlineOnly />
              </div>
            )}
          </div>
        )}

        <div className="space-y-2.5">
          {task.options.map((opt, idx) => {
            let style = 'border-[#E2EBE0] bg-[#FDFEFD] text-[#192522] hover:border-[#8FE16B] hover:bg-[#EEF6EA]/60';
            if (isAnswered) {
              if (idx === task.correctIndex) {
                style = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-2 ring-emerald-400';
              } else if (idx === selectedOption) {
                style = 'border-rose-400 bg-rose-50 text-rose-950';
              } else {
                style = 'border-gray-200 bg-gray-50 text-gray-400 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full p-4 rounded-xl border text-left text-sm transition-all flex items-start justify-between gap-3 ${style}`}
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#063D35]/5 text-[#063D35] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-relaxed">
                    <MathRichText text={opt} inlineOnly />
                  </span>
                </div>
                {isAnswered && idx === task.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isAnswered && idx === selectedOption && idx !== task.correctIndex && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-1.5 animate-fadeIn">
            <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
              <BookMarked className="w-4 h-4" />
              <span>Nota de Rúbrica Oficial IB</span>
            </div>
            <div className="text-xs md:text-sm text-[#192522] leading-relaxed">
              <MathRichText text={task.rubricNote} />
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
            <span>{currentIndex + 1 < totalTasks ? 'Siguiente Argumento' : 'Finalizar Debate'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
