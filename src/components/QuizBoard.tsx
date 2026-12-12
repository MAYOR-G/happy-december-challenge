import { ArrowLeft, Check, Trophy, Zap } from 'lucide-react';
import { TopicIcon } from './TopicIcon';
import type {
  AgeGroupId,
  QuizProgressMap,
  QuizQuestion,
  TeenBoardDeck,
} from '../types/challenge';

interface QuizBoardProps {
  ageGroup: AgeGroupId;
  teenDeck: TeenBoardDeck;
  questions: QuizQuestion[];
  progress: QuizProgressMap;
  onSwitchAgeGroup: () => void;
  onSwitchTeenDeck: (deck: TeenBoardDeck) => void;
  onOpenQuestion: (questionId: number) => void;
}

export function QuizBoard({
  ageGroup,
  teenDeck,
  questions,
  progress,
  onSwitchAgeGroup,
  onSwitchTeenDeck,
  onOpenQuestion,
}: QuizBoardProps) {
  const isJunior = ageGroup === '9-12';
  const isTieBreaker = !isJunior && teenDeck === 'tiebreaker';
  const isFiftyGrid = isJunior && questions.length > 30;
  const totalCount = questions.length;
  const completedCount = Object.keys(progress).length;
  const correctCount = Object.values(progress).filter((r) => r.status === 'correct').length;
  const remainingCount = totalCount - completedCount;

  const gridLayoutClass = isTieBreaker
    ? 'grid-cols-2 gap-3.5 sm:grid-cols-5 sm:gap-4'
    : isFiftyGrid
      ? 'grid-cols-5 gap-2 sm:grid-cols-8 sm:gap-2.5 lg:grid-cols-10'
      : 'grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3 lg:grid-cols-6';

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-2.5 sm:px-6 lg:px-8">
      {/* Sub-header Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121D3D] px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onSwitchAgeGroup}
            className="flex items-center gap-2 rounded-xl border border-white/12 bg-[#0B132B] px-3 py-1.5 text-sm font-semibold text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Switch Age Group</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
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
              {isJunior
                ? 'Junior Innovators Board'
                : isTieBreaker
                  ? 'Teen Innovators · Backup Deck'
                  : 'Teen Innovators Board'}
            </h2>
            {isTieBreaker ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-200 sm:text-sm">
                <Zap className="h-3.5 w-3.5 text-amber-300" />
                <span>Sudden Death / Tie-Breaker</span>
              </span>
            ) : null}
          </div>
        </div>

        {/* Deck Toggle (13-19 only) + Live Progress */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {!isJunior ? (
            isTieBreaker ? (
              <button
                type="button"
                onClick={() => onSwitchTeenDeck('main')}
                className="flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-[#0B132B] px-3.5 py-1.5 text-sm font-bold text-cyan-200 transition-colors hover:bg-cyan-400/15 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Main Board (30)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSwitchTeenDeck('tiebreaker')}
                className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300"
              >
                <Zap className="h-4 w-4" />
                <span>Tie-Breaker Round (10 Backup)</span>
              </button>
            )
          ) : null}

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

          <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-[#080F22] xl:block">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                isTieBreaker || isJunior ? 'bg-amber-400' : 'bg-cyan-400'
              }`}
              style={{ width: `${(completedCount / totalCount) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card Grid: 50-card (10x5), 30-card (6x5), or 10-card Tie-Breaker (5x2) */}
      <div className={`grid ${gridLayoutClass}`}>
        {questions.map((q) => {
          const result = progress[q.id];
          const isCorrect = result?.status === 'correct';
          const isIncorrect = result?.status === 'incorrect';
          const isUnplayed = !result;
          const displayNumber = q.code ?? String(q.id);
          const isAppQuestion =
            q.part === 'Apps & Icons' ||
            q.part === 'Apps, Categories & Ownership' ||
            q.part === 'Apps, Devices & Digital Safety';

          let cardStyle = isTieBreaker
            ? 'border-amber-400/30 bg-[#17213F] text-white hover:-translate-y-1 hover:border-amber-300 hover:bg-[#1E2B52]'
            : 'border-white/14 bg-[#142249] text-white hover:-translate-y-1 hover:border-cyan-400/75 hover:bg-[#1B2D5F]';
          if (isCorrect) {
            cardStyle =
              'border-emerald-500/40 bg-[#0D2B27] text-emerald-100/80 hover:border-emerald-400/70 hover:bg-[#113530]';
          } else if (isIncorrect) {
            cardStyle =
              'border-rose-400/40 bg-[#2A1726] text-rose-100/80 hover:border-rose-300/70 hover:bg-[#351D30]';
          }

          const cardSizeClass = isTieBreaker
            ? 'min-h-[136px] sm:min-h-[168px] lg:min-h-[192px] p-4'
            : isFiftyGrid
              ? 'min-h-[72px] sm:min-h-[80px] lg:min-h-[84px] p-2'
              : 'min-h-[80px] sm:min-h-[84px] lg:min-h-[86px] p-2';

          const numberSizeClass = isTieBreaker
            ? 'text-3xl sm:text-4xl'
            : isFiftyGrid
              ? 'text-2xl sm:text-[1.75rem]'
              : 'text-3xl sm:text-4xl';

          const subLabel = isCorrect
            ? 'Correct'
            : isIncorrect
              ? 'Reviewed'
              : isTieBreaker
                ? q.category
                : isAppQuestion
                  ? 'Apps'
                  : 'AI Tech';

          return (
            <button
              key={displayNumber}
              type="button"
              onClick={() => onOpenQuestion(q.id)}
              aria-label={`Question Card ${displayNumber}: ${
                isCorrect
                  ? 'Answered correctly (click to review)'
                  : isIncorrect
                    ? 'Answered incorrectly (click to review)'
                    : 'Unplayed'
              }`}
              className={`group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border transition-[transform,background-color,border-color] duration-150 ${cardSizeClass} ${cardStyle}`}
            >
              {/* Subtle top accent bar on unplayed cards */}
              {isUnplayed ? (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-3 top-0 h-[2px] rounded-b-full ${
                    isTieBreaker || isJunior ? 'bg-amber-400/70' : 'bg-cyan-400/65'
                  }`}
                />
              ) : null}

              {/* Subtle tech/app watermark icon */}
              <TopicIcon
                iconKey={q.iconKey}
                className={`pointer-events-none absolute -bottom-2 -right-2 ${
                  isFiftyGrid ? 'h-10 w-10 sm:h-11 sm:w-11' : 'h-12 w-12 sm:h-14 sm:w-14'
                } ${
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

              {/* Big Card Number / Code */}
              <span
                className={`font-display relative z-10 font-bold tabular-nums tracking-tight ${numberSizeClass} ${
                  isUnplayed ? 'text-white' : 'opacity-75'
                }`}
              >
                {displayNumber}
              </span>

              {/* Clean bottom state / topic label */}
              <span
                className={`relative z-10 mt-0.5 max-w-full truncate px-1 text-[11px] font-medium sm:text-xs ${
                  isUnplayed
                    ? isTieBreaker
                      ? 'text-amber-200/85 group-hover:text-white'
                      : 'text-slate-300 group-hover:text-white'
                    : isCorrect
                      ? 'text-emerald-300/85'
                      : 'text-rose-200/80'
                }`}
              >
                {subLabel}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
