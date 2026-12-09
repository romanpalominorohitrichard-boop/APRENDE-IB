import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Search,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Award,
  Sparkles,
  BookOpen,
  Compass,
  Shuffle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import {
  CEFRLevel,
  CEFR_LEVEL_META,
  GeneratedWordSearch,
  GridCoord,
  PlacedWord,
  SOPA_INGLES_DECKS,
  WordSearchThemeDeck,
  generateWordSearchPuzzle,
} from '../../data/sopaInglesData';
import { SOPA_COMPATIBLE_SUBJECTS, isGameAvailableForSubject } from '../../data/constants';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';

interface SopaLetrasInglesProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (
    score: number,
    maxScore: number,
    correctCount: number,
    totalCount: number,
    summary?: string,
    meta?: GameCompletionMeta
  ) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

interface FoundWordRecord {
  word: string;
  colorIndex: number;
  meaningEs: string;
  ibContext: string;
  cefr: CEFRLevel;
}

const FOUND_CELL_STYLES = [
  'bg-emerald-200/90 text-emerald-950 border-emerald-400',
  'bg-lime-200/90 text-lime-950 border-lime-400',
  'bg-teal-200/90 text-teal-950 border-teal-400',
  'bg-sky-200/90 text-sky-950 border-sky-400',
  'bg-amber-200/90 text-amber-950 border-amber-400',
  'bg-emerald-100 text-[#063D35] border-[#063D35]/40',
];

function coordKey(row: number, col: number): string {
  return `${row}-${col}`;
}

function snapLineCells(start: GridCoord, target: GridCoord): GridCoord[] {
  const dr = target.row - start.row;
  const dc = target.col - start.col;
  if (dr === 0 && dc === 0) return [start];

  // Snap to nearest of the 8 compass rays so diagonal dragging is forgiving
  const angle = Math.atan2(dr, dc);
  const octant = Math.round(angle / (Math.PI / 4));
  const snappedAngle = octant * (Math.PI / 4);
  const stepR = Math.round(Math.sin(snappedAngle));
  const stepC = Math.round(Math.cos(snappedAngle));

  if (stepR === 0 && stepC === 0) return [start];

  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const cells: GridCoord[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({
      row: start.row + stepR * i,
      col: start.col + stepC * i,
    });
  }
  return cells;
}

function exactStraightLineCells(start: GridCoord, target: GridCoord): GridCoord[] | null {
  const dr = target.row - start.row;
  const dc = target.col - start.col;
  if (dr === 0 && dc === 0) return [start];
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) {
    return null;
  }
  const stepR = dr === 0 ? 0 : dr > 0 ? 1 : -1;
  const stepC = dc === 0 ? 0 : dc > 0 ? 1 : -1;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const cells: GridCoord[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({
      row: start.row + stepR * i,
      col: start.col + stepC * i,
    });
  }
  return cells;
}

function cellsMatchPlacement(cells: GridCoord[], placement: PlacedWord): boolean {
  if (cells.length !== placement.cells.length) return false;
  const forward = cells.every(
    (c, idx) => c.row === placement.cells[idx].row && c.col === placement.cells[idx].col
  );
  if (forward) return true;
  const reversed = cells.every(
    (c, idx) =>
      c.row === placement.cells[placement.cells.length - 1 - idx].row &&
      c.col === placement.cells[placement.cells.length - 1 - idx].col
  );
  return reversed;
}

function defaultCefrForDifficulty(diff: Difficulty): CEFRLevel {
  if (diff === 'Fácil') return 'B1';
  if (diff === 'Intermedio') return 'B2';
  return 'C2';
}

