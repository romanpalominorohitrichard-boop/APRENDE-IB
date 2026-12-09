import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, ArrowRight, RotateCcw, CheckCircle2, XCircle, Lightbulb, Delete, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Difficulty, IBSubjectId, GameCompletionMeta } from '../../types';
import { PALABRAS_CHALLENGES, PalabrasChallenge } from '../../data/palabrasData';
import { playAudioEffect } from '../../utils/audio';
import { InGameDifficultyBanner } from './InGameDifficultyBanner';
import { GameLoadingState } from './GameLoadingState';
import { MathRichText } from '../common/MathRichText';
import { loadNonRepeatingGameItems } from '../../services/gameQuestionEngine';
import { shuffleMcqOptions } from '../../utils/mcqShuffle';

interface PalabrasAccionProps {
  subjectId: IBSubjectId;
  difficulty: Difficulty;
  onSubjectChange: (subjectId: IBSubjectId) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onComplete: (score: number, maxScore: number, correctCount: number, totalCount: number, summary?: string, meta?: GameCompletionMeta) => void;
  onExit: () => void;
  soundEnabled: boolean;
}

interface IBWordChallenge extends PalabrasChallenge {
  subjectId?: Exclude<IBSubjectId, 'todas'>;
}

const IB_PALABRAS_BANK: IBWordChallenge[] = [
  {
    id: 'ibw-1',
    subjectId: 'lengua-a-ns',
    type: 'Adivina la Palabra',
    targetWord: 'ANALEPSIS',
    clue: 'Técnica narrativa de Lengua A (NS) que introduce un recuerdo del pasado rompiendo la cronología lineal.',
    category: 'Lengua A: Literatura (NS)',
    explanation: 'La analepsis o retrospección permite explorar motivaciones pasadas y reconfigurar el tiempo narrativo.',
  },
  {
    id: 'ibw-2',
    subjectId: 'ingles-b-ns',
    type: 'Sinónimos en Contexto',
    targetWord: 'INADVERTENTLY',
    clue: 'Inglés B (NS) · Guía: In the sentence "Algorithmic feeds inadvertently narrow cultural curiosity", what is the best meaning of INADVERTENTLY?',
    category: 'Inglés B (NS) · Paper 2',
    options: ['Deliberately', 'Unintentionally', 'Profitably', 'Reluctantly'],
    correctOptionIndex: 1,
    explanation: 'Guía en español: "Inadvertently" equivale a "sin intención / de forma inadvertida", clave para inferir postura del autor en Paper 2.',
  },
  {
    id: 'ibw-3',
    subjectId: 'historia-ns',
    type: 'Anagrama',
    targetWord: 'PROPAGANDA',
    clue: 'Historia (NS) · Reordena las letras para identificar el recurso estatal que limita la objetividad de una fuente en Prueba 1:',
    category: 'Historia (NS) · OPVL',
    letters: ['G', 'A', 'P', 'R', 'O', 'P', 'A', 'N', 'D', 'A'],
    explanation: 'Identificar el propósito propagandístico es esencial al evaluar Valor y Limitación (OPVL) en Prueba 1.',
  },
  {
    id: 'ibw-4',
    subjectId: 'gestion-nm',
    type: 'Adivina la Palabra',
    targetWord: 'LIQUIDEZ',
    clue: 'Gestión Empresarial (NM) · Capacidad de una empresa para disponer de efectivo y pagar sus deudas a corto plazo.',
    category: 'Gestión Empresarial (NM)',
    explanation: 'Una empresa puede ser rentable y aun así enfrentar crisis de liquidez si su efectivo está atrapado en cuentas por cobrar.',
  },
  {
    id: 'ibw-5',
    subjectId: 'sociedad-digital-nm',
    type: 'Adivina la Palabra',
    targetWord: 'ALGORITMO',
    clue: 'Sociedad Digital (NM) · Conjunto finito de instrucciones computacionales que procesa datos para tomar o sugerir decisiones.',
    category: 'Sociedad Digital (NM)',
    explanation: 'Analizar sesgos, transparencia y poder algorítmico forma el corazón de Sociedad Digital.',
  },
  {
    id: 'ibw-6',
    subjectId: 'biologia-nm',
    type: 'Anagrama',
    targetWord: 'CATALASA',
    clue: 'Biología (NM) · Enzima que acelera la descomposición del peróxido de hidrógeno en agua y oxígeno. Reordena:',
    category: 'Biología (NM) · Tema C',
    letters: ['T', 'A', 'L', 'A', 'S', 'A', 'C', 'A'],
    explanation: 'La catalasa es un modelo clásico de laboratorio IB para estudiar efecto del pH, temperatura y concentración de sustrato.',
  },
  {
    id: 'ibw-7',
    subjectId: 'quimica-nm',
    type: 'Adivina la Palabra',
    targetWord: 'ENTALPIA',
    clue: 'Química (NM) · Magnitud termodinámica (ΔH) que mide el intercambio de calor a presión constante.',
    category: 'Química (NM) · Reactividad 1',
    explanation: 'ΔH < 0 indica reacción exotérmica y ΔH > 0 endotérmica en el cuadernillo de datos IB.',
  },
  {
    id: 'ibw-8',
    subjectId: 'sas-nm',
    type: 'Adivina la Palabra',
    targetWord: 'ALBEDO',
    clue: 'SAS (NM) · Proporción de radiación solar reflejada por una superficie (como el hielo ártico frente al océano oscuro).',
    category: 'SAS (NM) · Tópico 6 Clima',
    explanation: 'La reducción del albedo al derretirse los polos genera un bucle de retroalimentación positiva.',
  },
  {
    id: 'ibw-9',
    subjectId: 'cdes-nm',
    type: 'Adivina la Palabra',
    targetWord: 'HIPOXIA',
    clue: 'CDES (NM) · Disminución de la disponibilidad de oxígeno en los tejidos, típica al entrenar en altitud.',
    category: 'CDES (NM) · Fisiología',
    explanation: 'La hipoxia hipobárica estimula la secreción renal de eritropoyetina (EPO) durante la aclimatación.',
  },
  {
    id: 'ibw-10',
    subjectId: 'mat-aa-nm',
    type: 'Anagrama',
    targetWord: 'LOGARITMO',
    clue: 'Matemáticas AA (NM) · Operación inversa a la exponenciación evaluada frecuentemente en Prueba 1 sin calculadora:',
    category: 'Mat. Análisis y Enfoques',
    letters: ['G', 'A', 'R', 'I', 'T', 'M', 'O', 'L', 'O'],
    explanation: 'Dominar leyes de logaritmos permite resolver ecuaciones exponenciales de forma exacta sin GDC.',
  },
  {
    id: 'ibw-11',
    subjectId: 'artes-visuales-nm',
    type: 'Adivina la Palabra',
    targetWord: 'CURADURIA',
    clue: 'Artes Visuales (NM) · Práctica de seleccionar, organizar espacialmente y redactar textos para una exhibición artística.',
    category: 'Artes Visuales (NM)',
    explanation: 'El montaje curatorial y la intención del artista conforman el 40% de la evaluación de Obras Resueltas.',
  },
];

