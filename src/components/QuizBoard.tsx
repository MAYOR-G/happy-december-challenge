import { ArrowLeft, Check, Trophy } from 'lucide-react';
import { TopicIcon } from './TopicIcon';
import type { AgeGroupId, QuizProgressMap, QuizQuestion } from '../types/challenge';

interface QuizBoardProps {
  ageGroup: AgeGroupId;
  questions: QuizQuestion[];
  progress: QuizProgressMap;
  onSwitchAgeGroup: () => void;
  onOpenQuestion: (questionId: number) => void;
}

export function QuizBoard({
  ageGroup,
  questions,
  progress,
  onSwitchAgeGroup,
  onOpenQuestion,
}: QuizBoardProps) {
  const isJunior = ageGroup === '9-12';
  const totalCount = questions.length;
  const completedCount = Object.keys(progress).length;
  const correctCount = Object.values(progress).filter((r) => r.status === 'correct').length;
  const remainingCount = totalCount - completedCount;

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-2.5 sm:px-6 lg:px-8">
      {/* Sub-header Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121D3D] px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onSwitchAgeGroup}
            className="flex items-center gap-2 rounded-xl border border-white/12 bg-[#0B132B] px-3 py-1.5 text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Switch Age Group</span>
          </button>

          <div className="flex items-center gap-2.5">
            <span
              className={`rounded-lg px-2.5 py-0.5 text-xs font-bold sm:text-sm ${
                isJunior
                  ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/35'
                  : 'bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/35'
              }`}
            >
              {isJunior ? 'Ages 9 – 12' : 'Ages 13 – 19'}
            </span>
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              {isJunior ? 'Junior Innovators Board' : 'Teen Innovators Board'}
            </h2>
          </div>
        </div>

        {/* Live Progress */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 text-sm font-semibold">
            <span className="tabular-nums text-white">
              {completedCount} / {totalCount}{' '}
              <span className="font-normal text-slate-300">Played</span>
            </span>
            <span className="flex items-center gap-1.5 tabular-nums text-emerald-300">
              <Trophy className="h-4 w-4" />
              {correctCount} Correct
            </span>
            <span className="hidden tabular-nums text-slate-300 sm:inline">
              {remainingCount} Available
            </span>
          </div>

          <div className="hidden h-2 w-28 overflow-hidden rounded-full bg-[#080F22] md:block">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                isJunior ? 'bg-amber-400' : 'bg-cyan-400'
              }`}
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* 30-Card Numbered Grid (6 cols x 5 rows on desktop) */}
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3 lg:grid-cols-6">
        {questions.map((q) => {
          const result = progress[q.id];
          const isCorrect = result?.status === 'correct';
          const isIncorrect = result?.status === 'incorrect';
          const isUnplayed = !result;
          const isAppQuestion =
            q.part === 'Apps & Icons' || q.part === 'Apps, Categories & Ownership';

          let cardStyle =
            'border-white/14 bg-[#142249] text-white hover:-translate-y-1 hover:border-cyan-400/75 hover:bg-[#1B2D5F]';
          if (isCorrect) {
            cardStyle =
              'border-emerald-500/40 bg-[#0D2B27] text-emerald-100/80 hover:border-emerald-400/70 hover:bg-[#113530]';
          } else if (isIncorrect) {
            cardStyle =
              'border-rose-400/40 bg-[#2A1726] text-rose-100/80 hover:border-rose-300/70 hover:bg-[#351D30]';
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onOpenQuestion(q.id)}
              aria-label={`Question Card ${q.id}: ${
                isCorrect
                  ? 'Answered correctly (click to review)'
                  : isIncorrect
                    ? 'Answered incorrectly (click to review)'
                    : 'Unplayed'
              }`}
              className={`group relative flex min-h-[80px] flex-col items-center justify-center overflow-hidden rounded-2xl border p-2 transition-[transform,background-color,border-color] duration-150 sm:min-h-[84px] lg:min-h-[86px] ${cardStyle}`}
            >
              {/* Subtle top accent bar on unplayed cards */}
              {isUnplayed ? (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-4 top-0 h-[2px] rounded-b-full ${
                    isJunior ? 'bg-amber-400/65' : 'bg-cyan-400/65'
                  }`}
                />
              ) : null}

              {/* Subtle tech/app watermark icon */}
              <TopicIcon
                iconKey={q.iconKey}
                className={`pointer-events-none absolute -bottom-2 -right-2 h-12 w-12 sm:h-14 sm:w-14 ${
                  isUnplayed
                    ? 'text-white/[0.06] group-hover:text-cyan-300/[0.12]'
                    : isCorrect
                      ? 'text-emerald-400/[0.08]'
                      : 'text-rose-300/[0.08]'
                }`}
              />

              {/* Status Badge in Top-Right */}
              {isCorrect ? (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-slate-950"
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              ) : null}

              {isIncorrect ? (
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 top-2.5 flex h-3 w-3 items-center justify-center rounded-full bg-rose-400/25 ring-2 ring-rose-400/60"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                </span>
              ) : null}

              {/* Big Card Number */}
              <span
                className={`font-display relative z-10 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl ${
                  isUnplayed ? 'text-white' : 'opacity-75'
                }`}
              >
                {q.id}
              </span>

              {/* Clean bottom state / topic label */}
              <span
                className={`relative z-10 mt-0.5 text-xs font-medium ${
                  isUnplayed
                    ? 'text-slate-300 group-hover:text-white'
                    : isCorrect
                      ? 'text-emerald-300/85'
                      : 'text-rose-200/80'
                }`}
              >
                {isCorrect ? 'Correct' : isIncorrect ? 'Reviewed' : isAppQuestion ? 'Apps' : 'AI Tech'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
