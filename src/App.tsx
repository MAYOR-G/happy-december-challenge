import { useMemo, useState } from 'react';
import questionsJuniorJson from './data/questions-9-12.json';
import questionsTeenJson from './data/questions-13-19.json';
import { soundEngine } from './audio/soundEngine';
import { AgeCategorySelector } from './components/AgeCategorySelector';
import { HeaderBar } from './components/HeaderBar';
import { PracticalWorkspace } from './components/PracticalWorkspace';
import { QuestionModal } from './components/QuestionModal';
import { QuizBoard } from './components/QuizBoard';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { useChallengeStore } from './store/useChallengeStore';
import type { OptionKey, QuizQuestion } from './types/challenge';

const juniorQuestions = questionsJuniorJson as QuizQuestion[];
const teenQuestions = questionsTeenJson as QuizQuestion[];

export function App() {
  const {
    state,
    setMode,
    setSelectedAgeGroup,
    toggleSoundMuted,
    recordQuizAnswer,
    setPracticalAgeGroup,
    setTimerDuration,
    resetActiveQuizBoard,
    resetAllProgress,
  } = useChallengeStore();

  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const activeQuestions = useMemo(() => {
    if (state.selectedAgeGroup === '9-12') return juniorQuestions;
    if (state.selectedAgeGroup === '13-19') return teenQuestions;
    return [];
  }, [state.selectedAgeGroup]);

  const activeQuestion = useMemo(
    () => activeQuestions.find((q) => q.id === activeQuestionId) ?? null,
    [activeQuestions, activeQuestionId],
  );

  const handleOpenQuestion = (questionId: number) => {
    soundEngine.play('cardOpen');
    setActiveQuestionId(questionId);
  };

  const handleCloseQuestion = () => {
    setActiveQuestionId(null);
  };

  const handleSubmitQuestionAnswer = (selectedOption: OptionKey, isCorrect: boolean) => {
    if (!state.selectedAgeGroup || !activeQuestion) return;
    recordQuizAnswer(state.selectedAgeGroup, activeQuestion.id, selectedOption, isCorrect);
  };

  const handleModeSwitch = (nextMode: 'quiz' | 'practical') => {
    setActiveQuestionId(null);
    setMode(nextMode);
  };

  const handleSwitchAgeGroup = () => {
    setActiveQuestionId(null);
    setSelectedAgeGroup(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B132B] text-slate-50">
      <HeaderBar
        mode={state.mode}
        soundMuted={state.soundMuted}
        onModeChange={handleModeSwitch}
        onToggleSound={toggleSoundMuted}
        onOpenResetModal={() => {
          soundEngine.play('press');
          setIsResetModalOpen(true);
        }}
      />

      <main className="flex flex-1 flex-col">
        {state.mode === 'quiz' ? (
          state.selectedAgeGroup === null ? (
            <AgeCategorySelector
              juniorProgress={state.quizProgress['9-12']}
              teenProgress={state.quizProgress['13-19']}
              onSelectAgeGroup={(group) => setSelectedAgeGroup(group)}
            />
          ) : (
            <QuizBoard
              ageGroup={state.selectedAgeGroup}
              questions={activeQuestions}
              progress={state.quizProgress[state.selectedAgeGroup]}
              onSwitchAgeGroup={handleSwitchAgeGroup}
              onOpenQuestion={handleOpenQuestion}
            />
          )
        ) : (
          <PracticalWorkspace
            ageGroup={state.practical.ageGroup}
            timerDurationSeconds={state.practical.timerDurationSeconds}
            onAgeGroupChange={setPracticalAgeGroup}
            onTimerDurationChange={setTimerDuration}
          />
        )}
      </main>

      {state.mode === 'quiz' && state.selectedAgeGroup && activeQuestion ? (
        <QuestionModal
          key={`${state.selectedAgeGroup}-${activeQuestion.id}`}
          question={activeQuestion}
          ageGroup={state.selectedAgeGroup}
          existingResult={state.quizProgress[state.selectedAgeGroup][activeQuestion.id]}
          onSubmitAnswer={handleSubmitQuestionAnswer}
          onClose={handleCloseQuestion}
        />
      ) : null}

      <ResetConfirmModal
        isOpen={isResetModalOpen}
        mode={state.mode}
        activeAgeGroup={state.selectedAgeGroup}
        juniorCompleted={Object.keys(state.quizProgress['9-12']).length}
        teenCompleted={Object.keys(state.quizProgress['13-19']).length}
        onCancel={() => setIsResetModalOpen(false)}
        onResetActiveBoard={(group) => {
          setActiveQuestionId(null);
          resetActiveQuizBoard(group);
        }}
        onResetAll={() => {
          setActiveQuestionId(null);
          resetAllProgress();
        }}
      />
    </div>
  );
}

export default App;
