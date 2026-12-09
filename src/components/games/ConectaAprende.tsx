import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link2, ArrowRight, RotateCcw, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId } from '../../types';
import { CONECTA_TOPICS, ConectaTopic, ConectaPair } from '../../data/conectaData';
import { getIBSubjectById } from '../../data/ibCurriculum';
import { getTimelinesBySubject } from '../../data/ibCasesAndTimelineData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';

interface ConectaAprendeProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

interface ConnectedPairState {
  leftId: string;
  rightId: string;
}

function buildSubjectConectaTopic(subjectId: IBSubjectId): ConectaTopic | null {
  const guide = getIBSubjectById(subjectId);
  if (!guide) return null;

  const pairs: ConectaPair[] = [];
  guide.coreTopics.forEach((t, idx) => {
    pairs.push({
      id: `ib-ct-${idx}`,
      leftText: t.title,
      leftCategory: `${guide.shortName} (${guide.level})`,
      rightText: t.detail,
      rightCategory: 'Enfoque del Temario',
      explanation: `${t.title}: ${t.detail}`,
    });
  });

  const tl = getTimelinesBySubject(subjectId)[0];
  if (tl) {
    tl.causeEffects.slice(0, 2).forEach((ce, idx) => {
      pairs.push({
        id: `ib-ce-${idx}`,
        leftText: ce.cause,
        leftCategory: 'Detonante / Factor',
        rightText: ce.effect,
        rightCategory: 'Consecuencia IB',
        explanation: `${ce.cause} → ${ce.effect}`,
      });
    });
  }

  return {
    id: `conecta-${guide.id}`,
    title: `${guide.name} (${guide.level}): Conceptos y Relaciones`,
    area: guide.groupTitle as ConectaTopic['area'],
    description: 'Relaciona cada eje del temario oficial o relación causal con su definición IB.',
    pairs,
  };
}