export const SopaLetrasIngles: React.FC<SopaLetrasInglesProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const effectiveSubject: IBSubjectId =
    subjectId === 'todas' || isGameAvailableForSubject('sopa-ingles-ib', subjectId)
      ? subjectId
      : 'ingles-b-ns';

  const [cefrLevel, setCefrLevel] = useState<CEFRLevel>(() => defaultCefrForDifficulty(difficulty));
  const [deckIndex, setDeckIndex] = useState(0);
  const [puzzle, setPuzzle] = useState<GeneratedWordSearch | null>(null);
  const [foundRecords, setFoundRecords] = useState<Record<string, FoundWordRecord>>({});
  const [lastFoundBanner, setLastFoundBanner] = useState<FoundWordRecord | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTarget, setHintTarget] = useState<PlacedWord | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // Selection states (supports both drag and two-tap click)
  const [isDragging, setIsDragging] = useState(false);
  const [dragCells, setDragCells] = useState<GridCoord[]>([]);
  const [tapAnchor, setTapAnchor] = useState<GridCoord | null>(null);
  const dragStartRef = useRef<GridCoord | null>(null);
  const dragCellsRef = useRef<GridCoord[]>([]);

  const decksForCefr = useMemo(
    () => SOPA_INGLES_DECKS.filter((d) => d.cefr === cefrLevel),
    [cefrLevel]
  );
  const activeDeck: WordSearchThemeDeck =
    decksForCefr[deckIndex % decksForCefr.length] || SOPA_INGLES_DECKS[0];

  const gridConfig = useMemo(() => {
    if (difficulty === 'Fácil') {
      return {
        gridSize: 10,
        targetCount: 6,
        allowDiagonal: false,
        allowReverse: false,
        pointsPerWord: 30,
        directionsLabel: 'Horizontal → y Vertical ↓',
      };
    }
    if (difficulty === 'Intermedio') {
      return {
        gridSize: 13,
        targetCount: 8,
        allowDiagonal: true,
        allowReverse: false,
        pointsPerWord: 40,
        directionsLabel: 'Horizontal, Vertical y Diagonales ↘ ↗',
      };
    }
    return {
      gridSize: 16,
      targetCount: 10,
      allowDiagonal: true,
      allowReverse: true,
      pointsPerWord: 50,
      directionsLabel: '8 direcciones (incluye inversas ← ↑ ↙ ↖)',
    };
  }, [difficulty]);

  const difficultySummary = `Tablero ${gridConfig.gridSize}×${gridConfig.gridSize} · ${gridConfig.targetCount} palabras · ${gridConfig.directionsLabel} · Nivel CEFR ${cefrLevel}`;

  // Sync CEFR recommendation when user switches game difficulty
  const handleDifficultySelect = (newDiff: Difficulty) => {
    onDifficultyChange(newDiff);
    setCefrLevel(defaultCefrForDifficulty(newDiff));
    setDeckIndex(0);
  };

  const buildPuzzle = useCallback(() => {
    const generated = generateWordSearchPuzzle({
      entries: activeDeck.words,
      gridSize: gridConfig.gridSize,
      targetCount: gridConfig.targetCount,
      allowDiagonal: gridConfig.allowDiagonal,
      allowReverse: gridConfig.allowReverse,
    });
    setPuzzle(generated);
    setFoundRecords({});
    setLastFoundBanner(null);
    setHintsUsed(0);
    setHintTarget(null);
    setScore(0);
    setIsFinished(false);
    setIsDragging(false);
    setDragCells([]);
    dragCellsRef.current = [];
    setTapAnchor(null);
    dragStartRef.current = null;
  }, [activeDeck, gridConfig]);

  useEffect(() => {
    buildPuzzle();
  }, [buildPuzzle]);

  const cellColorMap = useMemo(() => {
    const map = new Map<string, number>();
    if (!puzzle) return map;
    puzzle.placements.forEach((p) => {
      const rec = foundRecords[p.entry.word];
      if (!rec) return;
      p.cells.forEach((cell) => {
        const key = coordKey(cell.row, cell.col);
        if (!map.has(key)) {
          map.set(key, rec.colorIndex);
        }
      });
    });
    return map;
  }, [puzzle, foundRecords]);

  const activeHighlightSet = useMemo(() => {
    const set = new Set<string>();
    dragCells.forEach((c) => set.add(coordKey(c.row, c.col)));
    if (tapAnchor) {
      set.add(coordKey(tapAnchor.row, tapAnchor.col));
    }
    return set;
  }, [dragCells, tapAnchor]);

  const checkCandidateCells = useCallback(
    (cells: GridCoord[]) => {
      if (!puzzle || cells.length < 3 || isFinished) return false;

      const matchedPlacement = puzzle.placements.find(
        (p) => !foundRecords[p.entry.word] && cellsMatchPlacement(cells, p)
      );

      if (!matchedPlacement) {
        return false;
      }

      const word = matchedPlacement.entry.word;
      const foundCountBefore = Object.keys(foundRecords).length;
      const colorIndex = foundCountBefore % FOUND_CELL_STYLES.length;
      const record: FoundWordRecord = {
        word,
        colorIndex,
        meaningEs: matchedPlacement.entry.meaningEs,
        ibContext: matchedPlacement.entry.ibContext,
        cefr: matchedPlacement.entry.cefr,
      };

      const nextRecords = { ...foundRecords, [word]: record };
      const nextFoundCount = foundCountBefore + 1;
      const wordPoints = gridConfig.pointsPerWord;
      const nextScore = score + wordPoints;

      setFoundRecords(nextRecords);
      setLastFoundBanner(record);
      setScore(nextScore);
      setTapAnchor(null);
      if (hintTarget?.entry.word === word) {
        setHintTarget(null);
      }

      const totalWords = puzzle.placements.length;
      if (nextFoundCount >= totalWords) {
        const hintPenalty = Math.min(nextScore - 20, hintsUsed * 10);
        const finalScore = Math.max(20, nextScore - Math.max(0, hintPenalty));
        const maxScore = totalWords * gridConfig.pointsPerWord;
        setScore(finalScore);
        setIsFinished(true);
        playAudioEffect('victory', soundEnabled);
        try {
          confetti({
            particleCount: 90,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#8FE16B', '#063D35', '#A6E879'],
          });
        } catch {
          // Ignore confetti error
        }
        onComplete(
          finalScore,
          maxScore,
          nextFoundCount,
          totalWords,
          `Sopa de Letras Inglés B (${cefrLevel} · ${difficulty}): ${nextFoundCount}/${totalWords} palabras en "${activeDeck.title}"`,
          { usedHints: hintsUsed > 0 }
        );
      } else {
        playAudioEffect('correct', soundEnabled);
      }
      return true;
    },
    [
      puzzle,
      foundRecords,
      isFinished,
      gridConfig.pointsPerWord,
      score,
      hintsUsed,
      hintTarget,
      soundEnabled,
      onComplete,
      cefrLevel,
      difficulty,
      activeDeck.title,
    ]
  );

  // Global pointerup handler to finish drags cleanly even if pointer leaves cell
  useEffect(() => {
    if (!isDragging) return;
    const handlePointerUp = () => {
      const start = dragStartRef.current;
      const currentDrag = dragCellsRef.current;
      if (currentDrag.length > 1) {
        const matched = checkCandidateCells(currentDrag);
        if (!matched && currentDrag.length >= 3) {
          playAudioEffect('wrong', soundEnabled);
        }
        setTapAnchor(null);
      } else if (start) {
        // Single cell tap: toggle or resolve two-tap line
        if (!tapAnchor) {
          setTapAnchor(start);
          playAudioEffect('click', soundEnabled);
        } else if (tapAnchor.row === start.row && tapAnchor.col === start.col) {
          setTapAnchor(null);
        } else {
          const line = exactStraightLineCells(tapAnchor, start);
          if (line && line.length >= 3) {
            const matched = checkCandidateCells(line);
            if (!matched) {
              playAudioEffect('wrong', soundEnabled);
              setTapAnchor(null);
            }
          } else {
            setTapAnchor(start);
            playAudioEffect('click', soundEnabled);
          }
        }
      }
      setIsDragging(false);
      setDragCells([]);
      dragCellsRef.current = [];
      dragStartRef.current = null;
    };

    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, tapAnchor, checkCandidateCells, soundEnabled]);

  const handleCellPointerDown = (row: number, col: number, e: React.PointerEvent) => {
    e.preventDefault();
    if (isFinished) return;
    const start = { row, col };
    dragStartRef.current = start;
    dragCellsRef.current = [start];
    setIsDragging(true);
    setDragCells([start]);
  };

  const handleGridPointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current || !puzzle) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cellEl = el?.closest('[data-row][data-col]') as HTMLElement | null;
    if (!cellEl) return;
    const row = Number(cellEl.dataset.row);
    const col = Number(cellEl.dataset.col);
    if (Number.isNaN(row) || Number.isNaN(col)) return;
    const snapped = snapLineCells(dragStartRef.current, { row, col }).filter(
      (c) => c.row >= 0 && c.row < puzzle.size && c.col >= 0 && c.col < puzzle.size
    );
    dragCellsRef.current = snapped;
    setDragCells(snapped);
  };

  const handleUseHint = () => {
    if (!puzzle || isFinished) return;
    const remaining = puzzle.placements.filter((p) => !foundRecords[p.entry.word]);
    if (remaining.length === 0) return;
    const target =
      hintTarget && !foundRecords[hintTarget.entry.word]
        ? hintTarget
        : remaining[Math.floor(Math.random() * remaining.length)];
    setHintTarget(target);
    setHintsUsed((h) => h + 1);
    playAudioEffect('click', soundEnabled);
  };

  const handleSwitchDeck = () => {
    setDeckIndex((idx) => (idx + 1) % decksForCefr.length);
    playAudioEffect('click', soundEnabled);
  };

  if (!puzzle) return null;

  const totalWords = puzzle.placements.length;
  const foundCount = Object.keys(foundRecords).length;
  const selectedPreviewWord = dragCells
    .map((c) => puzzle.grid[c.row]?.[c.col] ?? '')
    .join('');

  if (isFinished) {
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <Award className="w-9 h-9 text-[#063D35]" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#063D35]">
            ¡Sopa de Letras {cefrLevel} Completada!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Encontraste y tachaste todas las palabras académicas de{' '}
            <strong className="text-[#063D35]">{activeDeck.title}</strong> ({activeDeck.ibTheme}).
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Puntaje</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{score} pts</span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Palabras</span>
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">
              {foundCount}/{totalWords}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Nivel CEFR</span>
            <span className="text-2xl font-bold text-[#063D35]">{cefrLevel}</span>
          </div>
        </div>

        <div className="p-4 bg-[#EEF6EA]/70 rounded-2xl border border-[#DCE8D8] max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-[#063D35] block mb-2.5">
            Glosario IB Consolidado
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {puzzle.placements.map((p) => (
              <div
                key={p.entry.word}
                className="p-2.5 rounded-xl bg-white border border-[#DCE8D8] text-xs space-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#063D35] line-through decoration-emerald-600 decoration-2">
                    {p.entry.word}
                  </span>
                  <span className="font-semibold text-emerald-700">{p.entry.meaningEs}</span>
                </div>
                <p className="text-[11px] text-[#75817A]">{p.entry.ibContext}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleSwitchDeck}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <Shuffle className="w-4 h-4" />
            <span>Otro Tema ({cefrLevel})</span>
          </button>
          <button
            type="button"
            onClick={buildPuzzle}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nuevo Tablero</span>
          </button>
          <button
            type="button"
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
    <div className="p-4 sm:p-6 md:p-7 space-y-5 text-[#192522]">
      <InGameDifficultyBanner
        subjectId={effectiveSubject}
        onSubjectChange={onSubjectChange}
        allowedSubjects={SOPA_COMPATIBLE_SUBJECTS}
        difficulty={difficulty}
        onDifficultyChange={handleDifficultySelect}
        difficultySummary={difficultySummary}
      />

      {/* CEFR Level + Theme Deck Controls */}
      <div className="rounded-2xl bg-white border border-[#DCE8D8] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#75817A]">
              Nivel de Inglés (CEFR):
            </span>
            {(['B1', 'B2', 'C1', 'C2'] as CEFRLevel[]).map((lvl) => {
              const active = cefrLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setCefrLevel(lvl);
                    setDeckIndex(0);
                    playAudioEffect('click', soundEnabled);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-extrabold border transition-all ${
                    active
                      ? 'bg-[#063D35] text-[#8FE16B] border-[#063D35] shadow-2xs'
                      : 'bg-[#FDFEFD] text-[#063D35] border-[#DCE8D8] hover:bg-[#EEF6EA]'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#75817A]">
            <strong className="text-[#063D35]">{CEFR_LEVEL_META[cefrLevel].title}:</strong>{' '}
            {CEFR_LEVEL_META[cefrLevel].description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] text-xs">
            <span className="text-[#75817A]">Tema IB: </span>
            <strong className="text-[#063D35]">{activeDeck.ibTheme}</strong>
          </div>
          <button
            type="button"
            onClick={handleSwitchDeck}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#DCE8D8] hover:border-[#063D35] text-xs font-bold text-[#063D35] transition-all"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Cambiar tema ({(deckIndex % decksForCefr.length) + 1}/{decksForCefr.length})</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Interactive Grid + Auto-Strikethrough Vocabulary Bank */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Word Search Grid */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE8D8] p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[#063D35]" />
              <span className="font-extrabold text-[#063D35]">{activeDeck.title}</span>
              <span className="text-[#75817A] tabular-nums">
                ({puzzle.size}×{puzzle.size})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#EEF6EA] text-[#063D35] font-bold tabular-nums">
                {foundCount} / {totalWords} tachadas
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#8FE16B]/25 text-[#063D35] font-bold tabular-nums">
                {score} pts
              </span>
            </div>
          </div>

          {/* Selection feedback bar */}
          <div className="min-h-8 px-3 py-1.5 rounded-xl bg-[#FDFEFD] border border-[#EEF6EA] flex items-center justify-between text-xs">
            <span className="text-[#75817A]">
              {selectedPreviewWord.length > 0 ? (
                <>
                  Selección:{' '}
                  <strong className="font-mono tracking-widest text-[#063D35]">
                    {selectedPreviewWord}
                  </strong>
                </>
              ) : tapAnchor ? (
                <>
                  Inicio fijado en{' '}
                  <strong className="text-[#063D35]">
                    fila {tapAnchor.row + 1}, col {tapAnchor.col + 1}
                  </strong>{' '}
                  — toca la última letra de la palabra.
                </>
              ) : (
                'Arrastra sobre las letras (o toca inicio y fin) para encontrar cada término.'
              )}
            </span>
            {tapAnchor && (
              <button
                type="button"
                onClick={() => setTapAnchor(null)}
                className="text-[11px] font-bold text-[#063D35] hover:underline shrink-0 ml-2"
              >
                Cancelar
              </button>
            )}
          </div>

          {/* Responsive Letter Grid */}
          <div
            onPointerMove={handleGridPointerMove}
            className="select-none touch-none w-full mx-auto"
            style={{ maxWidth: puzzle.size <= 10 ? '440px' : puzzle.size <= 13 ? '520px' : '560px' }}
          >
            <div
              className="grid gap-1 sm:gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
              }}
            >
              {puzzle.grid.map((rowArr, rIdx) =>
                rowArr.map((letter, cIdx) => {
                  const key = coordKey(rIdx, cIdx);
                  const isActiveSelection = activeHighlightSet.has(key);
                  const foundColorIdx = cellColorMap.get(key);
                  const isFound = foundColorIdx !== undefined;
                  const isHintStart =
                    hintTarget &&
                    hintTarget.cells[0].row === rIdx &&
                    hintTarget.cells[0].col === cIdx &&
                    !foundRecords[hintTarget.entry.word];

                  let cellClasses =
                    'bg-[#FDFEFD] text-[#192522] border-[#DCE8D8] hover:border-[#063D35]/50 hover:bg-[#EEF6EA]/70';

                  if (isActiveSelection) {
                    cellClasses =
                      'bg-[#063D35] text-[#8FE16B] border-[#063D35] scale-105 shadow-sm z-10';
                  } else if (isFound) {
                    cellClasses = FOUND_CELL_STYLES[foundColorIdx];
                  } else if (isHintStart) {
                    cellClasses =
                      'bg-amber-100 text-amber-950 border-amber-500 ring-2 ring-amber-400';
                  }

                  const textSizeClass =
                    puzzle.size >= 16
                      ? 'text-[11px] sm:text-xs'
                      : puzzle.size >= 13
                      ? 'text-xs sm:text-sm'
                      : 'text-sm sm:text-base';

                  return (
                    <button
                      key={key}
                      type="button"
                      data-row={rIdx}
                      data-col={cIdx}
                      onPointerDown={(e) => handleCellPointerDown(rIdx, cIdx, e)}
                      aria-label={`Letra ${letter}, fila ${rIdx + 1}, columna ${cIdx + 1}`}
                      className={`aspect-square w-full min-w-0 rounded-lg border font-extrabold uppercase flex items-center justify-center transition-transform duration-100 cursor-pointer ${textSizeClass} ${cellClasses}`}
                    >
                      {letter}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Controls underneath grid */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EEF6EA]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUseHint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-900 transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Pista (−10 pts)</span>
              </button>
              <button
                type="button"
                onClick={buildPuzzle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF6EA] hover:bg-[#DCE8D8] border border-[#DCE8D8] text-xs font-bold text-[#063D35] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reordenar tablero</span>
              </button>
            </div>

            <div className="text-[11px] text-[#75817A] flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#063D35]" />
              <span>{gridConfig.directionsLabel}</span>
            </div>
          </div>

          {hintTarget && !foundRecords[hintTarget.entry.word] && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2 animate-fadeIn">
              <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Pista para {hintTarget.entry.word}:</strong> empieza en la celda resaltada (fila{' '}
                {hintTarget.cells[0].row + 1}, columna {hintTarget.cells[0].col + 1}) en dirección{' '}
                <strong>{hintTarget.directionLabel}</strong> · Significado:{' '}
                <em>{hintTarget.entry.meaningEs}</em>.
              </div>
            </div>
          )}

          {lastFoundBanner && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-[#063D35]">{lastFoundBanner.word}</span>{' '}
                <span className="font-semibold text-emerald-800">
                  — {lastFoundBanner.meaningEs}
                </span>
                <p className="text-[11px] text-emerald-900/80 mt-0.5">{lastFoundBanner.ibContext}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Word Bank with Automatic Strikethrough */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE8D8] p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF6EA] pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#063D35]" />
              <h3 className="text-sm font-extrabold text-[#063D35]">
                Banco de Vocabulario ({cefrLevel})
              </h3>
            </div>
            <span className="text-[11px] font-bold text-[#75817A]">
              Tachado automático al acertar
            </span>
          </div>

          <p className="text-xs text-[#75817A] leading-relaxed">{activeDeck.description}</p>

          <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
            {puzzle.placements.map((placement) => {
              const entry = placement.entry;
              const isFound = Boolean(foundRecords[entry.word]);
              const isHinted = hintTarget?.entry.word === entry.word && !isFound;

              return (
                <div
                  key={entry.word}
                  className={`p-3 rounded-2xl border transition-all ${
                    isFound
                      ? 'bg-emerald-50/85 border-emerald-200'
                      : isHinted
                      ? 'bg-amber-50/80 border-amber-300'
                      : 'bg-[#FDFEFD] border-[#DCE8D8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {isFound ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border-2 border-[#DCE8D8] shrink-0" />
                      )}
                      <span
                        className={`text-sm font-extrabold tracking-wide truncate ${
                          isFound
                            ? 'line-through decoration-emerald-700 decoration-2 text-emerald-900/75'
                            : 'text-[#063D35]'
                        }`}
                      >
                        {entry.word}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-bold text-[#75817A] tabular-nums">
                        {entry.word.length} letras
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md border ${
                          CEFR_LEVEL_META[entry.cefr].badgeClass
                        }`}
                      >
                        {entry.cefr}
                      </span>
                    </div>
                  </div>

                  {isFound ? (
                    <div className="mt-1.5 pl-6 text-xs space-y-0.5">
                      <span className="font-bold text-emerald-800 block">{entry.meaningEs}</span>
                      <span className="text-[11px] text-[#75817A] block">{entry.ibContext}</span>
                    </div>
                  ) : (
                    <div className="mt-1 pl-6 text-[11px] text-[#75817A]">
                      <span>Tema: {activeDeck.ibTheme} · Encuentra el término en el tablero</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={onExit}
          className="text-xs text-[#75817A] hover:text-[#192522] transition-colors"
        >
          Salir al Catálogo
        </button>
        <span className="text-[11px] text-[#75817A]">
          Tip: Arrastra en línea recta o toca la primera y última letra de la palabra.
        </span>
      </div>
    </div>
  );
};
