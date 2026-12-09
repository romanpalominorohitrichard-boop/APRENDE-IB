import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Calculator, ArrowRight, RotateCcw, CheckCircle2, XCircle, Lightbulb, HelpCircle, PenTool, Eraser, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { MATH_PROBLEMS, MathProblem } from '../../data/mathData';
import { IB_EXAM_QUESTIONS } from '../../data/ibQuizAndDuelData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';
import { shuffleMcqOptions } from '../../utils/mcqShuffle';
import { MATH_COMPATIBLE_SUBJECTS, isGameAvailableForSubject } from '../../data/constants';

interface MathChallengeProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string, meta?: GameCompletionMeta) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

export const MathChallenge: React.FC<MathChallengeProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [problems, setProblems] = useState<MathProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionUsedHints, setSessionUsedHints] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(difficulty === 'Avanzado' ? 50 : null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const difficultySummary =
    difficulty === 'Fácil'
      ? '5 problemas · pistas sin costo · sin cronómetro · ×1.0'
      : difficulty === 'Intermedio'
      ? '6 problemas · pistas −15 pts · sin cronómetro · ×1.15'
      : '7 problemas · rigor Prueba 1/2 (50s/problema) · ×1.3';

  const initProblems = useCallback(async () => {
    setLoading(true);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setIsFinished(false);
    setSelectedOption(null);
    setIsAnswered(false);
    setShowHint(false);
    setSessionUsedHints(false);
    setTimeLeft(difficulty === 'Avanzado' ? 50 : null);

    const effectiveSubject: IBSubjectId =
      subjectId === 'todas' || isGameAvailableForSubject('math-challenge', subjectId)
        ? subjectId
        : 'mat-aa-nm';

    const ibQuantProblems: MathProblem[] = IB_EXAM_QUESTIONS.filter((q) => {
      if (effectiveSubject !== 'todas') {
        return q.subjectId === effectiveSubject;
      }
      return q.subjectId === 'mat-aa-nm' || q.subjectId === 'mat-ai-nm';
    }).map((q) => ({
      id: q.id,
      topic: q.subjectLabel as MathProblem['topic'],
      difficulty: q.difficulty,
      statement: q.question,
      hint: q.hints[0],
      options: q.options,
      correctIndex: q.correctIndex,
      stepByStepSolution: [q.hints[1], q.explanation],
    }));

    const localPool = [...ibQuantProblems, ...MATH_PROBLEMS];
    const targetCount = difficulty === 'Fácil' ? 5 : difficulty === 'Intermedio' ? 6 : 7;

    const { items } = await loadNonRepeatingGameItems<any>({
      gameId: 'math-challenge',
      subjectId: effectiveSubject,
      difficulty,
      count: targetCount,
      localFallbackPool: localPool,
    });

    const normalized: MathProblem[] = items.map((item: any) => {
      const shuffled = shuffleMcqOptions(item.options || [], Number(item.correctIndex) || 0);
      return {
        id: item.itemKey || item.id,
        topic: item.topicTag || item.subjectLabel || item.topic || 'Matemáticas IB',
        difficulty: item.difficulty || difficulty,
        statement: item.statement || item.question,
        hint: item.hint || (Array.isArray(item.hints) ? item.hints[0] : ''),
        options: shuffled.options,
        correctIndex: shuffled.correctIndex,
        stepByStepSolution: Array.isArray(item.stepByStepSolution)
          ? item.stepByStepSolution
          : Array.isArray(item.stepByStep) && item.stepByStep.length > 0
          ? item.stepByStep
          : [item.explanation || ''],
      };
    });

    setProblems(normalized);
    setLoading(false);
  }, [subjectId, difficulty]);

  useEffect(() => {
    initProblems();
  }, [initProblems]);

  // Optional exam timer in Avanzado mode
  useEffect(() => {
    if (loading || difficulty !== 'Avanzado' || isFinished || isAnswered || problems.length === 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          setIsAnswered(true);
          playAudioEffect('wrong', soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [loading, difficulty, isFinished, isAnswered, problems.length, currentIndex, soundEnabled]);

  const handleClearScratchpad = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#063D35';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const effectiveSubject: IBSubjectId =
    subjectId === 'todas' || isGameAvailableForSubject('math-challenge', subjectId)
      ? subjectId
      : 'mat-aa-nm';

  if (loading) {
    return (
      <div className="p-5 md:p-8 space-y-5">
        <InGameDifficultyBanner
          subjectId={effectiveSubject}
          onSubjectChange={onSubjectChange}
          allowedSubjects={MATH_COMPATIBLE_SUBJECTS}
          difficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
          difficultySummary={difficultySummary}
        />
        <GameLoadingState />
      </div>
    );
  }

  if (problems.length === 0) return null;

  const currentP = problems[currentIndex];
  const totalProblems = problems.length;

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentP.correctIndex) {
      const penalty = difficulty === 'Fácil' ? 0 : showHint ? 15 : 0;
      const basePts = difficulty === 'Avanzado' ? 50 : 40;
      setScore((s) => s + Math.max(15, basePts - penalty));
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalProblems) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
      setTimeLeft(difficulty === 'Avanzado' ? 50 : null);
      handleClearScratchpad();
      playAudioEffect('click', soundEnabled);
    } else {
      setIsFinished(true);
      playAudioEffect('victory', soundEnabled);
      try {
        confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#8FE16B', '#063D35', '#A6E879'],
        });
      } catch {
        // Fallback
      }
      const maxScore = totalProblems * (difficulty === 'Avanzado' ? 50 : 40);
      onComplete(
        score,
        maxScore,
        correctCount,
        totalProblems,
        `Math Challenge IB (${difficulty}): ${correctCount}/${totalProblems} problemas resueltos`,
        { usedHints: sessionUsedHints }
      );
    }
  };

  if (isFinished) {
    const accuracy = Math.round((correctCount / totalProblems) * 100);
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Calculator className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Reto Matemático Completado!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Resolviste problemas de modelación numérica y cálculo IB en nivel <strong>{difficulty}</strong>.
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
              {correctCount}/{totalProblems}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={initProblems}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Resolver de nuevo</span>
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
        subjectId={effectiveSubject}
        onSubjectChange={onSubjectChange}
        allowedSubjects={MATH_COMPATIBLE_SUBJECTS}
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        difficultySummary={difficultySummary}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-[#75817A]">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[#EEF6EA] text-[#063D35] font-semibold">
            {currentP.topic}
          </span>
          <span>·</span>
          <span>Ítem: {currentP.difficulty}</span>
          <span>·</span>
          <span>
            Problema {currentIndex + 1} de {totalProblems}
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
          <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/20 px-3 py-1 rounded-md">
            {score} pts
          </div>
        </div>
      </div>

      <div className="p-6 md:p-7 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
        <div className="text-base md:text-lg font-bold text-[#192522] leading-relaxed">
          <MathRichText text={currentP.statement} />
        </div>

        <div className="flex items-center justify-between border-t border-[#EEF6EA] pt-3 text-xs">
          <button
            onClick={() => {
              if (!showHint) setSessionUsedHints(true);
              setShowHint(!showHint);
            }}
            className="flex items-center gap-1.5 text-[#75817A] hover:text-[#063D35] transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>
              {showHint
                ? 'Ocultar pista'
                : `Ver pista pedagógica ${difficulty === 'Fácil' ? '(Gratis)' : '(−15 pts)'}`}
            </span>
          </button>

          <button
            onClick={() => setShowScratchpad(!showScratchpad)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
              showScratchpad
                ? 'bg-[#063D35] text-white border-[#063D35]'
                : 'bg-[#EEF6EA] text-[#063D35] border-[#DCE8D8] hover:bg-[#DCE8D8]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{showScratchpad ? 'Ocultar Borrador' : 'Borrador de Cálculo'}</span>
          </button>
        </div>

        {showHint && (
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 animate-fadeIn">
            <strong>Pista Pedagógica:</strong> <MathRichText text={currentP.hint} inlineOnly />
          </div>
        )}

        {showScratchpad && (
          <div className="p-3 bg-[#FDFEFD] rounded-2xl border-2 border-dashed border-[#DCE8D8] space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between text-xs text-[#75817A]">
              <span className="font-semibold text-[#063D35]">Área de boceto y operaciones:</span>
              <button onClick={handleClearScratchpad} className="flex items-center gap-1 text-rose-600 hover:text-rose-700">
                <Eraser className="w-3.5 h-3.5" />
                <span>Limpiar borrador</span>
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={600}
              height={160}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full h-36 bg-white rounded-xl border border-gray-200 cursor-crosshair touch-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {currentP.options.map((option, idx) => {
            let btnStyle = 'border-[#E2EBE0] bg-[#FDFEFD] text-[#192522] hover:border-[#8FE16B] hover:bg-[#EEF6EA]/60';
            if (isAnswered) {
              if (idx === currentP.correctIndex) {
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
                  <span>
                    <MathRichText text={option} inlineOnly />
                  </span>
                </div>
                {isAnswered && idx === currentP.correctIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                {isAnswered && idx === selectedOption && idx !== currentP.correctIndex && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-3 animate-fadeIn">
            <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-[#063D35]" />
              <span>Resolución Matemática Paso a Paso</span>
            </div>
            <div className="space-y-1.5 text-xs md:text-sm text-[#192522]">
              {currentP.stepByStepSolution.map((step, sIdx) => (
                <div key={sIdx} className="leading-relaxed">
                  <MathRichText text={step} />
                </div>
              ))}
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
            <span>{currentIndex + 1 < totalProblems ? 'Siguiente Problema' : 'Ver Puntuación'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