export const ConectaAprende: React.FC<ConectaAprendeProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [topics, setTopics] = useState<ConectaTopic[]>(CONECTA_TOPICS);
  const [loading, setLoading] = useState(true);
  const [topicIndex, setTopicIndex] = useState(0);
  const [leftItems, setLeftItems] = useState<{ id: string; text: string; category: string }[]>([]);
  const [rightItems, setRightItems] = useState<{ id: string; text: string; category: string }[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [connections, setConnections] = useState<ConnectedPairState[]>([]);
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [correctPairsCount, setCorrectPairsCount] = useState(0);
  const [totalAttemptedPairs, setTotalAttemptedPairs] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const pairCountForDiff = difficulty === 'Fácil' ? 3 : difficulty === 'Intermedio' ? 4 : 5;
  const difficultySummary =
    difficulty === 'Fácil'
      ? '3 parejas por ronda · relaciones directas · ×1.0'
      : difficulty === 'Intermedio'
      ? '4 parejas por ronda · precisión estándar · ×1.15'
      : 'Hasta 5 parejas por ronda · mayor densidad conceptual · ×1.3';

  const initTopic = useCallback((t: ConectaTopic) => {
    const slicePairs = t.pairs.slice(0, Math.min(pairCountForDiff, t.pairs.length));
    const lefts = slicePairs.map((p) => ({ id: p.id, text: p.leftText, category: p.leftCategory }));
    const rights = slicePairs.map((p) => ({ id: p.id, text: p.rightText, category: p.rightCategory }));

    setLeftItems([...lefts].sort(() => 0.5 - Math.random()));
    setRightItems([...rights].sort(() => 0.5 - Math.random()));
    setSelectedLeft(null);
    setConnections([]);
    setIsChecked(false);
  }, [pairCountForDiff]);

  const loadRounds = useCallback(async () => {
    setLoading(true);
    setTopicIndex(0);
    setScore(0);
    setCorrectPairsCount(0);
    setTotalAttemptedPairs(0);
    setIsFinished(false);

    const ibTopic = buildSubjectConectaTopic(subjectId);
    const localPool = ibTopic ? [ibTopic, ...CONECTA_TOPICS] : CONECTA_TOPICS;

    const { items } = await loadNonRepeatingGameItems<any>({
      gameId: 'conecta-aprende',
      subjectId,
      difficulty,
      count: 2,
      localFallbackPool: localPool,
    });

    const normalized: ConectaTopic[] = items.map((it: any) => ({
      id: it.itemKey || it.id,
      title: it.title || 'Relaciones Conceptuales IB',
      area: it.area || it.subjectLabel || 'Programa IB',
      description: it.description || 'Relaciona cada concepto con su correspondencia correcta.',
      pairs: it.pairs || [],
    }));

    const finalTopics = normalized.length > 0 ? normalized : localPool.slice(0, 2);
    setTopics(finalTopics);
    initTopic(finalTopics[0]);
    setLoading(false);
  }, [subjectId, difficulty, initTopic]);

  useEffect(() => {
    loadRounds();
  }, [loadRounds]);

  const currentTopic: ConectaTopic = topics[topicIndex] || topics[0];
  const activePairs = currentTopic.pairs.slice(0, Math.min(pairCountForDiff, currentTopic.pairs.length));
  const totalTopics = topics.length;

  useEffect(() => {
    if (!loading && currentTopic) {
      initTopic(currentTopic);
    }
  }, [loading, topicIndex, currentTopic, initTopic]);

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

  const handleSelectLeft = (id: string) => {
    if (isChecked) return;
    playAudioEffect('click', soundEnabled);
    setSelectedLeft((prev) => (prev === id ? null : id));
  };

  const handleSelectRight = (id: string) => {
    if (isChecked || !selectedLeft) return;
    playAudioEffect('click', soundEnabled);
    const filtered = connections.filter((c) => c.leftId !== selectedLeft && c.rightId !== id);
    setConnections([...filtered, { leftId: selectedLeft, rightId: id }]);
    setSelectedLeft(null);
  };

  const handleRemoveConnection = (leftId: string) => {
    if (isChecked) return;
    setConnections((prev) => prev.filter((c) => c.leftId !== leftId));
    playAudioEffect('click', soundEnabled);
  };

  const handleVerify = () => {
    setIsChecked(true);
    let roundCorrect = 0;

    connections.forEach((conn) => {
      if (conn.leftId === conn.rightId) {
        roundCorrect += 1;
      }
    });

    const ptsPerPair = difficulty === 'Avanzado' ? 30 : 25;
    setScore((s) => s + roundCorrect * ptsPerPair);
    setCorrectPairsCount((c) => c + roundCorrect);
    setTotalAttemptedPairs((t) => t + activePairs.length);

    if (roundCorrect === activePairs.length) {
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleNextTopic = () => {
    if (topicIndex + 1 < totalTopics) {
      setTopicIndex((i) => i + 1);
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
      const ptsPerPair = difficulty === 'Avanzado' ? 30 : 25;
      const maxScore = totalAttemptedPairs * ptsPerPair;
      onComplete(
        score,
        maxScore,
        correctPairsCount,
        totalAttemptedPairs,
        `Conecta y Aprende (${difficulty}): ${correctPairsCount}/${totalAttemptedPairs} conexiones correctas`
      );
    }
  };

  const handleRestart = () => {
    loadRounds();
    playAudioEffect('click', soundEnabled);
  };

  if (isFinished) {
    const accuracy = totalAttemptedPairs > 0 ? Math.round((correctPairsCount / totalAttemptedPairs) * 100) : 0;

    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Link2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Conexiones Completadas!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Demostraste tu capacidad para vincular conceptos IB y científicos en dificultad <strong>{difficulty}</strong>.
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
              {correctPairsCount}/{totalAttemptedPairs}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Precisión</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={handleRestart}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Jugar de nuevo</span>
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

  const COLORS = ['#063D35', '#0284C7', '#7C3AED', '#D97706', '#059669'];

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
            {currentTopic.area}
          </span>
          <span>·</span>
          <span>
            Ronda {topicIndex + 1} de {totalTopics}
          </span>
        </div>

        <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/20 px-3 py-1 rounded-md">
          {score} pts
        </div>
      </div>

      <div className="p-4 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs">
        <h3 className="text-base md:text-lg font-bold text-[#063D35]">{currentTopic.title}</h3>
        <p className="mt-1 text-xs md:text-sm text-[#75817A]">
          {currentTopic.description} Selecciona un elemento de la izquierda y luego toca su correspondencia en la derecha.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        <div className="space-y-3">
          <span className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
            Concepto / Término
          </span>
          {leftItems.map((item) => {
            const isSelected = selectedLeft === item.id;
            const conn = connections.find((c) => c.leftId === item.id);
            const connIndex = connections.findIndex((c) => c.leftId === item.id);
            const isPairCorrect = conn ? conn.leftId === conn.rightId : false;

            let cardStyle = 'border-[#DCE8D8] bg-white hover:border-[#8FE16B]';
            if (isSelected) cardStyle = 'border-[#063D35] bg-[#EEF6EA] ring-2 ring-[#063D35]/30';
            if (isChecked && conn) {
              cardStyle = isPairCorrect
                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400'
                : 'border-rose-400 bg-rose-50 text-rose-950';
            }

            return (
              <div
                key={item.id}
                onClick={() => handleSelectLeft(item.id)}
                className={`p-4 rounded-xl border text-sm transition-all cursor-pointer flex items-center justify-between gap-3 shadow-xs ${cardStyle}`}
              >
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#75817A] uppercase tracking-wider block">
                    {item.category}
                  </span>
                  <span className="font-semibold text-sm sm:text-base text-[#192522] block break-words">
                    <MathRichText text={item.text} inlineOnly className="yachay-math-card max-w-full" />
                  </span>
                </div>

                {conn && (
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: COLORS[connIndex % COLORS.length] }}
                    >
                      {connIndex + 1}
                    </span>
                    {!isChecked && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveConnection(item.id);
                        }}
                        className="text-xs text-rose-500 hover:text-rose-700"
                        title="Desconectar"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <span className="text-xs font-bold text-[#063D35] uppercase tracking-wider block">
            Definición / Correspondencia
          </span>
          {rightItems.map((item) => {
            const conn = connections.find((c) => c.rightId === item.id);
            const connIndex = connections.findIndex((c) => c.rightId === item.id);
            const isPairCorrect = conn ? conn.leftId === conn.rightId : false;

            let cardStyle = 'border-[#DCE8D8] bg-white hover:border-[#8FE16B]';
            if (isChecked && conn) {
              cardStyle = isPairCorrect
                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400'
                : 'border-rose-400 bg-rose-50 text-rose-950';
            }

            return (
              <div
                key={item.id}
                onClick={() => handleSelectRight(item.id)}
                className={`p-4 rounded-xl border text-sm transition-all cursor-pointer flex items-center justify-between gap-3 shadow-xs ${cardStyle}`}
              >
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#75817A] uppercase tracking-wider block">
                    {item.category}
                  </span>
                  <span className="text-xs sm:text-sm text-[#192522] leading-snug block break-words">
                    <MathRichText text={item.text} inlineOnly className="yachay-math-card max-w-full" />
                  </span>
                </div>

                {conn && (
                  <span
                    className="w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: COLORS[connIndex % COLORS.length] }}
                  >
                    {connIndex + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {isChecked && (
        <div className="p-4 rounded-2xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-3 animate-fadeIn">
          <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
            <Lightbulb className="w-4 h-4 text-[#063D35]" />
            <span>Fundamentación de las Asociaciones</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-[#192522]">
            {activePairs.map((p) => {
              const userConn = connections.find((c) => c.leftId === p.id);
              const wasMatched = userConn && userConn.leftId === userConn.rightId;

              return (
                <div key={p.id} className="p-2.5 bg-white rounded-lg border border-[#DCE8D8]">
                  <div className="flex items-center gap-1.5 font-bold text-[#063D35]">
                    {wasMatched ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    )}
                    <span>
                      <MathRichText text={p.leftText} inlineOnly />
                    </span>
                  </div>
                  <div className="mt-1 text-[#75817A] leading-normal">
                    <MathRichText text={p.explanation} inlineOnly />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522] transition-colors">
          Salir al Catálogo
        </button>

        {!isChecked ? (
          <button
            disabled={connections.length < activePairs.length}
            onClick={handleVerify}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm ${
              connections.length === activePairs.length
                ? 'bg-[#063D35] text-white hover:bg-[#0A4D43]'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <span>
              Comprobar Relaciones ({connections.length}/{activePairs.length})
            </span>
          </button>
        ) : (
          <button
            onClick={handleNextTopic}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#063D35] text-white hover:bg-[#0A4D43] font-semibold text-sm shadow-sm transition-all"
          >
            <span>{topicIndex + 1 < totalTopics ? 'Siguiente Desafío' : 'Ver Puntuación'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
