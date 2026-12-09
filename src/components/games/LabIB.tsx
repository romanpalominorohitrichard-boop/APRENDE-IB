import React, { useState, useEffect, useCallback } from 'react';
import {
  FlaskConical,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  Sliders,
  Layers,
  Lightbulb,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId } from '../../types';
import {
  LabSimulationTask,
  LabClassificationRound,
  IB_LAB_CLASSIFICATIONS,
  getLabSimulationBySubject,
  getLabClassificationsBySubject,
} from '../../data/ibLabData';
import { LAB_COMPATIBLE_SUBJECTS, isGameAvailableForSubject } from '../../data/constants';
import { getIBSubjectById } from '../../data/ibCurriculum';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';

interface LabIBProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

function buildInitialSliderValues(sim: LabSimulationTask): Record<string, number> {
  const vals: Record<string, number> = {};
  sim.sliders.forEach((s) => {
    vals[s.id] = s.defaultValue;
  });
  return vals;
}

const renderSimulationPlot = (sim: LabSimulationTask, vals: Record<string, number>) => {
  const W = 420;
  const H = 190;
  const padL = 40;
  const padR = 20;
  const padT = 20;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  if (sim.graphType === 'kinematics') {
    const u = vals.u ?? 2;
    const a = vals.a ?? 1;
    const vEnd = u + a * 4;
    const maxY = 36;
    const y0 = padT + plotH - (Math.min(maxY, u) / maxY) * plotH;
    const y1 = padT + plotH - (Math.min(maxY, vEnd) / maxY) * plotH;
    const baseY = padT + plotH;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <line x1={padL} y1={padT} x2={padL} y2={baseY} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={baseY} x2={W - padR} y2={baseY} stroke="#75817A" strokeWidth="1.5" />
        <polygon
          points={`${padL},${baseY} ${padL},${y0} ${W - padR},${y1} ${W - padR},${baseY}`}
          fill="#8FE16B"
          fillOpacity="0.28"
        />
        <line x1={padL} y1={y0} x2={W - padR} y2={y1} stroke="#063D35" strokeWidth="3" strokeLinecap="round" />
        <circle cx={padL} cy={y0} r="4.5" fill="#063D35" />
        <circle cx={W - padR} cy={y1} r="4.5" fill="#063D35" />
        <text x={padL - 8} y={padT + 8} textAnchor="end" fontSize="10" fill="#75817A">36</text>
        <text x={padL - 8} y={baseY} textAnchor="end" fontSize="10" fill="#75817A">0</text>
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
          Tiempo t = 0 → 4 s (Área sombreada = desplazamiento s)
        </text>
      </svg>
    );
  }

  if (sim.graphType === 'enzyme') {
    const T = vals.temp ?? 20;
    const pH = vals.ph ?? 5;
    const pts: string[] = [];
    for (let temp = 10; temp <= 65; temp += 2) {
      const tFac = temp > 45 ? Math.max(0, 1 - (temp - 37) / 14) : Math.exp(-Math.pow((temp - 37) / 12, 2));
      const phFac = Math.exp(-Math.pow((pH - 7.0) / 1.8, 2));
      const act = tFac * phFac;
      const x = padL + ((temp - 10) / 55) * plotW;
      const y = padT + plotH - act * plotH;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const curTFac = T > 45 ? Math.max(0, 1 - (T - 37) / 14) : Math.exp(-Math.pow((T - 37) / 12, 2));
    const curPhFac = Math.exp(-Math.pow((pH - 7.0) / 1.8, 2));
    const cx = padL + ((T - 10) / 55) * plotW;
    const cy = padT + plotH - curTFac * curPhFac * plotH;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <polyline fill="none" stroke="#063D35" strokeWidth="2.5" points={pts.join(' ')} />
        <line x1={cx} y1={padT} x2={cx} y2={padT + plotH} stroke="#8FE16B" strokeDasharray="4 3" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r="5.5" fill={T > 45 ? '#E11D48' : '#8FE16B'} stroke="#063D35" strokeWidth="2" />
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
          Curva de actividad enzimática vs. Temperatura (10°C – 65°C)
        </text>
      </svg>
    );
  }

  if (sim.graphType === 'breakeven') {
    const P = vals.price ?? 35;
    const CF = vals.fixed ?? 6000;
    const CV = 20;
    const maxQ = 400;
    const maxMoney = 28000;
    const yCF = padT + plotH - (CF / maxMoney) * plotH;
    const yTC400 = padT + plotH - ((CF + CV * maxQ) / maxMoney) * plotH;
    const yTR400 = padT + plotH - (Math.min(maxMoney, P * maxQ) / maxMoney) * plotH;
    const qEq = P > CV ? CF / (P - CV) : maxQ + 50;
    const xEq = padL + (Math.min(maxQ, qEq) / maxQ) * plotW;
    const yEq = padT + plotH - (Math.min(maxMoney, P * qEq) / maxMoney) * plotH;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={yCF} x2={W - padR} y2={yTC400} stroke="#D97706" strokeWidth="2.5" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={yTR400} stroke="#063D35" strokeWidth="2.5" />
        {qEq <= maxQ && (
          <circle cx={xEq} cy={yEq} r="5.5" fill="#8FE16B" stroke="#063D35" strokeWidth="2" />
        )}
        <text x={W - padR} y={yTR400 - 4} textAnchor="end" fontSize="10" fill="#063D35" fontWeight="bold">Ingresos</text>
        <text x={W - padR} y={yTC400 + 12} textAnchor="end" fontSize="10" fill="#B45309" fontWeight="bold">Costos Totales</text>
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
          Unidades Q (0 → 400) · Intersección = Punto de Equilibrio
        </text>
      </svg>
    );
  }

  if (sim.graphType === 'normal') {
    const mean = vals.mean ?? 60;
    const sd = vals.sd ?? 8;
    const pts: string[] = [];
    for (let xVal = 20; xVal <= 100; xVal += 1.5) {
      const z = (xVal - mean) / sd;
      const density = Math.exp(-0.5 * z * z);
      const x = padL + ((xVal - 20) / 80) * plotW;
      const y = padT + plotH - density * plotH * 0.92;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const x82 = padL + ((82 - 20) / 80) * plotW;
    const xMean = padL + ((mean - 20) / 80) * plotW;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <polyline fill="none" stroke="#063D35" strokeWidth="2.5" points={pts.join(' ')} />
        <line x1={xMean} y1={padT} x2={xMean} y2={padT + plotH} stroke="#063D35" strokeDasharray="3 3" strokeWidth="1.5" />
        <line x1={x82} y1={padT} x2={x82} y2={padT + plotH} stroke="#8FE16B" strokeWidth="2.5" />
        <text x={xMean} y={padT + 10} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">μ={mean}</text>
        <text x={x82} y={padT + 22} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">x=82</text>
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
          Escala normal (20 → 100 pts)
        </text>
      </svg>
    );
  }

  if (sim.graphType === 'equilibrium') {
    const exp = vals.exp ?? 7;
    const vol = vals.vol ?? 1;
    const effectivePh = Math.min(14, Math.max(0, exp + Math.log10(vol)));
    const markerX = padL + (effectivePh / 14) * plotW;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <defs>
          <linearGradient id="phGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#8FE16B" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <rect x={padL} y={70} width={plotW} height="28" rx="8" fill="url(#phGrad)" opacity="0.85" />
        <line x1={markerX} y1={45} x2={markerX} y2={115} stroke="#063D35" strokeWidth="3" />
        <circle cx={markerX} cy={84} r="7" fill="#FFFFFF" stroke="#063D35" strokeWidth="2.5" />
        <text x={padL} y={118} fontSize="10" fill="#DC2626" fontWeight="bold">pH 0 (Ácido)</text>
        <text x={padL + plotW / 2} y={118} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">pH 7 (Neutro)</text>
        <text x={W - padR} y={118} textAnchor="end" fontSize="10" fill="#2563EB" fontWeight="bold">pH 14 (Básico)</text>
        <text x={W / 2} y={155} textAnchor="middle" fontSize="11" fill="#063D35" fontWeight="bold">
          pH medido = {effectivePh.toFixed(2)}
        </text>
      </svg>
    );
  }

  if (sim.graphType === 'carbon') {
    const alpha = vals.albedo ?? 0.3;
    const co2 = vals.co2 ?? 420;
    const pts: string[] = [];
    for (let c = 280; c <= 560; c += 20) {
      const dt = Math.max(-0.2, (0.3 - alpha) * 18.5 + 3.2 * Math.log2(c / 280));
      const x = padL + ((c - 280) / 280) * plotW;
      const y = padT + plotH - (Math.min(5, Math.max(0, dt)) / 5) * plotH;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const curDt = Math.max(-0.2, (0.3 - alpha) * 18.5 + 3.2 * Math.log2(co2 / 280));
    const cx = padL + ((co2 - 280) / 280) * plotW;
    const cy = padT + plotH - (Math.min(5, Math.max(0, curDt)) / 5) * plotH;
    const y15 = padT + plotH - (1.5 / 5) * plotH;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={y15} x2={W - padR} y2={y15} stroke="#D97706" strokeDasharray="4 3" strokeWidth="1.5" />
        <polyline fill="none" stroke="#063D35" strokeWidth="2.5" points={pts.join(' ')} />
        <circle cx={cx} cy={cy} r="5.5" fill={curDt > 1.8 ? '#E11D48' : '#8FE16B'} stroke="#063D35" strokeWidth="2" />
        <text x={padL + 6} y={y15 - 4} fontSize="9.5" fill="#B45309" fontWeight="bold">Umbral +1.5 °C</text>
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
          CO₂ (280 → 560 ppm) con albedo α = {alpha.toFixed(2)}
        </text>
      </svg>
    );
  }

  if (sim.graphType === 'heartrate') {
    const intensity = vals.intensity ?? 65;
    const altitude = vals.altitude ?? 500;
    const pts: string[] = [];
    for (let i = 40; i <= 100; i += 5) {
      const lac = 0.9 + Math.exp((i - 58 + altitude / 350) / 14);
      const x = padL + ((i - 40) / 60) * plotW;
      const y = padT + plotH - (Math.min(12, lac) / 12) * plotH;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const curLac = 0.9 + Math.exp((intensity - 58 + altitude / 350) / 14);
    const cx = padL + ((intensity - 40) / 60) * plotW;
    const cy = padT + plotH - (Math.min(12, curLac) / 12) * plotH;
    const yThresh = padT + plotH - (4 / 12) * plotH;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
        <line x1={padL} y1={yThresh} x2={W - padR} y2={yThresh} stroke="#D97706" strokeDasharray="4 3" strokeWidth="1.5" />
        <polyline fill="none" stroke="#063D35" strokeWidth="2.5" points={pts.join(' ')} />
        <circle cx={cx} cy={cy} r="5.5" fill={curLac > 4.0 ? '#E11D48' : '#8FE16B'} stroke="#063D35" strokeWidth="2" />
        <text x={padL + 6} y={yThresh - 4} fontSize="9.5" fill="#B45309" fontWeight="bold">Umbral 4 mmol/L</text>
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
          Intensidad 40% → 100% VO₂máx · Altitud {altitude} m
        </text>
      </svg>
    );
  }

  // Wave / Sinusoidal default
  const amp = vals.amp ?? 3;
  const shift = vals.shift ?? 5;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const theta = (i / 60) * Math.PI * 4;
    const yVal = shift + amp * Math.sin(theta);
    const x = padL + (i / 60) * plotW;
    const y = padT + plotH - (Math.min(20, Math.max(-5, yVal + 2)) / 25) * plotH;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const midY = padT + plotH - ((shift + 2) / 25) * plotH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 bg-[#FDFEFD] rounded-xl border border-[#DCE8D8]">
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
      <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#75817A" strokeWidth="1.5" />
      <line x1={padL} y1={midY} x2={W - padR} y2={midY} stroke="#8FE16B" strokeDasharray="4 3" strokeWidth="1.5" />
      <polyline fill="none" stroke="#063D35" strokeWidth="2.5" points={pts.join(' ')} />
      <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#063D35" fontWeight="bold">
        f(x) = {amp}·sen(bx) + {shift} · Rango [{shift - amp}, {shift + amp}]
      </text>
    </svg>
  );
};

