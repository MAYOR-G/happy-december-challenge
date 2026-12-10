import { useCallback, useEffect, useState } from 'react';
import practicalDataJson from '../data/practical-challenges.json';
import { soundEngine } from '../audio/soundEngine';
import type {
  AgeGroupId,
  AppMode,
  OptionKey,
  PersistedChallengeState,
  PracticalChallengesData,
} from '../types/challenge';

const STORAGE_KEY = 'happy-december-challenge-2026-v2';
const practicalData = practicalDataJson as PracticalChallengesData;

function createDefaultState(): PersistedChallengeState {
  return {
    version: 2,
    mode: 'quiz',
    selectedAgeGroup: null,
    soundMuted: false,
    quizProgress: {
      '9-12': {},
      '13-19': {},
    },
    practical: {
      ageGroup: '9-12',
      timerDurationSeconds: practicalData.challenges['9-12'].defaultTimerSeconds,
    },
  };
}

function loadInitialState(): PersistedChallengeState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedChallengeState>;
    if (!parsed || parsed.version !== 2) return fallback;

    const practicalAge: AgeGroupId = parsed.practical?.ageGroup === '13-19' ? '13-19' : '9-12';
    const rawDuration = parsed.practical?.timerDurationSeconds;
    const validDuration =
      typeof rawDuration === 'number' && rawDuration >= 60 && rawDuration <= 3600
        ? rawDuration
        : practicalData.challenges[practicalAge].defaultTimerSeconds;

    return {
      version: 2,
      mode: parsed.mode === 'practical' ? 'practical' : 'quiz',
      selectedAgeGroup:
        parsed.selectedAgeGroup === '9-12' || parsed.selectedAgeGroup === '13-19'
          ? parsed.selectedAgeGroup
          : null,
      soundMuted: Boolean(parsed.soundMuted),
      quizProgress: {
        '9-12': parsed.quizProgress?.['9-12'] ?? {},
        '13-19': parsed.quizProgress?.['13-19'] ?? {},
      },
      practical: {
        ageGroup: practicalAge,
        timerDurationSeconds: validDuration,
      },
    };
  } catch {
    return fallback;
  }
}

export function useChallengeStore() {
  const [state, setState] = useState<PersistedChallengeState>(loadInitialState);

  useEffect(() => {
    soundEngine.setMuted(state.soundMuted);
  }, [state.soundMuted]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [state]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setState(loadInitialState());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setMode = useCallback((mode: AppMode) => {
    soundEngine.play('press');
    setState((prev) => ({ ...prev, mode }));
  }, []);

  const setSelectedAgeGroup = useCallback((selectedAgeGroup: AgeGroupId | null) => {
    soundEngine.play('press');
    setState((prev) => ({ ...prev, selectedAgeGroup }));
  }, []);

  const toggleSoundMuted = useCallback(() => {
    setState((prev) => {
      const nextMuted = !prev.soundMuted;
      soundEngine.setMuted(nextMuted);
      soundEngine.play(nextMuted ? 'toggleOff' : 'toggleOn');
      return { ...prev, soundMuted: nextMuted };
    });
  }, []);

  const recordQuizAnswer = useCallback(
    (ageGroup: AgeGroupId, questionId: number, selectedOption: OptionKey, isCorrect: boolean) => {
      setState((prev) => ({
        ...prev,
        quizProgress: {
          ...prev.quizProgress,
          [ageGroup]: {
            ...prev.quizProgress[ageGroup],
            [questionId]: {
              status: isCorrect ? 'correct' : 'incorrect',
              selectedOption,
              answeredAt: Date.now(),
            },
          },
        },
      }));
    },
    [],
  );

  const setPracticalAgeGroup = useCallback((ageGroup: AgeGroupId) => {
    soundEngine.play('press');
    setState((prev) => ({
      ...prev,
      practical: {
        ageGroup,
        timerDurationSeconds: practicalData.challenges[ageGroup].defaultTimerSeconds,
      },
    }));
  }, []);

  const setTimerDuration = useCallback((seconds: number) => {
    soundEngine.play('press');
    const safeSeconds = Math.min(3600, Math.max(60, Math.round(seconds)));
    setState((prev) => ({
      ...prev,
      practical: {
        ...prev.practical,
        timerDurationSeconds: safeSeconds,
      },
    }));
  }, []);

  const resetActiveQuizBoard = useCallback((ageGroup: AgeGroupId) => {
    soundEngine.play('destructive');
    setState((prev) => ({
      ...prev,
      quizProgress: {
        ...prev.quizProgress,
        [ageGroup]: {},
      },
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    soundEngine.play('destructive');
    setState((prev) => {
      const fresh = createDefaultState();
      return {
        ...fresh,
        soundMuted: prev.soundMuted,
      };
    });
  }, []);

  return {
    state,
    setMode,
    setSelectedAgeGroup,
    toggleSoundMuted,
    recordQuizAnswer,
    setPracticalAgeGroup,
    setTimerDuration,
    resetActiveQuizBoard,
    resetAllProgress,
  };
}
