import React from 'react';
import { BookOpen, SlidersHorizontal } from 'lucide-react';
import { Difficulty, IBSubjectId } from '../../types';
import { IB_SUBJECTS, getIBSubjectById } from '../../data/ibCurriculum';

interface InGameDifficultyBannerProps {
  subjectId: IBSubjectId;
  onSubjectChange?: (subjectId: IBSubjectId) => void;
  allowedSubjects?: Exclude<IBSubjectId, 'todas'>[];
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  difficultySummary: string;
}

const DIFFICULTIES: Difficulty[] = ['Fácil', 'Intermedio', 'Avanzado'];

export const InGameDifficultyBanner: React.FC<InGameDifficultyBannerProps> = ({
  subjectId,
  onSubjectChange,
  allowedSubjects,
  difficulty,
  onDifficultyChange,
  difficultySummary,
}) => {
  const activeSubject = getIBSubjectById(subjectId);
  const selectableSubjects = allowedSubjects
    ? IB_SUBJECTS.filter((s) => allowedSubjects.includes(s.id))
    : IB_SUBJECTS;

  return (
    <div className="rounded-2xl bg-[#EEF6EA]/80 border border-[#DCE8D8] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      {/* Subject indicator / switcher */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-[#063D35] text-[#8FE16B] flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          {onSubjectChange ? (
            <div className="flex items-center gap-2 flex-wrap">
              <label htmlFor="ingame-subject-select" className="sr-only">
                Asignatura IB activa
              </label>
              <select
                id="ingame-subject-select"
                value={subjectId}
                onChange={(e) => onSubjectChange(e.target.value as IBSubjectId)}
                className="text-xs sm:text-sm font-bold text-[#063D35] bg-white border border-[#DCE8D8] rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#063D35] max-w-full truncate"
              >
                <option value="todas">Todas las asignaturas compatibles (Mixto)</option>
                {selectableSubjects.map((subj) => (
                  <option key={subj.id} value={subj.id}>
                    {subj.shortName} ({subj.level}) · {subj.group}
                  </option>
                ))}
              </select>
              {activeSubject && (
                <span className="text-[11px] font-semibold text-[#75817A] whitespace-nowrap">
                  {activeSubject.group} · Nivel {activeSubject.level}
                </span>
              )}
            </div>
          ) : (
            <div className="text-xs sm:text-sm font-bold text-[#063D35] truncate">
              {activeSubject
                ? `${activeSubject.name} (${activeSubject.level})`
                : 'Todas las asignaturas IB'}
            </div>
          )}
          <p className="text-[11px] text-[#75817A] mt-0.5 truncate">{difficultySummary}</p>
        </div>
      </div>

      {/* In-game Difficulty Selector */}
      <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-[#DCE8D8] self-start lg:self-auto shrink-0">
        <span className="text-[11px] font-semibold text-[#75817A] px-2 flex items-center gap-1 whitespace-nowrap">
          <SlidersHorizontal className="w-3 h-3" />
          <span className="hidden sm:inline">Nivel:</span>
        </span>
        {DIFFICULTIES.map((diff) => {
          const active = difficulty === diff;
          return (
            <button
              key={diff}
              type="button"
              onClick={() => onDifficultyChange(diff)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#063D35] text-[#8FE16B] shadow-2xs'
                  : 'text-[#75817A] hover:text-[#063D35] hover:bg-[#EEF6EA]'
              }`}
            >
              {diff}
            </button>
          );
        })}
      </div>
    </div>
  );
};