export const LabIB: React.FC<LabIBProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [stage, setStage] = useState<'simulation' | 'classification' | 'finished'>('simulation');
  const [loading, setLoading] = useState(true);
  const [simTask, setSimTask] = useState<LabSimulationTask>(() => getLabSimulationBySubject(subjectId));
  const [sliderValues, setSliderValues] = useState<Record<string, number>>(() =>
    buildInitialSliderValues(getLabSimulationBySubject(subjectId))
  );
  const [simScore, setSimScore] = useState(0);
  const [simPassed, setSimPassed] = useState(false);

  const [clsRounds, setClsRounds] = useState<LabClassificationRound[]>(() => [getLabClassificationsBySubject(subjectId)]);
  const [clsRoundIndex, setClsRoundIndex] = useState(0);
  const [visibleItemsCount, setVisibleItemsCount] = useState(5);
  const [assignments, setAssignments] = useState<Record<string, number>>({});
  const [clsChecked, setClsChecked] = useState(false);
  const [clsRoundCorrect, setClsRoundCorrect] = useState(0);
  const [accumulatedClsCorrect, setAccumulatedClsCorrect] = useState(0);
  const [accumulatedClsItems, setAccumulatedClsItems] = useState(0);

  const difficultyRuleLabel =
    difficulty === 'Fácil'
      ? 'Simulación + 2 rondas de clasificación (4 ítems c/u) · ×1.0'
      : difficulty === 'Intermedio'
      ? 'Simulación + 3 rondas de clasificación (5 ítems c/u) · ×1.15'
      : 'Simulación + 3 rondas analíticas (6 ítems c/u) · ×1.3';

  const initLab = useCallback(async () => {
    setLoading(true);
    const effectiveSubject: IBSubjectId = isGameAvailableForSubject('lab-ib', subjectId) ? subjectId : 'todas';
    const nextSim = getLabSimulationBySubject(effectiveSubject);
    const itemsPerRound = difficulty === 'Fácil' ? 4 : difficulty === 'Intermedio' ? 5 : 6;
    const desiredRounds = difficulty === 'Fácil' ? 2 : 3;

    setSimTask(nextSim);
    setSliderValues(buildInitialSliderValues(nextSim));
    setSimScore(0);
    setSimPassed(false);
    setClsRoundIndex(0);
    setAssignments({});
    setClsChecked(false);
    setClsRoundCorrect(0);
    setAccumulatedClsCorrect(0);
    setAccumulatedClsItems(0);
    setStage('simulation');

    const subjectMatches =
      effectiveSubject === 'todas'
        ? IB_LAB_CLASSIFICATIONS.filter((c) => LAB_COMPATIBLE_SUBJECTS.includes(c.subjectId))
        : IB_LAB_CLASSIFICATIONS.filter((c) => c.subjectId === effectiveSubject);
    const otherRounds = IB_LAB_CLASSIFICATIONS.filter(
      (c) => LAB_COMPATIBLE_SUBJECTS.includes(c.subjectId) && c.subjectId !== effectiveSubject
    );
    const combinedFallback = [...subjectMatches, ...otherRounds];

    const { items } = await loadNonRepeatingGameItems<LabClassificationRound>({
      gameId: 'lab-ib',
      subjectId: effectiveSubject,
      difficulty,
      count: desiredRounds,
      localFallbackPool: combinedFallback,
    });

    const finalRounds: LabClassificationRound[] = [...items];
    const usedIds = new Set(finalRounds.map((r) => (r as any).itemKey || r.id));
    for (const candidate of combinedFallback) {
      if (finalRounds.length >= desiredRounds) break;
      if (!usedIds.has(candidate.id)) {
        finalRounds.push(candidate);
        usedIds.add(candidate.id);
      }
    }

    const safeRounds = finalRounds.length > 0 ? finalRounds : [getLabClassificationsBySubject(subjectId)];
    setClsRounds(safeRounds);
    setVisibleItemsCount(itemsPerRound);
    setLoading(false);
  }, [subjectId, difficulty]);

  useEffect(() => {
    initLab();
  }, [initLab]);

  if (loading) {
    return (
      <div className="p-5 md:p-8 space-y-5">
        <InGameDifficultyBanner
          subjectId={isGameAvailableForSubject('lab-ib', subjectId) ? subjectId : 'todas'}
          onSubjectChange={onSubjectChange}
          allowedSubjects={LAB_COMPATIBLE_SUBJECTS}
          difficulty={difficulty}
          onDifficultyChange={onDifficultyChange}
          difficultySummary={difficultyRuleLabel}
        />
        <GameLoadingState />
      </div>
    );
  }

  const activeSubjectGuide = getIBSubjectById(subjectId);
  const simEval = simTask.evaluateParams(sliderValues, difficulty);
  const clsRound = clsRounds[clsRoundIndex] || clsRounds[0] || getLabClassificationsBySubject(subjectId);
  const itemsToClassify = clsRound.items.slice(0, Math.min(visibleItemsCount, clsRound.items.length));
  const assignedCount = itemsToClassify.filter((it) => assignments[it.id] !== undefined).length;

  const handleValidateSimulation = () => {
    if (simEval.passed) {
      setSimPassed(true);
      setSimScore(100);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleGoToClassification = () => {
    setStage('classification');
    playAudioEffect('click', soundEnabled);
  };

  const handleAssignBucket = (itemId: string, bucketIdx: number) => {
    if (clsChecked) return;
    setAssignments((prev) => ({ ...prev, [itemId]: bucketIdx }));
    playAudioEffect('click', soundEnabled);
  };

  const handleVerifyClassification = () => {
    setClsChecked(true);
    let correct = 0;
    itemsToClassify.forEach((it) => {
      if (assignments[it.id] === it.bucketIndex) {
        correct += 1;
      }
    });
    setClsRoundCorrect(correct);
    if (correct === itemsToClassify.length) {
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleAdvanceClassification = () => {
    const nextTotalCorrect = accumulatedClsCorrect + clsRoundCorrect;
    const nextTotalItems = accumulatedClsItems + itemsToClassify.length;

    if (clsRoundIndex + 1 < clsRounds.length) {
      setAccumulatedClsCorrect(nextTotalCorrect);
      setAccumulatedClsItems(nextTotalItems);
      setClsRoundIndex((i) => i + 1);
      setAssignments({});
      setClsChecked(false);
      setClsRoundCorrect(0);
      playAudioEffect('click', soundEnabled);
      return;
    }

    setAccumulatedClsCorrect(nextTotalCorrect);
    setAccumulatedClsItems(nextTotalItems);
    const clsPoints = nextTotalCorrect * 20;
    const totalScore = simScore + clsPoints;
    const maxScore = 100 + nextTotalItems * 20;
    const totalCorrect = (simPassed ? 1 : 0) + nextTotalCorrect;
    const totalCount = 1 + nextTotalItems;
    setStage('finished');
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
      totalCount,
      `Laboratorio IB (${difficulty}): Simulación ${simPassed ? 'superada' : 'intentada'} + ${nextTotalCorrect}/${nextTotalItems} clasificados (${clsRounds.length} rondas)`
    );
  };

  if (stage === 'finished') {
    const totalScore = simScore + accumulatedClsCorrect * 20;
    const totalCorrect = (simPassed ? 1 : 0) + accumulatedClsCorrect;
    const totalCount = 1 + accumulatedClsItems;
    const accuracy = totalCount > 0 ? Math.round((totalCorrect / totalCount) * 100) : 0;

    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#063D35] text-[#8FE16B] shadow-md">
            <Award className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Laboratorio IB Completado!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Completaste la modelación interactiva y {clsRounds.length} rondas de clasificación conceptual en nivel <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{totalScore} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Logros</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">{totalCorrect}/{totalCount}</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={initLab}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nuevos Experimentos</span>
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

  const liveScore = simScore + accumulatedClsCorrect * 20 + (clsChecked ? clsRoundCorrect * 20 : 0);

  return (
    <div className="p-5 md:p-8 space-y-5">
      <InGameDifficultyBanner
        subjectId={isGameAvailableForSubject('lab-ib', subjectId) ? subjectId : 'todas'}
        onSubjectChange={onSubjectChange}
        allowedSubjects={LAB_COMPATIBLE_SUBJECTS}
        difficulty={difficulty}
        onDifficultyChange={onDifficultyChange}
        difficultySummary={difficultyRuleLabel}
      />

      {/* Stepper indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-lg ${
              stage === 'simulation' ? 'bg-[#063D35] text-[#8FE16B]' : 'bg-emerald-50 text-emerald-800'
            }`}
          >
            Etapa 1: Simulación Gráfica
          </span>
          <span className="text-[#75817A]">→</span>
          <span
            className={`px-3 py-1 rounded-lg ${
              stage === 'classification' ? 'bg-[#063D35] text-[#8FE16B]' : 'bg-[#EEF6EA] text-[#75817A]'
            }`}
          >
            Etapa 2: Clasificación (Ronda {clsRoundIndex + 1}/{clsRounds.length} · {itemsToClassify.length} ítems)
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {activeSubjectGuide && (
            <span className="text-[#063D35] hidden sm:inline">
              {activeSubjectGuide.shortName} ({activeSubjectGuide.level})
            </span>
          )}
          <span className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/25 px-3 py-1 rounded-md">
            {liveScore} pts
          </span>
        </div>
      </div>

      {stage === 'simulation' && (
        <div className="p-5 md:p-6 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-[#75817A] uppercase tracking-wider">
                {simTask.subjectLabel}
              </span>
              <h3 className="text-lg font-extrabold text-[#063D35] flex items-center gap-2">
                <Sliders className="w-4 h-4" />
                <span>{simTask.title}</span>
              </h3>
            </div>
            <span className="px-3 py-1 rounded-lg bg-[#EEF6EA] text-[#063D35] text-xs font-bold self-start sm:self-auto">
              <MathRichText
                text={simTask.formulaLabel}
                inlineOnly
              />
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#EEF6EA]/80 border border-[#DCE8D8] text-xs sm:text-sm text-[#063D35]">
            <strong>Objetivo ({difficulty}):</strong> <MathRichText text={simTask.targetDescriptionByDifficulty[difficulty]} inlineOnly />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7">{renderSimulationPlot(simTask, sliderValues)}</div>

            <div className="lg:col-span-5 space-y-4">
              {simTask.sliders.map((sl) => (
                <div key={sl.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#192522]">{sl.label}</span>
                    <span className="font-mono font-bold text-[#063D35] tabular-nums">
                      {sliderValues[sl.id]} {sl.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={sl.min}
                    max={sl.max}
                    step={sl.step}
                    value={sliderValues[sl.id] ?? sl.defaultValue}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSliderValues((prev) => ({ ...prev, [sl.id]: next }));
                    }}
                    className="w-full accent-[#063D35] cursor-pointer"
                  />
                </div>
              ))}

              <div className="p-3 rounded-xl bg-[#FDFEFD] border border-[#DCE8D8] text-xs space-y-1">
                <span className="text-[#75817A] block font-semibold">Lectura en tiempo real:</span>
                <span className="font-mono font-bold text-[#063D35] block tabular-nums">
                  {simEval.metricReadout}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
              simEval.passed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}
          >
            {simEval.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <FlaskConical className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            )}
            <span>
              <MathRichText text={simEval.feedback} inlineOnly />
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522]">
              Salir al Catálogo
            </button>
            <div className="flex items-center gap-2.5">
              {!simPassed ? (
                <button
                  onClick={handleValidateSimulation}
                  className="px-5 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm transition-all"
                >
                  {simEval.passed ? 'Registrar Experimento (+100 pts)' : 'Comprobar Parámetros'}
                </button>
              ) : (
                <button
                  onClick={handleGoToClassification}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm transition-all"
                >
                  <span>Ir a Clasificación IB</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              {!simPassed && (
                <button
                  onClick={handleGoToClassification}
                  className="text-xs font-semibold text-[#75817A] hover:text-[#063D35] px-2"
                >
                  Saltar a Etapa 2
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 'classification' && (
        <div className="p-5 md:p-6 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
          <div>
            <span className="text-[11px] font-bold text-[#75817A] uppercase tracking-wider">
              {clsRound.subjectLabel}
            </span>
            <h3 className="text-lg font-extrabold text-[#063D35] flex items-center gap-2">
              <Layers className="w-4 h-4" />
              <span>{clsRound.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#75817A] mt-1">
              <MathRichText text={clsRound.instruction} inlineOnly />
            </p>
          </div>

          <div className="space-y-3">
            {itemsToClassify.map((item) => {
              const chosen = assignments[item.id];
              const isCorrect = chosen === item.bucketIndex;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border space-y-2.5 transition-all ${
                    clsChecked
                      ? isCorrect
                        ? 'border-emerald-400 bg-emerald-50/70'
                        : 'border-rose-300 bg-rose-50/70'
                      : 'border-[#DCE8D8] bg-[#FDFEFD]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs sm:text-sm font-semibold text-[#192522]">
                      <MathRichText text={item.text} inlineOnly />
                    </div>
                    {clsChecked &&
                      (isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {clsRound.buckets.map((bucketLabel, bIdx) => {
                      const isSelected = chosen === bIdx;
                      const isRightBucket = clsChecked && item.bucketIndex === bIdx;
                      let btnCls =
                        'border-[#DCE8D8] bg-white text-[#75817A] hover:border-[#8FE16B] hover:text-[#063D35]';
                      if (isSelected && !clsChecked) {
                        btnCls = 'border-[#063D35] bg-[#063D35] text-white font-bold';
                      } else if (clsChecked && isRightBucket) {
                        btnCls = 'border-emerald-500 bg-emerald-600 text-white font-bold';
                      } else if (clsChecked && isSelected && !isCorrect) {
                        btnCls = 'border-rose-500 bg-rose-600 text-white font-bold';
                      }

                      return (
                        <button
                          key={bIdx}
                          type="button"
                          disabled={clsChecked}
                          onClick={() => handleAssignBucket(item.id, bIdx)}
                          className={`px-3 py-2 rounded-lg border text-[11px] sm:text-xs font-semibold text-left transition-all ${btnCls}`}
                        >
                          <MathRichText text={bucketLabel} inlineOnly />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {clsChecked && (
            <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-1.5 animate-fadeIn">
              <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4" />
                <span>Síntesis Curricular IB</span>
              </div>
              <div className="text-xs md:text-sm text-[#192522]">
                <MathRichText text={clsRound.explanation} />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522]">
              Salir al Catálogo
            </button>

            {!clsChecked ? (
              <button
                disabled={assignedCount < itemsToClassify.length}
                onClick={handleVerifyClassification}
                className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  assignedCount === itemsToClassify.length
                    ? 'bg-[#063D35] text-white hover:bg-[#0A4D43]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Verificar Clasificación ({assignedCount}/{itemsToClassify.length})
              </button>
            ) : (
              <button
                onClick={handleAdvanceClassification}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm"
              >
                <span>
                  {clsRoundIndex + 1 < clsRounds.length
                    ? `Siguiente Ronda (${clsRoundIndex + 2}/${clsRounds.length})`
                    : 'Ver Resultado del Laboratorio'}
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
