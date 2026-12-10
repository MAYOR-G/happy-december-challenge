import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Globe,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import practicalDataJson from '../data/practical-challenges.json';
import { soundEngine } from '../audio/soundEngine';
import type { AgeGroupId, PracticalChallengesData } from '../types/challenge';

const practicalData = practicalDataJson as PracticalChallengesData;

interface PracticalWorkspaceProps {
  ageGroup: AgeGroupId;
  timerDurationSeconds: number;
  onAgeGroupChange: (ageGroup: AgeGroupId) => void;
  onTimerDurationChange: (seconds: number) => void;
}

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PracticalWorkspace({
  ageGroup,
  timerDurationSeconds,
  onAgeGroupChange,
  onTimerDurationChange,
}: PracticalWorkspaceProps) {
  const challenge = practicalData.challenges[ageGroup];
  const isJunior = ageGroup === '9-12';

  const [secondsLeft, setSecondsLeft] = useState<number>(timerDurationSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>(
    String(Math.round(timerDurationSeconds / 60)),
  );

  useEffect(() => {
    setIsRunning(false);
    setSecondsLeft(timerDurationSeconds);
    setCustomMinutesInput(String(Math.round(timerDurationSeconds / 60)));
  }, [timerDurationSeconds]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setIsRunning(false);
          soundEngine.play('timerFinish');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(timerDurationSeconds);
      setIsRunning(true);
      soundEngine.play('toggleOn');
      return;
    }
    const next = !isRunning;
    setIsRunning(next);
    soundEngine.play(next ? 'toggleOn' : 'toggleOff');
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(timerDurationSeconds);
    soundEngine.play('press');
  };

  const handleApplyCustomMinutes = () => {
    const parsed = Number(customMinutesInput);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const clampedMins = Math.min(60, Math.max(1, Math.round(parsed)));
    setCustomMinutesInput(String(clampedMins));
    onTimerDurationChange(clampedMins * 60);
  };

  const isLowTime = secondsLeft > 0 && secondsLeft <= 60;
  const isFinished = secondsLeft === 0;

  let statusLabel = 'Ready on stage';
  let statusColor = 'text-slate-300';
  if (isFinished) {
    statusLabel = 'Time is up — hands off keyboards';
    statusColor = 'text-rose-300';
  } else if (isLowTime && isRunning) {
    statusLabel = 'Final minute — wrap up your prompt';
    statusColor = 'text-amber-300';
  } else if (isRunning) {
    statusLabel = 'Challenge in progress';
    statusColor = 'text-emerald-300';
  }

  return (
    <section className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-4 sm:px-6 lg:px-8">
      {/* Top Age Category Track Switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121D3D] p-2.5 sm:px-4">
        <div
          className="flex flex-wrap items-center gap-2.5"
          role="group"
          aria-label="Practical Challenge Category"
        >
          <button
            type="button"
            onClick={() => onAgeGroupChange('9-12')}
            aria-pressed={isJunior}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors sm:text-base ${
              isJunior
                ? 'bg-amber-400 text-slate-950'
                : 'border border-white/12 bg-[#0B132B] text-slate-200 hover:border-amber-400/50 hover:text-white'
            }`}
          >
            <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>Ages 9 – 12 · AI Image Creation</span>
          </button>

          <button
            type="button"
            onClick={() => onAgeGroupChange('13-19')}
            aria-pressed={!isJunior}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors sm:text-base ${
              !isJunior
                ? 'bg-cyan-400 text-slate-950'
                : 'border border-white/12 bg-[#0B132B] text-slate-200 hover:border-cyan-400/50 hover:text-white'
            }`}
          >
            <Globe className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>Ages 13 – 19 · Single-Page Website</span>
          </button>
        </div>

        <p className="text-sm font-medium text-slate-300">Presenter Stage Display</p>
      </div>

      {/* Main Presenter Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 7/12: Active Practical Challenge Brief */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#121D3D] p-5 sm:p-6 lg:col-span-7">
          <div>
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-slate-950 ${
                  isJunior ? 'bg-amber-400' : 'bg-cyan-400'
                }`}
              >
                {isJunior ? <ImageIcon className="h-5 w-5" /> : <Globe className="h-5 w-5" />}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-300">
                  {challenge.ageLabel} · {challenge.groupName}
                </div>
                <div
                  className={`text-sm font-bold ${
                    isJunior ? 'text-amber-300' : 'text-cyan-300'
                  }`}
                >
                  {challenge.trackTitle}
                </div>
              </div>
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {challenge.headline}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-200 sm:text-lg">
              {challenge.brief}
            </p>
            <p className="mt-1.5 text-sm text-slate-300 sm:text-base">{challenge.goalNote}</p>

            {/* 4 Clean Prompting Checklist Points */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {challenge.focusPoints.map((point) => (
                <div
                  key={point.title}
                  className="rounded-xl border border-white/10 bg-[#0B132B] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        isJunior ? 'text-amber-300' : 'text-cyan-300'
                      }`}
                    />
                    <h3 className="font-display text-base font-bold text-white">{point.title}</h3>
                  </div>
                  <p className="mt-1 text-sm leading-snug text-slate-300">{point.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-3 text-sm font-medium text-slate-300">
            {challenge.stageNote}
          </div>
        </div>

        {/* Right 5/12: Stage Countdown Clock */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#121D3D] p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#0B132B] text-cyan-300">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Stage Countdown
                </h3>
                <p className="text-xs text-slate-300 sm:text-sm">
                  Select duration or set custom minutes
                </p>
              </div>
            </div>

            {/* Duration Presets & Custom Input */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {practicalData.timerPresetsSeconds.map((preset) => {
                const mins = Math.round(preset / 60);
                const isActive = timerDurationSeconds === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onTimerDurationChange(preset)}
                    className={`rounded-xl px-3 py-1.5 text-sm font-bold tabular-nums transition-colors ${
                      isActive
                        ? 'bg-cyan-400 text-slate-950'
                        : 'border border-white/12 bg-[#0B132B] text-slate-200 hover:border-cyan-400/50'
                    }`}
                  >
                    {mins}:00
                  </button>
                );
              })}

              <div className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0B132B] px-2.5 py-1">
                <label htmlFor="custom-timer-mins" className="text-xs font-semibold text-slate-400">
                  Min
                </label>
                <input
                  id="custom-timer-mins"
                  type="number"
                  min={1}
                  max={60}
                  value={customMinutesInput}
                  onChange={(e) => setCustomMinutesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleApplyCustomMinutes();
                  }}
                  className="w-12 bg-transparent text-center text-sm font-bold tabular-nums text-white outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCustomMinutes}
                  className="rounded-lg bg-white/10 px-2 py-0.5 text-xs font-bold text-cyan-200 hover:bg-white/20"
                >
                  Set
                </button>
              </div>
            </div>

            {/* Giant Countdown Display */}
            <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#080F22] px-6 py-7 text-center">
              <div
                aria-live="off"
                className={`font-display text-6xl font-bold tabular-nums tracking-tight sm:text-[4.25rem] ${
                  isFinished
                    ? 'text-rose-400'
                    : isLowTime
                      ? 'text-amber-300'
                      : 'text-white'
                }`}
              >
                {formatTime(secondsLeft)}
              </div>
              <p className={`mt-2 text-sm font-semibold sm:text-base ${statusColor}`}>
                {statusLabel}
              </p>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleToggleTimer}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold transition-colors sm:text-lg ${
                isRunning
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
              }`}
            >
              {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              <span>{isFinished ? 'Restart Timer' : isRunning ? 'Pause' : 'Start Timer'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetTimer}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/14 bg-[#0B132B] px-5 py-3 text-base font-semibold text-slate-200 transition-colors hover:border-white/25 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
