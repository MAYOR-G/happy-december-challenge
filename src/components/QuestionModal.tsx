import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Send,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { TopicIcon } from './TopicIcon';
import type {
  AgeGroupId,
  OptionKey,
  QuestionResult,
  QuizQuestion,
} from '../types/challenge';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

interface QuestionModalProps {
  question: QuizQuestion;
  ageGroup: AgeGroupId;
  isTieBreaker?: boolean;
  existingResult?: QuestionResult;
  onSubmitAnswer: (selectedOption: OptionKey, isCorrect: boolean) => void;
  onClose: () => void;
}

function triggerSuccessConfetti() {
  if (typeof window === 'undefined') return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const colors = ['#10B981', '#F59E0B', '#06B6D4', '#F43F5E', '#FFFFFF'];

  void confetti({
    particleCount: 80,
    spread: 72,
    origin: { y: 0.62 },
    colors,
    zIndex: 90,
  });

  window.setTimeout(() => {
    void confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0.15, y: 0.65 },
      colors,
      zIndex: 90,
    });
    void confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 0.85, y: 0.65 },
      colors,
      zIndex: 90,
    });
  }, 160);
}

export function QuestionModal({
  question,
  ageGroup,
  isTieBreaker = false,
  existingResult,
  onSubmitAnswer,
  onClose,
}: QuestionModalProps) {
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(
    existingResult?.selectedOption ?? null,
  );
  const [submittedResult, setSubmittedResult] = useState<{
    selectedOption: OptionKey;
    isCorrect: boolean;
  } | null>(
    existingResult
      ? {
          selectedOption: existingResult.selectedOption,
          isCorrect: existingResult.status === 'correct',
        }
      : null,
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const isLocked = submittedResult !== null;
  const isJunior = ageGroup === '9-12';

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  const handleSelectOption = (key: OptionKey, index: number) => {
    if (isLocked) return;
    soundEngine.play('pick', { optionIndex: index });
    setSelectedOption(key);
  };

  const handleSubmit = () => {
    if (!selectedOption || isLocked) return;
    const isCorrect = selectedOption === question.correctOption;
    setSubmittedResult({ selectedOption, isCorrect });
    onSubmitAnswer(selectedOption, isCorrect);

    if (isCorrect) {
      soundEngine.play('correct');
      triggerSuccessConfetti();
    } else {
      soundEngine.play('incorrect');
    }
  };

  const handleClose = () => {
    soundEngine.play('cardClose');
    onClose();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }

      if (!isLocked) {
        const upper = e.key.toUpperCase();
        if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') {
          const idx = OPTION_KEYS.indexOf(upper as OptionKey);
          handleSelectOption(upper as OptionKey, idx);
        } else if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
          const idx = Number(e.key) - 1;
          handleSelectOption(OPTION_KEYS[idx], idx);
        } else if (e.key === 'Enter' && selectedOption) {
          e.preventDefault();
          handleSubmit();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#060B18]/92 p-3 sm:p-5 animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-heading"
    >
      <div className="perspective-stage my-auto flex w-full max-w-5xl items-center justify-center">
        <div
          ref={containerRef}
          tabIndex={-1}
          className="animate-card-flip-enter relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-white/14 bg-[#121D3D] p-5 shadow-2xl outline-none sm:p-7"
        >
          {/* Subtle Corner Watermark */}
          <TopicIcon
            iconKey={question.iconKey}
            className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 text-white/[0.035]"
          />

          {/* Header Badges */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display rounded-xl bg-amber-400 px-3.5 py-1 text-base font-bold tabular-nums text-slate-950">
                {question.code ?? `Card #${question.id}`}
              </span>
              {isTieBreaker ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-400/15 px-3 py-1 text-sm font-bold text-amber-200">
                  <Zap className="h-4 w-4 text-amber-300" />
                  <span>Sudden Death / Tie-Breaker</span>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-[#0B132B] px-3 py-1 text-sm font-semibold text-cyan-200">
                <TopicIcon iconKey={question.iconKey} className="h-4 w-4 text-cyan-300" />
                <span>{question.category}</span>
              </span>
              <span
                className={`rounded-xl border bg-[#0B132B] px-3 py-1 text-sm font-semibold ${
                  isJunior
                    ? 'border-amber-400/35 text-amber-200'
                    : 'border-emerald-400/35 text-emerald-200'
                }`}
              >
                {isJunior ? 'Ages 9–12 · Junior Innovators' : 'Ages 13–19 · Teen Innovators'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Return to board"
              className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#0B132B] px-3 py-1.5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>

          {/* Question Stem */}
          <div className="relative z-10 my-4 sm:my-5">
            <h2
              id="question-modal-heading"
              className="font-display max-w-4xl text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl"
            >
              {question.question}
            </h2>
          </div>

          {/* 2x2 Option Grid */}
          <div className="relative z-10 grid grid-cols-1 gap-3 sm:gap-3.5 md:grid-cols-2">
            {OPTION_KEYS.map((key, idx) => {
              const optionText = question.options[key];
              const isSelected = selectedOption === key;
              const isCorrectOption = key === question.correctOption;

              let optionClasses =
                'border-white/12 bg-[#172650] text-slate-100 hover:border-cyan-400/60 hover:bg-[#1C2F63]';
              let badgeClasses = 'bg-[#0B132B] text-cyan-300 border-white/15';

              if (!isLocked && isSelected) {
                optionClasses = 'border-cyan-400 bg-[#153456] text-white ring-2 ring-cyan-400';
                badgeClasses = 'bg-cyan-400 text-slate-950 border-cyan-300';
              } else if (isLocked) {
                if (isCorrectOption) {
                  optionClasses =
                    'border-emerald-400 bg-[#0D342E] text-white ring-2 ring-emerald-400';
                  badgeClasses = 'bg-emerald-400 text-slate-950 border-emerald-300';
                } else if (isSelected && !submittedResult.isCorrect) {
                  optionClasses =
                    'border-rose-400 bg-[#361728] text-rose-100 ring-2 ring-rose-400/80';
                  badgeClasses = 'bg-rose-500 text-white border-rose-400';
                } else {
                  optionClasses = 'border-white/8 bg-[#0E1833] text-slate-400 opacity-65';
                  badgeClasses = 'bg-[#080F22] text-slate-500 border-white/10';
                }
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectOption(key, idx)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-between gap-3.5 rounded-2xl border p-3.5 text-left transition-[transform,background-color,border-color] duration-150 sm:p-4 ${optionClasses} ${
                    isLocked ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg font-bold sm:h-11 sm:w-11 sm:text-xl ${badgeClasses}`}
                    >
                      {key}
                    </span>
                    <span className="text-base font-semibold leading-snug sm:text-lg lg:text-xl">
                      {optionText}
                    </span>
                  </div>

                  {!isLocked && isSelected ? (
                    <span className="shrink-0 rounded-lg bg-cyan-400/20 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                      Selected
                    </span>
                  ) : null}

                  {isLocked && isCorrectOption ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                  ) : null}

                  {isLocked && isSelected && !submittedResult.isCorrect ? (
                    <XCircle className="h-6 w-6 shrink-0 text-rose-400" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Submission Feedback Banner OR Submit Action */}
          <div className="relative z-10 mt-5">
            {submittedResult ? (
              <div className="animate-pop-in space-y-4">
                {submittedResult.isCorrect ? (
                  <div
                    role="status"
                    className="flex flex-col gap-3 rounded-2xl border border-emerald-400/70 bg-[#0D322B] p-4 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-display text-xl font-bold text-emerald-300 sm:text-2xl">
                        Awesome! Correct Answer!
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-white sm:text-base">
                        {question.reinforcingFact}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div
                    role="status"
                    className="flex flex-col gap-3 rounded-2xl border border-amber-400/55 bg-[#261B29] p-4 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
                      <Lightbulb className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-display text-lg font-bold text-amber-200 sm:text-xl">
                        Correct Answer: {question.correctOption} — {question.correctAnswerText}
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-100 sm:text-base">
                        {question.wrongFeedback}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-400 px-6 py-3 text-base font-bold text-slate-950 transition-colors hover:bg-emerald-300 sm:w-auto sm:text-lg"
                  >
                    <ArrowLeft className="h-5 w-5" />
                    <span>Back to Number Board</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-sm font-medium text-slate-300 sm:text-base">
                  {selectedOption
                    ? `Option ${selectedOption} selected — confirm with contestant and submit`
                    : 'Tap an option (A, B, C, or D) to lock in the contestant choice'}
                </p>

                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={handleSubmit}
                  className={`flex w-full items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-base font-bold transition-colors sm:w-auto sm:text-lg ${
                    selectedOption
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      : 'cursor-not-allowed border border-white/10 bg-[#0B132B] text-slate-500'
                  }`}
                >
                  <Send className="h-5 w-5" />
                  <span>Submit Answer</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
