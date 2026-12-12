import { useMemo, useState } from 'react';
import questionsJuniorJson from './data/questions-9-12.json';
import questionsTeenJson from './data/questions-13-19.json';
import tieBreakerTeenJson from './data/tiebreaker-13-19.json';
import { soundEngine } from './audio/soundEngine';
import { AgeCategorySelector } from './components/AgeCategorySelector';
import { HeaderBar } from './components/HeaderBar';
import { PracticalWorkspace } from './components/PracticalWorkspace';
import { QuestionModal } from './components/QuestionModal';
import { QuizBoard } from './components/QuizBoard';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { useChallengeStore } from './store/useChallengeStore';
import type { OptionKey, QuizQuestion, TeenBoardDeck } from './types/challenge';

const juniorQuestions = questionsJuniorJson as QuizQuestion[];
const teenQuestions = questionsTeenJson as QuizQuestion[];
const teenTieBreakerQuestions = tieBreakerTeenJson as QuizQuestion[];

export function App() {
  const {
    state,
    setMode,
    setSelectedAgeGroup,
    setTeenBoardDeck,
    toggleSoundMuted,
    recordQuizAnswer,
    recordTieBreakerAnswer,
    setPracticalAgeGroup,
    setTimerDuration,
    resetActiveQuizBoard,
    resetAllProgress,
  } = useChallengeStore();

  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const isTeenTieBreaker =
    state.selectedAgeGroup === '13-19' && state.teenBoardDeck === 'tiebreaker';

  const activeQuestions = useMemo(() => {
    if (state.selectedAgeGroup === '9-12') return juniorQuestions;
    if (state.selectedAgeGroup === '13-19') {
      return state.teenBoardDeck === 'tiebreaker' ? teenTieBreakerQuestions : teenQuestions;
    }
    return [];
  }, [state.selectedAgeGroup, state.teenBoardDeck]);

  const activeProgress = useMemo(() => {
    if (!state.selectedAgeGroup) return {};
    if (isTeenTieBreaker) return state.tieBreakerProgress;
    return state.quizProgress[state.selectedAgeGroup];
  }, [state.selectedAgeGroup, isTeenTieBreaker, state.tieBreakerProgress, state.quizProgress]);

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
    if (isTeenTieBreaker) {
      recordTieBreakerAnswer(activeQuestion.id, selectedOption, isCorrect);
      return;
    }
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

  const handleSwitchTeenDeck = (deck: TeenBoardDeck) => {
    setActiveQuestionId(null);
    setTeenBoardDeck(deck);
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
              juniorTotal={juniorQuestions.length}
              teenProgress={state.quizProgress['13-19']}
              teenTotal={teenQuestions.length}
              tieBreakerProgress={state.tieBreakerProgress}
              tieBreakerTotal={teenTieBreakerQuestions.length}
              onSelectAgeGroup={(group) => setSelectedAgeGroup(group)}
            />
          ) : (
            <QuizBoard
              ageGroup={state.selectedAgeGroup}
              teenDeck={state.teenBoardDeck}
              questions={activeQuestions}
              progress={activeProgress}
              onSwitchAgeGroup={handleSwitchAgeGroup}
              onSwitchTeenDeck={handleSwitchTeenDeck}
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
          key={`${state.selectedAgeGroup}-${isTeenTieBreaker ? 'tb' : 'main'}-${activeQuestion.id}`}
          question={activeQuestion}
          ageGroup={state.selectedAgeGroup}
          isTieBreaker={isTeenTieBreaker}
          existingResult={activeProgress[activeQuestion.id]}
          onSubmitAnswer={handleSubmitQuestionAnswer}
          onClose={handleCloseQuestion}
        />
      ) : null}

      <ResetConfirmModal
        isOpen={isResetModalOpen}
        mode={state.mode}
        activeAgeGroup={state.selectedAgeGroup}
        teenBoardDeck={state.teenBoardDeck}
        juniorCompleted={Object.keys(state.quizProgress['9-12']).length}
        juniorTotal={juniorQuestions.length}
        teenCompleted={Object.keys(state.quizProgress['13-19']).length}
        teenTotal={teenQuestions.length}
        tieBreakerCompleted={Object.keys(state.tieBreakerProgress).length}
        tieBreakerTotal={teenTieBreakerQuestions.length}
        onCancel={() => setIsResetModalOpen(false)}
        onResetActiveBoard={(group, deck) => {
          setActiveQuestionId(null);
          resetActiveQuizBoard(group, deck);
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
