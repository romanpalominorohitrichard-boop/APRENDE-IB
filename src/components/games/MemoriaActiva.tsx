import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Layers, RotateCcw, Clock, Award, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId } from '../../types';
import { MEMORY_DECKS, MemoryDeck } from '../../data/memoriaData';
import { getIBSubjectById } from '../../data/ibCurriculum';
import { getTimelinesBySubject } from '../../data/ibCasesAndTimelineData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';

interface MemoriaActivaProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

interface FlattenedCard {
  uniqueId: string;
  pairId: string;
  title: string;
  subtitle: string;
  badge: string;
  isFlipped: boolean;
  isMatched: boolean;
}

function buildSubjectDeck(subjectId: IBSubjectId): MemoryDeck | null {
  const guide = getIBSubjectById(subjectId);
  if (!guide) return null;

  const timelines = getTimelinesBySubject(subjectId);
  const tl = timelines[0];
  const items: MemoryDeck['items'] = [];

  guide.coreTopics.forEach((t, idx) => {
    items.push({
      pairId: `topic-${idx}`,
      cardA: { title: t.title.split(':')[0], subtitle: guide.shortName, badge: `Tema ${idx + 1}` },
      cardB: { title: t.title.includes(':') ? t.title.split(':')[1].trim() : 'Contenido IB', subtitle: t.detail, badge: guide.level },
    });
  });

  guide.assessments.slice(0, 2).forEach((a, idx) => {
    items.push({
      pairId: `assess-${idx}`,
      cardA: { title: a.component.split(':')[0], subtitle: 'Evaluación IB', badge: guide.level },
      cardB: { title: a.weightOrFormat.split('·')[0].trim(), subtitle: a.weightOrFormat, badge: 'Peso / Formato' },
    });
  });

  if (tl) {
    tl.causeEffects.slice(0, 2).forEach((ce, idx) => {
      items.push({
        pairId: `ce-${idx}`,
        cardA: { title: `Causa ${idx + 1}`, subtitle: ce.cause, badge: 'Causalidad' },
        cardB: { title: `Efecto ${idx + 1}`, subtitle: ce.effect, badge: 'Impacto' },
      });
    });
  }

  return {
    id: `ib-${guide.id}`,
    name: `${guide.shortName} (${guide.level})`,
    description: guide.summary,
    difficulty: guide.level === 'NS' ? 'Avanzado' : 'Intermedio',
    gridCols: 4,
    items: items.slice(0, 8),
  };
}