export const PalabrasAccion: React.FC<PalabrasAccionProps> = ({
  subjectId,
  difficulty,
  onSubjectChange,
  onDifficultyChange,
  onComplete,
  onExit,
  soundEnabled,
}) => {
  const [challenges, setChallenges] = useState<IBWordChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [guessedWord, setGuessedWord] = useState<string>('');
  const [selectedAnagramTiles, setSelectedAnagramTiles] = useState<string[]>([]);
  const [availableAnagramTiles, setAvailableAnagramTiles] = useState<{ id: number; char: string }[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFirstLetterClue, setShowFirstLetterClue] = useState(false);
  const [sessionUsedHints, setSessionUsedHints] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const difficultySummary =
    difficulty === 'Fácil'
      ? '5 términos · pista inicial gratuita · ×1.0'
      : difficulty === 'Intermedio'
      ? '6 términos · pista −5 pts · ×1.15'
      : '7 términos extensos IB · sin pistas · ×1.3';

  const resetQuestionState = useCallback((q?: IBWordChallenge) => {
    if (!q) return;
    setGuessedWord('');
    setSelectedOption(null);
    setShowFirstLetterClue(false);
    setIsAnswered(false);
    setIsCorrect(false);

    if (q.type === 'Anagrama' && q.letters) {
      setAvailableAnagramTiles(q.letters.map((char, id) => ({ id, char })));
      setSelectedAnagramTiles([]);
    }
  }, []);

  const initRound = useCallback(async () => {
    setLoading(true);
    setCurrentIndex(0);
    setScore(0);
    setCorrectCount(0);
    setSessionUsedHints(false);
    setIsFinished(false);

    const subjectItems =
      subjectId === 'todas'
        ? IB_PALABRAS_BANK
        : IB_PALABRAS_BANK.filter((w) => w.subjectId === subjectId);

    const combinedPool: IBWordChallenge[] =
      subjectId === 'todas'
        ? [...IB_PALABRAS_BANK, ...PALABRAS_CHALLENGES]
        : [...subjectItems, ...PALABRAS_CHALLENGES];

    const count = difficulty === 'Fácil' ? 5 : difficulty === 'Intermedio' ? 6 : 7;
    const { items } = await loadNonRepeatingGameItems<IBWordChallenge>({
      gameId: 'palabras-accion',
      subjectId,
      difficulty,
      count,
      localFallbackPool: combinedPool,
    });

    const normalized = items.map((item) => {
      if (Array.isArray(item.options) && item.options.length > 1) {
        const shuffled = shuffleMcqOptions(item.options, Number(item.correctOptionIndex) || 0);
        return {
          ...item,
          options: shuffled.options,
          correctOptionIndex: shuffled.correctIndex,
        };
      }
      return item;
    });

    setChallenges(normalized);
    resetQuestionState(normalized[0]);
    setLoading(false);
  }, [subjectId, difficulty, resetQuestionState]);

  useEffect(() => {
    initRound();
  }, [initRound]);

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

  const currentQ = challenges[currentIndex];
  const totalQuestions = challenges.length;
  const basePts = difficulty === 'Fácil' ? 20 : difficulty === 'Intermedio' ? 25 : 35;

  const verifyWordGuess = (word: string) => {
    setIsAnswered(true);
    const win = word.toUpperCase() === currentQ.targetWord.toUpperCase();
    setIsCorrect(win);
    if (win) {
      const penalty = difficulty === 'Intermedio' && showFirstLetterClue ? 5 : 0;
      setScore((s) => s + Math.max(10, basePts - penalty));
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleVirtualKey = (letter: string) => {
    if (isAnswered) return;
    if (guessedWord.length < currentQ.targetWord.length) {
      const nextWord = guessedWord + letter;
      setGuessedWord(nextWord);
      playAudioEffect('click', soundEnabled);

      if (nextWord.length === currentQ.targetWord.length) {
        verifyWordGuess(nextWord);
      }
    }
  };

  const handleBackspace = () => {
    if (isAnswered || guessedWord.length === 0) return;
    setGuessedWord((w) => w.slice(0, -1));
    playAudioEffect('click', soundEnabled);
  };

  const handleTilePick = (tile: { id: number; char: string }) => {
    if (isAnswered) return;
    const nextSelected = [...selectedAnagramTiles, tile.char];
    setSelectedAnagramTiles(nextSelected);
    setAvailableAnagramTiles((prev) => prev.filter((t) => t.id !== tile.id));
    playAudioEffect('click', soundEnabled);

    if (nextSelected.length === currentQ.targetWord.length) {
      verifyWordGuess(nextSelected.join(''));
    }
  };

  const handleResetAnagram = () => {
    if (isAnswered || !currentQ.letters) return;
    setAvailableAnagramTiles(currentQ.letters.map((char, id) => ({ id, char })));
    setSelectedAnagramTiles([]);
    playAudioEffect('click', soundEnabled);
  };

  const handleOptionSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    const win = idx === currentQ.correctOptionIndex;
    setIsCorrect(win);
    if (win) {
      setScore((s) => s + basePts);
      setCorrectCount((c) => c + 1);
      playAudioEffect('correct', soundEnabled);
    } else {
      playAudioEffect('wrong', soundEnabled);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      resetQuestionState(challenges[nextIdx]);
      playAudioEffect('click', soundEnabled);
    } else {
      setIsFinished(true);
      playAudioEffect('victory', soundEnabled);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#8FE16B', '#063D35', '#A6E879'],
        });
      } catch {
        // Fallback
      }
      const maxScore = totalQuestions * basePts;
      onComplete(
        score,
        maxScore,
        correctCount,
        totalQuestions,
        `Palabras en Acción (${difficulty}): ${correctCount}/${totalQuestions} términos dominados`,
        { usedHints: sessionUsedHints }
      );
    }
  };

  if (isFinished) {
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    return (
      <div className="p-6 md:p-8 space-y-6 text-[#192522]">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF6EA] text-[#063D35] border border-[#DCE8D8]">
            <BookOpen className="w-9 h-9" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#063D35]">
            ¡Maestría Léxica Demostrada!
          </h2>
          <p className="text-sm text-[#75817A] max-w-md mx-auto">
            Completaste los desafíos de vocabulario IB y lingüística en nivel <strong>{difficulty}</strong>.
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
              {correctCount}/{totalQuestions}
            </span>
          </div>
          <div className="p-4 bg-white rounded-xl border border-[#DCE8D8] text-center shadow-xs">
            <span className="text-xs text-[#75817A] block">Efectividad</span>
            <span className="text-2xl font-bold text-[#063D35] tabular-nums">{accuracy}%</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={initRound}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#063D35]/20 bg-white hover:bg-[#EEF6EA] text-[#063D35] font-semibold text-sm transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Jugar otra partida</span>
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

  const KEYBOARD_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ];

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
            {currentQ.type}
          </span>
          <span>·</span>
          <span>{currentQ.category}</span>
          <span>·</span>
          <span>
            {currentIndex + 1} de {totalQuestions}
          </span>
        </div>

        <div className="tabular-nums font-bold text-[#063D35] bg-[#8FE16B]/20 px-3 py-1 rounded-md">
          {score} pts
        </div>
      </div>

      <div className="p-6 md:p-7 bg-white rounded-2xl border border-[#DCE8D8] shadow-xs space-y-5">
        <div className="text-base md:text-lg font-bold text-[#192522] leading-snug">
          <MathRichText text={currentQ.clue} />
        </div>

        {!isAnswered && difficulty !== 'Avanzado' && (currentQ.type === 'Adivina la Palabra' || currentQ.type === 'Anagrama') && (
          <div>
            <button
              type="button"
              onClick={() => {
                setShowFirstLetterClue(true);
                setSessionUsedHints(true);
              }}
              disabled={showFirstLetterClue}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#063D35] hover:underline disabled:opacity-60"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>
                {showFirstLetterClue
                  ? `Pista: empieza con "${currentQ.targetWord[0]}" y termina con "${currentQ.targetWord[currentQ.targetWord.length - 1]}" (${currentQ.targetWord.length} letras)`
                  : `Revelar pista inicial ${difficulty === 'Intermedio' ? '(−5 pts)' : '(Gratis)'}`}
              </span>
            </button>
          </div>
        )}

        {currentQ.type === 'Adivina la Palabra' && (
          <div className="space-y-6 py-2">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: currentQ.targetWord.length }).map((_, i) => {
                const char = guessedWord[i] || '';
                return (
                  <div
                    key={i}
                    className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center font-bold text-xl sm:text-2xl transition-all shadow-xs ${
                      char
                        ? isAnswered
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                            : 'border-rose-400 bg-rose-50 text-rose-950'
                          : 'border-[#063D35] bg-[#EEF6EA] text-[#063D35]'
                        : 'border-[#DCE8D8] bg-white text-gray-300'
                    }`}
                  >
                    {char}
                  </div>
                );
              })}
            </div>

            {!isAnswered && (
              <div className="max-w-md mx-auto space-y-1.5 pt-2">
                {KEYBOARD_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="flex justify-center gap-1">
                    {row.map((k) => (
                      <button
                        key={k}
                        onClick={() => handleVirtualKey(k)}
                        className="w-8 h-10 sm:w-10 sm:h-11 rounded-lg bg-[#F5F7F5] hover:bg-[#8FE16B]/30 active:scale-95 text-[#192522] font-semibold text-xs sm:text-sm border border-[#DCE8D8] transition-all flex items-center justify-center"
                      >
                        {k}
                      </button>
                    ))}
                    {rIdx === 2 && (
                      <button
                        onClick={handleBackspace}
                        className="px-2.5 h-10 sm:h-11 rounded-lg bg-[#F5F7F5] hover:bg-rose-50 text-[#75817A] hover:text-rose-600 font-semibold text-xs border border-[#DCE8D8] transition-all flex items-center justify-center"
                        title="Borrar"
                      >
                        <Delete className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentQ.type === 'Anagrama' && (
          <div className="space-y-6 py-2">
            <div className="flex flex-wrap items-center justify-center gap-2 min-h-14 p-3 bg-[#EEF6EA] rounded-2xl border border-[#DCE8D8]">
              {selectedAnagramTiles.length === 0 ? (
                <span className="text-xs text-[#75817A] italic">Toca las fichas de abajo para formar la palabra</span>
              ) : (
                selectedAnagramTiles.map((char, i) => (
                  <div
                    key={i}
                    className={`w-11 h-12 rounded-xl flex items-center justify-center font-bold text-xl border-2 shadow-xs ${
                      isAnswered
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : 'border-rose-400 bg-rose-50 text-rose-950'
                        : 'border-[#063D35] bg-white text-[#063D35]'
                    }`}
                  >
                    {char}
                  </div>
                ))
              )}
            </div>

            {!isAnswered && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {availableAnagramTiles.map((tile) => (
                    <button
                      key={tile.id}
                      onClick={() => handleTilePick(tile)}
                      className="w-12 h-14 rounded-xl bg-white border-2 border-[#DCE8D8] hover:border-[#8FE16B] hover:bg-[#EEF6EA] text-[#063D35] font-bold text-2xl shadow-xs transition-all active:scale-95"
                    >
                      {tile.char}
                    </button>
                  ))}
                </div>

                <div className="text-center">
                  <button onClick={handleResetAnagram} className="text-xs text-[#75817A] hover:text-[#063D35] underline">
                    Reiniciar fichas
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {(currentQ.type === 'Desafío Ortográfico' || currentQ.type === 'Sinónimos en Contexto') && currentQ.options && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {currentQ.options.map((option, idx) => {
              let btnStyle = 'border-[#E2EBE0] bg-[#FDFEFD] text-[#192522] hover:border-[#8FE16B] hover:bg-[#EEF6EA]/60';
              if (isAnswered) {
                if (idx === currentQ.correctOptionIndex) {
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
                  onClick={() => handleOptionSelect(idx)}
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
                  {isAnswered && idx === currentQ.correctOptionIndex && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  {isAnswered && idx === selectedOption && idx !== currentQ.correctOptionIndex && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {isAnswered && (
          <div className="p-4 rounded-xl bg-[#EEF6EA] border border-[#DCE8D8] space-y-2 animate-fadeIn">
            <div className="flex items-center gap-2 text-[#063D35] font-bold text-xs uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-[#063D35]" />
              <span>
                {isCorrect ? 'Correcto' : `Respuesta esperada: ${currentQ.targetWord}`} · Regla y Contexto
              </span>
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
            <span>{currentIndex + 1 < totalQuestions ? 'Siguiente Palabra' : 'Ver Puntuación'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
