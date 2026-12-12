import { ArrowRight, Cpu, Rocket, Trophy, Zap } from 'lucide-react';
import type { AgeGroupId, QuizProgressMap } from '../types/challenge';

interface AgeCategorySelectorProps {
  juniorProgress: QuizProgressMap;
  juniorTotal: number;
  teenProgress: QuizProgressMap;
  teenTotal: number;
  tieBreakerProgress: QuizProgressMap;
  tieBreakerTotal: number;
  onSelectAgeGroup: (ageGroup: AgeGroupId) => void;
}

function summarizeProgress(progress: QuizProgressMap) {
  const entries = Object.values(progress);
  const completed = entries.length;
  const correct = entries.filter((e) => e.status === 'correct').length;
  return { completed, correct };
}

export function AgeCategorySelector({
  juniorProgress,
  juniorTotal,
  teenProgress,
  teenTotal,
  tieBreakerProgress,
  tieBreakerTotal,
  onSelectAgeGroup,
}: AgeCategorySelectorProps) {
  const juniorStats = summarizeProgress(juniorProgress);
  const teenStats = summarizeProgress(teenProgress);
  const tieBreakerStats = summarizeProgress(tieBreakerProgress);

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-7 text-center sm:mb-9">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Choose Your Age Category
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-base text-slate-300 sm:text-lg">
          Select an innovator group below to open their live stage quiz board
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Card 1: Ages 9-12 */}
        <button
          type="button"
          onClick={() => onSelectAgeGroup('9-12')}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#121D3D] p-7 text-left transition-[transform,background-color,border-color] duration-200 hover:-translate-y-1 hover:border-amber-400/70 hover:bg-[#17254D] sm:p-8"
        >
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-400 text-slate-950 sm:h-16 sm:w-16">
                <Rocket className="h-8 w-8" />
              </div>
              <span className="rounded-lg border border-amber-400/35 bg-[#0B132B] px-3.5 py-1 text-sm font-semibold text-amber-300">
                Ages 9 – 12
              </span>
            </div>

            <h3 className="font-display mt-6 text-2xl font-bold text-white sm:text-3xl">
              Junior Innovators
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-300">
              App icons, everyday digital tools, safe downloading habits, and friendly AI
              foundations across {juniorTotal} stage cards.
            </p>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-2xl font-bold tabular-nums text-white">
                  {juniorStats.completed} / {juniorTotal} Completed
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-emerald-300">
                  <Trophy className="h-4 w-4" />
                  <span>{juniorStats.correct} Correct Answers</span>
                </div>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-slate-950 transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#080F22]">
              <div
                className="h-full rounded-full bg-amber-400 transition-[width] duration-300"
                style={{ width: `${(juniorStats.completed / juniorTotal) * 100}%` }}
              />
            </div>
          </div>
        </button>

        {/* Card 2: Ages 13-19 */}
        <button
          type="button"
          onClick={() => onSelectAgeGroup('13-19')}
          className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-[#121D3D] p-7 text-left transition-[transform,background-color,border-color] duration-200 hover:-translate-y-1 hover:border-cyan-400/70 hover:bg-[#17254D] sm:p-8"
        >
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 sm:h-16 sm:w-16">
                <Cpu className="h-8 w-8" />
              </div>
              <span className="rounded-lg border border-cyan-400/35 bg-[#0B132B] px-3.5 py-1 text-sm font-semibold text-cyan-300">
                Ages 13 – 19
              </span>
            </div>

            <h3 className="font-display mt-6 text-2xl font-bold text-white sm:text-3xl">
              Teen Innovators
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-300">
              Platform ownership, productivity ecosystems, prompt engineering, AI ethics, plus a{' '}
              {tieBreakerTotal}-card tie-breaker backup deck.
            </p>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-2xl font-bold tabular-nums text-white">
                  {teenStats.completed} / {teenTotal} Completed
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium">
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <Trophy className="h-4 w-4" />
                    <span>{teenStats.correct} Correct Answers</span>
                  </span>
                  {tieBreakerStats.completed > 0 ? (
                    <span className="flex items-center gap-1 text-amber-300">
                      <Zap className="h-3.5 w-3.5" />
                      <span>
                        {tieBreakerStats.completed} / {tieBreakerTotal} Tie-Breaker
                      </span>
                    </span>
                  ) : null}
                </div>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#080F22]">
              <div
                className="h-full rounded-full bg-cyan-400 transition-[width] duration-300"
                style={{ width: `${(teenStats.completed / teenTotal) * 100}%` }}
              />
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}