export const MemoriaActiva: React.FC<MemoriaActivaProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const subjectDeck = useMemo(() => buildSubjectDeck(subjectId), [subjectId]);
  const [aiDeck, setAiDeck] = useState<MemoryDeck | null>(null);
  const [loadingAi, setLoadingAi] = useState(true);

  const availableDecks = useMemo(() => {
    const base = subjectDeck ? [subjectDeck, ...MEMORY_DECKS] : MEMORY_DECKS;
    return aiDeck ? [aiDeck, ...base] : base;
  }, [aiDeck, subjectDeck]);

  const [selectedDeckId, setSelectedDeckId] = useState<string>(() =>
    subjectDeck ? subjectDeck.id : 'cultura'
  );
  const [cards, setCards] = useState<FlattenedCard[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isPeeking, setIsPeeking] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [lastMatchedFact, setLastMatchedFact] = useState<string | null>(null);

  const difficultySummary =
    difficulty === 'Fácil'
      ? '4 parejas · vista inicial de 2s · ×1.0'
      : difficulty === 'Intermedio'
      ? '6 parejas · sin vista previa · ×1.15'
      : 'Hasta 8 parejas · volteo rápido (0.75s) · ×1.3';

  const loadAiDeck = useCallback(async () => {
    setLoadingAi(true);
    const localPool: any[] = subjectDeck
      ? [
          {
            id: subjectDeck.id,
            title: subjectDeck.name,
            subjectLabel: subjectDeck.name,
            description: subjectDeck.description,
            pairs: subjectDeck.items.map((it) => ({
              id: it.pairId,
              leftText: it.cardA.title,
              leftCategory: it.cardA.subtitle,
              rightText: it.cardB.title,
              rightCategory: it.cardB.subtitle,
              explanation: `${it.cardA.title} ↔ ${it.cardB.title}`,
            })),
          },
        ]
      : [];

    const { items } = await loadNonRepeatingGameItems<any>({
      gameId: 'memoria-activa',
      subjectId,
      difficulty,
      count: 1,
      localFallbackPool: localPool,
    });

    const first = items[0];
    if (first && Array.isArray(first.pairs) && first.pairs.length > 0) {
      const guide = getIBSubjectById(subjectId);
      const shortSubjectBadge = guide ? `${guide.shortName} (${guide.level})` : (first.subjectLabel || 'IB');
      const converted: MemoryDeck = {
        id: `ai-${first.itemKey || first.id}`,
        name: first.title || 'Mazo IA IB',
        description: first.description || 'Parejas inéditas generadas con IA',
        difficulty,
        gridCols: 4,
        items: first.pairs.map((p: any, idx: number) => ({
          pairId: p.id || `p-${idx}`,
          cardA: {
            title: p.leftText,
            subtitle: p.leftCategory || 'Concepto',
            badge: shortSubjectBadge,
          },
          cardB: {
            title: p.rightText,
            subtitle: p.rightCategory || 'Definición',
            badge: 'Correspondencia',
          },
        })),
      };
      setAiDeck(converted);
      setSelectedDeckId(converted.id);
    } else {
      setAiDeck(null);
      if (subjectDeck) setSelectedDeckId(subjectDeck.id);
    }
    setLoadingAi(false);
  }, [subjectId, difficulty, subjectDeck]);

  useEffect(() => {
    loadAiDeck();
  }, [loadAiDeck]);

  const currentDeck = availableDecks.find((d) => d.id === selectedDeckId) || availableDecks[0];
  const pairLimit = difficulty === 'Fácil' ? 4 : difficulty === 'Intermedio' ? 6 : 8;
  const activeItems = currentDeck.items.slice(0, Math.min(pairLimit, currentDeck.items.length));
  const totalPairs = activeItems.length;

  const initGame = useCallback(() => {
    const items = currentDeck.items.slice(0, Math.min(pairLimit, currentDeck.items.length));
    const list: FlattenedCard[] = [];
    items.forEach((item, index) => {
      list.push({
        uniqueId: `${item.pairId}-A-${index}`,
        pairId: item.pairId,
        title: item.cardA.title,
        subtitle: item.cardA.subtitle,
        badge: item.cardA.badge,
        isFlipped: difficulty === 'Fácil',
        isMatched: false,
      });
      list.push({
        uniqueId: `${item.pairId}-B-${index}`,
        pairId: item.pairId,
        title: item.cardB.title,
        subtitle: item.cardB.subtitle,
        badge: item.cardB.badge,
        isFlipped: difficulty === 'Fácil',
        isMatched: false,
      });
    });

    const shuffled = list.sort(() => 0.5 - Math.random());
    setCards(shuffled);
    setFlippedIndices([]);
    setMoves(0);
    setMatchedPairs(0);
    setSeconds(0);
    setIsFinished(false);
    setLastMatchedFact(null);

    if (difficulty === 'Fácil') {
      setIsPeeking(true);
    } else {
      setIsPeeking(false);
    }
  }, [currentDeck, pairLimit, difficulty]);

  useEffect(() => {
    if (!loadingAi) {
      initGame();
    }
  }, [loadingAi, initGame]);

  // Initial peek timer for Fácil mode
  useEffect(() => {
    if (!isPeeking || loadingAi) return;
    const t = setTimeout(() => {
      setCards((prev) => prev.map((c) => ({ ...c, isFlipped: false })));
      setIsPeeking(false);
    }, 2200);
    return () => clearTimeout(t);
  }, [isPeeking, loadingAi]);

  // Elapsed timer
  useEffect(() => {
    if (loadingAi || isFinished || isPeeking || matchedPairs === totalPairs) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [loadingAi, isFinished, isPeeking, matchedPairs, totalPairs]);

  if (loadingAi) {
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

  const handleCardClick = (index: number) => {
    if (isPeeking || cards[index].isFlipped || cards[index].isMatched || flippedIndices.length >= 2) return;

    playAudioEffect('flip', soundEnabled);

    const newCards = cards.map((c, idx) => (idx === index ? { ...c, isFlipped: true } : c));
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstIdx, secondIdx] = newFlipped;
      const cardOne = newCards[firstIdx];
      const cardTwo = newCards[secondIdx];

      if (cardOne.pairId === cardTwo.pairId) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, idx) => (idx === firstIdx || idx === secondIdx ? { ...c, isMatched: true } : c))
          );
          setFlippedIndices([]);
          setMatchedPairs((p) => {
            const nextP = p + 1;
            setLastMatchedFact(`¡Pareja encontrada!: ${cardOne.title} ↔ ${cardTwo.title}`);
            playAudioEffect('correct', soundEnabled);

            if (nextP === totalPairs) {
              setIsFinished(true);
              playAudioEffect('victory', soundEnabled);
              try {
                confetti({
                  particleCount: 100,
                  spread: 70,
                  origin: { y: 0.6 },
                  colors: ['#8FE16B', '#A6E879', '#063D35'],
                });
              } catch {
                // Fallback
              }
              const calculatedScore = Math.max(50, 220 - nextMoves * 5 - Math.floor(seconds / 2));
              onComplete(
                calculatedScore,
                220,
                totalPairs,
                totalPairs,
                `Memoria Activa (${currentDeck.name} · ${difficulty}) en ${nextMoves} movimientos`
              );
            }
            return nextP;
          });
        }, 420);
      } else {
        const flipBackDelay = difficulty === 'Avanzado' ? 750 : 1100;
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, idx) =>
              idx === firstIdx || idx === secondIdx ? { ...c, isFlipped: false } : c
            )
          );
          setFlippedIndices([]);
        }, flipBackDelay);
      }
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isFinished) {
    const calculatedScore = Math.max(50, 220 - moves * 5 - Math.floor(seconds / 2));
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Award className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Memoria Prodigiosa!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Completaste el mazo "{currentDeck.name}" en dificultad <strong>{difficulty}</strong>.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{calculatedScore} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Movimientos</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">{moves}</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Tiempo</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{formatTime(seconds)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={loadAiDeck}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nuevo Mazo Inédito</span>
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-[#DCE8D8] overflow-x-auto">
          {availableDecks.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDeckId(d.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                selectedDeckId === d.id
                  ? 'bg-[#063D35] text-white shadow-xs'
                  : 'text-[#75817A] hover:text-[#192522] hover:bg-[#EEF6EA]'
              }`}
            >
              {d.id.startsWith('ib-') ? `IB: ${d.name}` : d.name.split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-[#75817A]">
          <div className="flex items-center gap-1.5 tabular-nums text-[#063D35]">
            <Clock className="w-4 h-4 text-[#75817A]" />
            <span className="font-semibold">{formatTime(seconds)}</span>
          </div>
          <span>·</span>
          <span>
            Intentos: <strong className="text-[#063D35] tabular-nums">{moves}</strong>
          </span>
          <span>·</span>
          <span>
            Parejas: <strong className="text-emerald-700 tabular-nums">{matchedPairs}/{totalPairs}</strong>
          </span>
        </div>
      </div>

      {isPeeking && (
        <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 font-semibold text-center">
          Memoriza las posiciones iniciales (vista previa de dificultad Fácil)...
        </div>
      )}

      {lastMatchedFact && (
        <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{lastMatchedFact}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {cards.map((card, idx) => {
          const isRevealed = card.isFlipped || card.isMatched;
          const isLongTitle = card.title.length > 48;
          const isLongSubtitle = card.subtitle.length > 54;

          return (
            <div
              key={card.uniqueId}
              onClick={() => handleCardClick(idx)}
              className={`h-44 sm:h-48 md:h-52 rounded-2xl cursor-pointer perspective-1000 select-none transition-transform active:scale-95 ${
                card.isMatched ? 'opacity-90' : ''
              }`}
            >
              <div
                className={`relative w-full h-full duration-300 transform-style-3d rounded-2xl ${
                  isRevealed ? 'rotate-y-180' : ''
                }`}
              >
                <div className="absolute inset-0 backface-hidden w-full h-full rounded-2xl bg-white border-2 border-[#DCE8D8] hover:border-[#8FE16B] flex flex-col items-center justify-center p-3 shadow-xs transition-colors">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF6EA] flex items-center justify-center text-[#063D35]">
                    <Layers className="w-4 h-4 text-[#063D35]" />
                  </div>
                  <span className="mt-2.5 text-[10px] uppercase font-bold text-[#75817A] tracking-wider">
                    Yachay IB
                  </span>
                </div>

                <div
                  className={`absolute inset-0 backface-hidden rotate-y-180 w-full h-full rounded-2xl p-3.5 flex flex-col gap-2 shadow-xs border-2 overflow-hidden ${
                    card.isMatched
                      ? 'bg-emerald-50/90 border-emerald-400 text-emerald-950'
                      : 'bg-white border-[#063D35] text-[#192522]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#75817A] truncate">
                      {card.badge}
                    </span>
                    {card.isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </div>

                  <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center overflow-y-auto overflow-x-hidden px-0.5">
                    <h4
                      className={`${
                        isLongTitle ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[13px]'
                      } font-bold text-[#063D35] leading-snug break-words max-w-full`}
                    >
                      <MathRichText text={card.title} inlineOnly className="yachay-math-card max-w-full" />
                    </h4>
                    {card.subtitle && card.subtitle !== card.badge && (
                      <p
                        className={`mt-1.5 ${
                          isLongSubtitle ? 'text-[10px]' : 'text-[10px] sm:text-[11px]'
                        } text-[#75817A] leading-snug break-words max-w-full`}
                      >
                        <MathRichText text={card.subtitle} inlineOnly className="yachay-math-card max-w-full" />
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2">
        <button onClick={onExit} className="text-xs text-[#75817A] hover:text-[#192522] transition-colors">
          Salir al Catálogo
        </button>

        <button onClick={initGame} className="flex items-center gap-1.5 text-xs text-[#063D35] font-semibold hover:underline">
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reiniciar Mazo</span>
        </button>
      </div>
    </div>
  );
};
