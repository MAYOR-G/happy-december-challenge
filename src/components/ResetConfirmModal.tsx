import { useEffect, useRef } from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import type { AgeGroupId, AppMode, TeenBoardDeck } from '../types/challenge';

interface ResetConfirmModalProps {
  isOpen: boolean;
  mode: AppMode;
  activeAgeGroup: AgeGroupId | null;
  teenBoardDeck: TeenBoardDeck;
  juniorCompleted: number;
  juniorTotal: number;
  teenCompleted: number;
  teenTotal: number;
  tieBreakerCompleted: number;
  tieBreakerTotal: number;
  onCancel: () => void;
  onResetActiveBoard: (ageGroup: AgeGroupId, deck: TeenBoardDeck) => void;
  onResetAll: () => void;
}

export function ResetConfirmModal({
  isOpen,
  mode,
  activeAgeGroup,
  teenBoardDeck,
  juniorCompleted,
  juniorTotal,
  teenCompleted,
  teenTotal,
  tieBreakerCompleted,
  tieBreakerTotal,
  onCancel,
  onResetActiveBoard,
  onResetAll,
}: ResetConfirmModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    cancelBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const isTeenTieBreaker = activeAgeGroup === '13-19' && teenBoardDeck === 'tiebreaker';
  const activeBoardCount =
    activeAgeGroup === '9-12'
      ? juniorCompleted
      : isTeenTieBreaker
        ? tieBreakerCompleted
        : activeAgeGroup === '13-19'
          ? teenCompleted
          : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B18]/85 p-4 animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/14 bg-[#121D3D] p-6 shadow-2xl sm:p-7 animate-pop-in">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 ring-1 ring-rose-400/35">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="reset-dialog-title" className="font-display text-2xl font-bold text-white">
                Reset Event Board
              </h2>
              <p className="text-sm text-slate-300">
                Clear completed cards to start a fresh round.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-white/10 bg-[#0B132B] p-4 text-center">
          <div>
            <div className="text-xs font-semibold text-slate-400">Ages 9–12</div>
            <div className="font-display mt-1 text-xl font-bold tabular-nums text-amber-300">
              {juniorCompleted} / {juniorTotal}
            </div>
          </div>
          <div className="border-x border-white/10">
            <div className="text-xs font-semibold text-slate-400">Ages 13–19</div>
            <div className="font-display mt-1 text-xl font-bold tabular-nums text-cyan-300">
              {teenCompleted} / {teenTotal}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400">Tie-Breaker</div>
            <div className="font-display mt-1 text-xl font-bold tabular-nums text-amber-200">
              {tieBreakerCompleted} / {tieBreakerTotal}
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Resetting clears saved card completions from browser storage. Sound preferences are kept.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          {mode === 'quiz' && activeAgeGroup && activeBoardCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                onResetActiveBoard(activeAgeGroup, isTeenTieBreaker ? 'tiebreaker' : 'main');
                onCancel();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-[#0B132B] px-5 py-3 text-base font-semibold text-amber-200 transition-colors hover:bg-amber-400/15 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span>
                {isTeenTieBreaker
                  ? `Reset Only Tie-Breaker Deck (${activeBoardCount} played)`
                  : `Reset Only Ages ${activeAgeGroup === '9-12' ? '9–12' : '13–19'} Board (${activeBoardCount} played)`}
              </span>
            </button>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl border border-white/14 bg-[#0B132B] px-5 py-3 text-base font-semibold text-slate-100 transition-colors hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAll();
                onCancel();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-base font-bold text-white transition-colors hover:bg-rose-400"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset All Boards</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
