import { LayoutGrid, MonitorPlay, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import thinkUpLogo from '../assets/thinkup-logo.jpg';
import type { AppMode } from '../types/challenge';

interface HeaderBarProps {
  mode: AppMode;
  soundMuted: boolean;
  onModeChange: (mode: AppMode) => void;
  onToggleSound: () => void;
  onOpenResetModal: () => void;
}

export function HeaderBar({
  mode,
  soundMuted,
  onModeChange,
  onToggleSound,
  onOpenResetModal,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B132B]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-8">
        {/* Brand + Event Title */}
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="shrink-0 overflow-hidden rounded-lg bg-white px-2.5 py-1 ring-1 ring-white/15">
            <img
              src={thinkUpLogo}
              alt="ThinkUP Innovation Services"
              className="h-8 w-auto object-contain sm:h-9"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-display truncate text-lg font-bold tracking-tight text-white sm:text-xl">
              hAPPy December Challenge 2026
            </h1>
            <p className="truncate text-xs text-slate-300">
              <span className="font-semibold text-cyan-300">ThinkUP Innovation Services</span>
              <span className="mx-1.5 text-slate-500">·</span>
              <span>Empowering Innovative Minds from Indoors to Industry</span>
            </p>
          </div>
        </div>

        {/* Mode Switcher + Utility Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 lg:shrink-0">
          <nav
            aria-label="Challenge Mode"
            className="flex items-center rounded-xl border border-white/10 bg-[#121D3D] p-1"
          >
            <button
              type="button"
              onClick={() => onModeChange('quiz')}
              aria-pressed={mode === 'quiz'}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors sm:px-3.5 ${
                mode === 'quiz'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Quiz Challenge</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('practical')}
              aria-pressed={mode === 'practical'}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors sm:px-3.5 ${
                mode === 'practical'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
            >
              <MonitorPlay className="h-4 w-4" />
              <span>Practical Challenge</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={!soundMuted}
            aria-label={soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
              soundMuted
                ? 'border-white/10 bg-[#121D3D] text-slate-300 hover:border-white/25 hover:text-white'
                : 'border-cyan-400/40 bg-[#121D3D] text-cyan-200 hover:border-cyan-400/70'
            }`}
          >
            {soundMuted ? (
              <VolumeX className="h-4 w-4 text-slate-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-cyan-300" />
            )}
            <span className="hidden sm:inline">{soundMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenResetModal}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#121D3D] px-3 py-2 text-sm font-semibold text-rose-300 transition-colors hover:border-rose-400/50 hover:bg-[#231629] hover:text-rose-200"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset / Reload</span>
          </button>
        </div>
      </div>
    </header>
  );
}
