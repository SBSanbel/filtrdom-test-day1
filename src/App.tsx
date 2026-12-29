import { useEffect, useMemo, useState } from 'react';
import { QUESTIONS, type AnswerLetter, type TopicId } from './data/questions';
import { Header } from './components/Header';
import { StartScreen } from './components/StartScreen';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import {
  calculateQuizResult,
  clearPersistedState,
  countAnswered,
  createShuffledOptionOrders,
  filterQuestions,
  findNextUnansweredIndex,
  loadPersistedState,
  savePersistedState,
  type AnswersMap,
  type AppScreen,
  type OptionOrdersMap,
} from './utils/quizLogic';

function getInitialState() {
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const queryName = params.get('name')?.trim() ?? '';

  const saved = loadPersistedState();
  if (saved && !autostart) {
    return saved;
  }

  return {
    traineeName: queryName || saved?.traineeName || '',
    screen: (autostart ? 'quiz' : 'start') as AppScreen,
    activeTopic: 'all' as TopicId,
    currentQuestionId: QUESTIONS[0].id,
    answers: {} as AnswersMap,
    optionOrders: createShuffledOptionOrders(QUESTIONS),
    completedAt: null as string | null,
  };
}

export default function App() {
  const initial = useMemo(() => getInitialState(), []);

  const [traineeName, setTraineeName] = useState(initial.traineeName);
  const [nameError, setNameError] = useState('');
  const [screen, setScreen] = useState<AppScreen>(initial.screen);
  const [activeTopic, setActiveTopic] = useState<TopicId>(initial.activeTopic);
  const [currentQuestionId, setCurrentQuestionId] = useState<number>(
    initial.currentQuestionId,
  );
  const [answers, setAnswers] = useState<AnswersMap>(initial.answers);
  const [optionOrders, setOptionOrders] = useState<OptionOrdersMap>(
    initial.optionOrders,
  );
  const [completedAt, setCompletedAt] = useState<string | null>(
    initial.completedAt,
  );

  const scopedQuestions = useMemo(
    () => filterQuestions(QUESTIONS, activeTopic),
    [activeTopic],
  );

  const currentIndex = useMemo(() => {
    const idx = scopedQuestions.findIndex((q) => q.id === currentQuestionId);
    return idx >= 0 ? idx : 0;
  }, [scopedQuestions, currentQuestionId]);

  const totalAnswered = useMemo(
    () => countAnswered(QUESTIONS, answers),
    [answers],
  );

  const quizResult = useMemo(
    () => calculateQuizResult(QUESTIONS, answers, activeTopic, optionOrders),
    [answers, activeTopic, optionOrders],
  );

  useEffect(() => {
    savePersistedState({
      traineeName,
      screen,
      activeTopic,
      currentQuestionId,
      answers,
      optionOrders,
      completedAt,
    });
  }, [
    traineeName,
    screen,
    activeTopic,
    currentQuestionId,
    answers,
    optionOrders,
    completedAt,
  ]);

  const validateName = (): boolean => {
    if (!traineeName.trim()) {
      setNameError('Введите имя и фамилию стажёра перед началом теста.');
      const input = document.getElementById('trainee-name-input');
      input?.focus();
      return false;
    }
    setNameError('');
    return true;
  };

  const handleStartFresh = () => {
    if (!validateName()) {
      return;
    }
    const targetQuestions = filterQuestions(QUESTIONS, activeTopic);
    setAnswers({});
    setOptionOrders(createShuffledOptionOrders(QUESTIONS));
    setCompletedAt(null);
    setCurrentQuestionId(targetQuestions[0]?.id ?? QUESTIONS[0].id);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueQuiz = () => {
    if (!validateName()) {
      return;
    }
    const targetQuestions = filterQuestions(QUESTIONS, activeTopic);
    const nextIdx = findNextUnansweredIndex(targetQuestions, answers, -1);
    const fallbackIdx = nextIdx >= 0 ? nextIdx : 0;
    setCurrentQuestionId(targetQuestions[fallbackIdx]?.id ?? QUESTIONS[0].id);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    clearPersistedState();
    setAnswers({});
    setOptionOrders(createShuffledOptionOrders(QUESTIONS));
    setCompletedAt(null);
    setNameError('');
    setCurrentQuestionId(filterQuestions(QUESTIONS, activeTopic)[0]?.id ?? 1);
    setScreen('start');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTopicChange = (topicId: TopicId) => {
    setActiveTopic(topicId);
    const targetQuestions = filterQuestions(QUESTIONS, topicId);
    const stillVisible = targetQuestions.some((q) => q.id === currentQuestionId);
    if (!stillVisible) {
      const nextIdx = findNextUnansweredIndex(targetQuestions, answers, -1);
      const nextQuestion =
        targetQuestions[nextIdx >= 0 ? nextIdx : 0] ?? targetQuestions[0];
      if (nextQuestion) {
        setCurrentQuestionId(nextQuestion.id);
      }
    }
  };

  const handleSelectAnswer = (questionId: number, letter: AnswerLetter) => {
    setAnswers((prev) => {
      if (prev[questionId]) {
        return prev;
      }
      return { ...prev, [questionId]: letter };
    });
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentQuestionId(scopedQuestions[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < scopedQuestions.length - 1) {
      setCurrentQuestionId(scopedQuestions[currentIndex + 1].id);
      return;
    }
    const nextUnanswered = findNextUnansweredIndex(
      scopedQuestions,
      answers,
      currentIndex,
    );
    if (nextUnanswered >= 0) {
      setCurrentQuestionId(scopedQuestions[nextUnanswered].id);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setCompletedAt(new Date().toISOString());
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReviewQuestion = (questionId: number) => {
    setCurrentQuestionId(questionId);
    setScreen('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (target: AppScreen) => {
    if (target === 'start') {
      setScreen('start');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target === 'quiz') {
      if (totalAnswered > 0 || traineeName.trim()) {
        setScreen('quiz');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (target === 'results') {
      if (totalAnswered > 0) {
        if (!completedAt) {
          setCompletedAt(new Date().toISOString());
        }
        setScreen('results');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleHeaderPrimary = () => {
    if (screen === 'start') {
      handleStartFresh();
    } else if (screen === 'quiz') {
      handleFinish();
    } else {
      handleRestart();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-slate-900">
      <Header
        screen={screen}
        canOpenQuiz={totalAnswered > 0 || Boolean(traineeName.trim())}
        canOpenResults={totalAnswered > 0}
        onNavigate={handleNavigate}
        onPrimaryAction={handleHeaderPrimary}
      />

      <div className="flex-1">
        {screen === 'start' && (
          <StartScreen
            traineeName={traineeName}
            activeTopic={activeTopic}
            nameError={nameError}
            answeredCount={totalAnswered}
            onNameChange={(val) => {
              setTraineeName(val);
              if (nameError && val.trim()) {
                setNameError('');
              }
            }}
            onTopicChange={handleTopicChange}
            onStart={handleStartFresh}
            onContinue={handleContinueQuiz}
            onRestart={handleRestart}
          />
        )}

        {screen === 'quiz' && (
          <QuizScreen
            traineeName={traineeName}
            activeTopic={activeTopic}
            scopedQuestions={scopedQuestions}
            currentIndex={currentIndex}
            answers={answers}
            optionOrders={optionOrders}
            onTopicChange={handleTopicChange}
            onSelectAnswer={handleSelectAnswer}
            onSelectQuestionIndex={(idx) => {
              const target = scopedQuestions[idx];
              if (target) {
                setCurrentQuestionId(target.id);
              }
            }}
            onPrev={handlePrev}
            onNext={handleNext}
            onFinish={handleFinish}
          />
        )}

        {screen === 'results' && (
          <ResultsScreen
            traineeName={traineeName}
            result={quizResult}
            completedAt={completedAt}
            optionOrders={optionOrders}
            onRestart={handleRestart}
            onReviewQuestion={handleReviewQuestion}
            onSwitchToAllQuestions={() => {
              setActiveTopic('all');
              setCompletedAt(new Date().toISOString());
            }}
          />
        )}
      </div>

      <footer className="mt-auto border-t border-slate-200/80 bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>FiltrDom · Внутреннее обучение стажёров</span>
          <span>День 1 · Аттестация по базовой памятке</span>
        </div>
      </footer>
    </div>
  );
}
