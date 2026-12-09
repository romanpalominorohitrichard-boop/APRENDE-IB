import React, { useState, useEffect, useCallback } from 'react';
import {
  GitCommitHorizontal,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  Lightbulb,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId } from '../../types';
import {
  IBTimelineChallenge,
  IBTimelineStage,
  IBCauseEffectPair,
  IB_TIMELINES,
  getTimelinesBySubject,
} from '../../data/ibCasesAndTimelineData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';

interface LineaTiempoIBProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

function shuffleStagesEnsuringUnsorted(list: IBTimelineStage[]): IBTimelineStage[] {
  if (list.length <= 1) return list;
  const copy = [...list].sort(() => 0.5 - Math.random());
  const alreadySorted = copy.every((item, idx) =>
    idx === 0 ? true : copy[idx - 1].orderIndex <= item.orderIndex
  );
  if (alreadySorted) {
    const tmp = copy[0];
    copy[0] = copy[copy.length - 1];
    copy[copy.length - 1] = tmp;
  }
  return copy;
}

export const LineaTiempoIB: React.FC<LineaTiempoIBProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [challenges, setChallenges] = useState<IBTimelineChallenge[]>(() => [getTimelinesBySubject(subjectId)[0]]);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<'sequence' | 'cause-effect' | 'finished'>('sequence');

  // Accumulated totals across all challenges in this session
  const [accSeqCorrect, setAccSeqCorrect] = useState(0);
  const [accSeqTotal, setAccSeqTotal] = useState(0);
  const [accPairsCorrect, setAccPairsCorrect] = useState(0);
  const [accPairsTotal, setAccPairsTotal] = useState(0);

  // Phase 1: Sequence state for active challenge
  const [orderedStages, setOrderedStages] = useState<IBTimelineStage[]>([]);
  const [sequenceChecked, setSequenceChecked] = useState(false);
  const [sequenceCorrectCount, setSequenceCorrectCount] = useState(0);

  // Phase 2: Cause-Effect state for active challenge
  const [activePairs, setActivePairs] = useState<IBCauseEffectPair[]>([]);
  const [shuffledEffects, setShuffledEffects] = useState<IBCauseEffectPair[]>([]);
  const [selectedCauseId, setSelectedCauseId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [pairsChecked, setPairsChecked] = useState(false);
  const [pairsCorrectCount, setPairsCorrectCount] = useState(0);

  const difficultySummary =
    difficulty === 'Fácil'
      ? '2 desafíos · 3 hitos con pistas · 2 causa-efecto · ×1.0'
      : difficulty === 'Intermedio'
      ? '3 desafíos · 4 hitos sin pistas · 3 causa-efecto · ×1.15'
      : '3 desafíos · 5 hitos completos · 3 causa-efecto · ×1.3';

  const prepareChallenge = useCallback(
    (chosen: IBTimelineChallenge) => {
      const stageCount = difficulty === 'Fácil' ? 3 : difficulty === 'Intermedio' ? 4 : 5;
      const pairCount = difficulty === 'Fácil' ? 2 : 3;

      const subsetStages = (chosen.stages || []).slice(0, stageCount);
      const subsetPairs = (chosen.causeEffects || []).slice(0, pairCount);

      setPhase('sequence');
      setSequenceChecked(false);
      setSequenceCorrectCount(0);
      setSelectedCauseId(null);
      setMatches({});
      setPairsChecked(false);
      setPairsCorrectCount(0);
      setOrderedStages(shuffleStagesEnsuringUnsorted(subsetStages));
      setActivePairs(subsetPairs);
      setShuffledEffects([...subsetPairs].sort(() => 0.5 - Math.random()));
    },
    [difficulty]
  );

  const initChallenge = useCallback(async () => {
    setLoading(true);
    setChallengeIndex(0);
    setAccSeqCorrect(0);
    setAccSeqTotal(0);
    setAccPairsCorrect(0);
    setAccPairsTotal(0);

    const desiredChallenges = difficulty === 'Fácil' ? 2 : 3;
    const subjectPool = getTimelinesBySubject(subjectId);
    const combinedFallback =
      subjectId === 'todas'
        ? IB_TIMELINES
        : [...subjectPool, ...IB_TIMELINES.filter((t) => t.subjectId !== subjectId)];

    const { items } = await loadNonRepeatingGameItems<IBTimelineChallenge>({
      gameId: 'linea-tiempo-ib',
      subjectId,
      difficulty,
      count: desiredChallenges,
      localFallbackPool: combinedFallback,
    });

    const finalList: IBTimelineChallenge[] = [...items];
    const usedIds = new Set(finalList.map((c) => (c as any).itemKey || c.id));
    for (const candidate of combinedFallback) {
      if (finalList.length >= desiredChallenges) break;
      if (!usedIds.has(candidate.id)) {
        finalList.push(candidate);
        usedIds.add(candidate.id);
      }
    }

    const safeChallenges = finalList.length > 0 ? finalList : [subjectPool[0] || IB_TIMELINES[0]];
    setChallenges(safeChallenges);
    prepareChallenge(safeChallenges[0]);
    setLoading(false);
  }, [subjectId, difficulty, prepareChallenge]);

  useEffect(() => {
    initChallenge();
  }, [initChallenge]);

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

  const moveStage = (index: number, delta: -1 | 1) => {
    if (sequenceChecked) return;
    const target = index + delta;
    if (target < 0 || target >= orderedStages.length) return;
    const next = [...orderedStages];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    setOrderedStages(next);
    playAudioEffect('click', soundEnabled);
  };

  const handleCheckSequence = () => {
    setSequenceChecked(true);
    const expectedOrder = [...orderedStages].sort((a, b) => a.orderIndex - b.orderIndex);
    let correctPositions = 0;
    orderedStages.forEach((st, idx) => {
      if (st.id === expectedOrder[idx].id) {
        correctPositions += 1;
      }
    });
    setSequenceCorrectCount(correctPositions);
    if (correctPositions === orderedStages.length) {
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleSelectCause = (causeId: string) => {
    if (pairsChecked) return;
    setSelectedCauseId((prev) => (prev === causeId ? null : causeId));
    playAudioEffect('click', soundEnabled);
  };

  const handleSelectEffect = (effectId: string) => {
    if (pairsChecked || !selectedCauseId) return;
    setMatches((prev) => {
      const cleaned: Record<string, string> = {};
      Object.entries(prev).forEach(([cId, eId]) => {
        if (eId !== effectId && cId !== selectedCauseId) {
          cleaned[cId] = eId;
        }
      });
      cleaned[selectedCauseId] = effectId;
      return cleaned;
    });
    setSelectedCauseId(null);
    playAudioEffect('click', soundEnabled);
  };

  const handleVerifyPairs = () => {
    setPairsChecked(true);
    let correct = 0;
    activePairs.forEach((p) => {
      if (matches[p.id] === p.id) {
        correct += 1;
      }
    });
    setPairsCorrectCount(correct);
    if (correct === activePairs.length) {
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const challenge = challenges[challengeIndex] || challenges[0];

  const handleFinish = () => {
    const nextSeqCorrect = accSeqCorrect + sequenceCorrectCount;
    const nextSeqTotal = accSeqTotal + orderedStages.length;
    const nextPairsCorrect = accPairsCorrect + pairsCorrectCount;
    const nextPairsTotal = accPairsTotal + activePairs.length;

    setAccSeqCorrect(nextSeqCorrect);
    setAccSeqTotal(nextSeqTotal);
    setAccPairsCorrect(nextPairsCorrect);
    setAccPairsTotal(nextPairsTotal);

    if (challengeIndex + 1 < challenges.length) {
      const nextIdx = challengeIndex + 1;
      setChallengeIndex(nextIdx);
      prepareChallenge(challenges[nextIdx]);
      playAudioEffect('click', soundEnabled);
      return;
    }

    const seqPoints = nextSeqCorrect * 20;
    const pairPoints = nextPairsCorrect * 30;
    const totalScore = seqPoints + pairPoints;
    const maxScore = nextSeqTotal * 20 + nextPairsTotal * 30;
    const totalCorrect = nextSeqCorrect + nextPairsCorrect;
    const totalItems = nextSeqTotal + nextPairsTotal;

    setPhase('finished');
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

    onComplete(
      totalScore,
      maxScore,
      totalCorrect,
      totalItems,
      `Línea de Tiempo IB (${difficulty} · ${challenges.length} desafíos): ${nextSeqCorrect}/${nextSeqTotal} orden + ${nextPairsCorrect}/${nextPairsTotal} causalidades`
    );
  };

  if (phase === 'finished') {
    const totalScore = accSeqCorrect * 20 + accPairsCorrect * 30;
    const totalCorrect = accSeqCorrect + accPairsCorrect;
    const totalItems = accSeqTotal + accPairsTotal;
    const accuracy = totalItems > 0 ? Math.round((totalCorrect / totalItems) * 100) : 0;

    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Award className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Cronología y Causalidad Completadas!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Completaste {challenges.length} desafíos de secuencia y causalidad IB en nivel <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{totalScore} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Aciertos</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">{totalCorrect}/{totalItems}</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={initChallenge}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Practicar Otra Secuencia</span>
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

  const expectedOrder = [...orderedStages].sort((a, b) => a.orderIndex - b.orderIndex);
  const MATCH_COLORS = ['#063D35', '#0284C7', '#7C3AED'];

  return (
    <div className="p-5 md:p-8 space-y-5">
      <InGameDifficultyBanner
        subjectId={subjectId}
        onSubjectChange={onSubjectChange}
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        difficultySummary={difficultySummary}
      />

      {/* Phase Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[#063D35] text-[#8FE16B] font-bold">
            {challenge.subjectLabel}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[#EEF6EA] text-[#063D35] tabular-nums">
            Desafío {challengeIndex + 1} de {challenges.length}
          </span>
          <span
            className={`px-2.5 py-1 rounded-md ${
              phase === 'sequence' ? 'bg-[#063D35] text-white' : 'text-[#75817A]'
            }`}
          >
            Fase 1: Ordenar ({orderedStages.length})
          </span>
          <span className="text-[#75817A]">→</span>
          <span
            className={`px-2.5 py-1 rounded-md ${
              phase === 'cause-effect' ? 'bg-[#063D35] text-white' : 'text-[#75817A]'
            }`}
          >
            Fase 2: Causa–Efecto ({activePairs.length})
          </span>
        </div>

        <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/25 px-3 py-1 rounded-md">
          {accSeqCorrect * 20 +
            accPairsCorrect * 30 +
            (sequenceChecked ? sequenceCorrectCount * 20 : 0) +
            (pairsChecked ? pairsCorrectCount * 30 : 0)}{' '}
          pts
        </div>
      </div>

      {phase === 'sequence' && (
        <div className="p-5 md:p-6 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#063D35] flex items-center gap-2">
              <GitCommitHorizontal className="w-5 h-5" />
              <span>{challenge.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#75817A] mt-1">
              <MathRichText text={challenge.sequenceDescription} inlineOnly /> Usa las flechas para ubicar del primero (arriba) al último (abajo).
            </p>
          </div>

          <div className="space-y-2.5">
            {orderedStages.map((stage, idx) => {
              const isCorrectPos = sequenceChecked && expectedOrder[idx]?.id === stage.id;
              return (
                <div
                  key={stage.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                    sequenceChecked
                      ? isCorrectPos
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                        : 'border-rose-300 bg-rose-50 text-rose-950'
                      : 'border-[#DCE8D8] bg-[#FDFEFD] text-[#192522]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#063D35] text-[#8FE16B] text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold leading-snug">
                        <MathRichText text={stage.label} inlineOnly />
                      </div>
                      {(difficulty === 'Fácil' || sequenceChecked) && (
                        <span className="text-[11px] font-bold text-[#063D35] block mt-0.5">
                          {stage.dateOrPhase}
                          {sequenceChecked && !isCorrectPos && ` · Posición correcta: #${expectedOrder.findIndex((s) => s.id === stage.id) + 1}`}
                        </span>
                      )}
                    </div>
                  </div>

                  {!sequenceChecked ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveStage(idx, -1)}
                        className="p-1.5 rounded-lg border border-[#DCE8D8] bg-white hover:bg-[#EEF6EA] text-[#063D35] disabled:opacity-30"
                        title="Subir"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedStages.length - 1}
                        onClick={() => moveStage(idx, 1)}
                        className="p-1.5 rounded-lg border border-[#DCE8D8] bg-white hover:bg-[#EEF6EA] text-[#063D35] disabled:opacity-30"
                        title="Bajar"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  ) : isCorrectPos ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522]">
              Salir al Catálogo
            </button>

            {!sequenceChecked ? (
              <button
                onClick={handleCheckSequence}
                className="px-6 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm"
              >
                Comprobar Secuencia
              </button>
            ) : (
              <button
                onClick={() => {
                  setPhase('cause-effect');
                  playAudioEffect('click', soundEnabled);
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm"
              >
                <span>Ir a Causa y Efecto</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'cause-effect' && (
        <div className="p-5 md:p-6 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-[#063D35]">Conexión Causa → Efecto IB</h3>
            <p className="text-xs sm:text-sm text-[#75817A] mt-1">
              Selecciona una <strong>Causa</strong> a la izquierda y luego toca su <strong>Efecto</strong> correspondiente a la derecha.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Causes */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-[#063D35] uppercase tracking-wider block">
                Causa / Detonante
              </span>
              {activePairs.map((pair, idx) => {
                const isSelected = selectedCauseId === pair.id;
                const matchedEffectId = matches[pair.id];
                const isCorrect = pairsChecked && matchedEffectId === pair.id;

                let cls = 'border-[#DCE8D8] bg-[#FDFEFD] hover:border-[#8FE16B]';
                if (isSelected) cls = 'border-[#063D35] bg-[#EEF6EA] ring-2 ring-[#063D35]/25';
                if (pairsChecked && matchedEffectId) {
                  cls = isCorrect ? 'border-emerald-500 bg-emerald-50' : 'border-rose-400 bg-rose-50';
                }

                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={pairsChecked}
                    onClick={() => handleSelectCause(pair.id)}
                    className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-2 ${cls}`}
                  >
                    <span className="font-medium text-[#192522] leading-snug">
                      <MathRichText text={pair.cause} inlineOnly />
                    </span>
                    {matchedEffectId && (
                      <span
                        className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: MATCH_COLORS[idx % MATCH_COLORS.length] }}
                      >
                        {idx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Effects */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-[#063D35] uppercase tracking-wider block">
                Efecto / Consecuencia
              </span>
              {shuffledEffects.map((eff) => {
                const matchedEntry = Object.entries(matches).find(([, eId]) => eId === eff.id);
                const causeIdx = matchedEntry
                  ? activePairs.findIndex((p) => p.id === matchedEntry[0])
                  : -1;
                const isCorrect = pairsChecked && matchedEntry && matchedEntry[0] === eff.id;

                let cls = 'border-[#DCE8D8] bg-[#FDFEFD] hover:border-[#8FE16B]';
                if (pairsChecked && matchedEntry) {
                  cls = isCorrect ? 'border-emerald-500 bg-emerald-50' : 'border-rose-400 bg-rose-50';
                }

                return (
                  <button
                    key={eff.id}
                    type="button"
                    disabled={pairsChecked}
                    onClick={() => handleSelectEffect(eff.id)}
                    className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-2 ${cls}`}
                  >
                    <span className="text-[#192522] leading-snug">
                      <MathRichText text={eff.effect} inlineOnly />
                    </span>
                    {causeIdx >= 0 && (
                      <span
                        className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: MATCH_COLORS[causeIdx % MATCH_COLORS.length] }}
                      >
                        {causeIdx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {pairsChecked && (
            <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-1.5 animate-fadeIn">
              <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4" />
                <span>Clave Pedagógica IB</span>
              </div>
              <div className="text-xs md:text-sm text-[#192522]">
                <MathRichText text={challenge.insight} />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522]">
              Salir al Catálogo
            </button>

            {!pairsChecked ? (
              <button
                disabled={Object.keys(matches).length < activePairs.length}
                onClick={handleVerifyPairs}
                className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  Object.keys(matches).length === activePairs.length
                    ? 'bg-[#063D35] text-white hover:bg-[#0A4D43]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Verificar Causalidad ({Object.keys(matches).length}/{activePairs.length})
              </button>
            ) : (
              <button
                onClick={handleFinish}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm"
              >
                <span>
                  {challengeIndex + 1 < challenges.length
                    ? `Siguiente Desafío (${challengeIndex + 2}/${challenges.length})`
                    : 'Ver Resultado Final'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
