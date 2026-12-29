import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  XCircle,
} from 'lucide-react';
import {
  QUESTIONS,
  TOPICS,
  type AnswerLetter,
  type Question,
  type TopicId,
} from '../data/questions';
import {
  countAnswered,
  filterQuestions,
  formatFeedbackBody,
  getDisplayedOptions,
  getDisplayLetter,
  getOptionText,
  type AnswersMap,
  type OptionOrdersMap,
} from '../utils/quizLogic';

interface QuizScreenProps {
  traineeName: string;
  activeTopic: TopicId;
  scopedQuestions: Question[];
  currentIndex: number;
  answers: AnswersMap;
  optionOrders: OptionOrdersMap;
  onTopicChange: (topicId: TopicId) => void;
  onSelectAnswer: (questionId: number, letter: AnswerLetter) => void;
  onSelectQuestionIndex: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export function QuizScreen({
  traineeName,
  activeTopic,
  scopedQuestions,
  currentIndex,
  answers,
  optionOrders,
  onTopicChange,
  onSelectAnswer,
  onSelectQuestionIndex,
  onPrev,
  onNext,
  onFinish,
}: QuizScreenProps) {
  const safeIndex = Math.min(
    Math.max(0, currentIndex),
    Math.max(0, scopedQuestions.length - 1),
  );
  const currentQuestion = scopedQuestions[safeIndex];
  if (!currentQuestion) {
    return null;
  }

  const displayedOptions = getDisplayedOptions(currentQuestion, optionOrders);
  const correctDisplayLetter = getDisplayLetter(
    currentQuestion,
    currentQuestion.correctAnswer,
    optionOrders,
  );

  const total = scopedQuestions.length;
  const answeredInScope = countAnswered(scopedQuestions, answers);
  const progressPercent =
    total > 0 ? Math.round((answeredInScope / total) * 100) : 0;

  const selectedAnswer = answers[currentQuestion.id];
  const isAnswered = Boolean(selectedAnswer);
  const isCorrect =
    isAnswered && selectedAnswer === currentQuestion.correctAnswer;
  const isLastQuestion = safeIndex === total - 1;
  const allInScopeAnswered = answeredInScope === total;

  return (
    <main className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-7 animate-panel-enter">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-600">
            {traineeName.trim() ? (
              <>
                Стажёр:{' '}
                <span className="font-semibold text-slate-900">
                  {traineeName.trim()}
                </span>
                <span aria-hidden="true"> · </span>
              </>
            ) : null}
            <span>
              Вопрос{' '}
              <span className="font-semibold tabular-nums text-slate-900">
                {safeIndex + 1}
              </span>{' '}
              из{' '}
              <span className="font-semibold tabular-nums text-slate-900">
                {total}
              </span>
            </span>
          </p>
        </div>
        <p className="text-sm font-medium text-slate-600">
          Отвечено{' '}
          <span className="font-semibold tabular-nums text-sky-800">
            {answeredInScope}
          </span>{' '}
          из{' '}
          <span className="font-semibold tabular-nums text-slate-900">
            {total}
          </span>
          <span aria-hidden="true"> · </span>
          <span className="font-semibold tabular-nums text-teal-800">
            {progressPercent}%
          </span>
        </p>
      </div>

      <div
        className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/90"
        role="progressbar"
        aria-label="Прогресс прохождения блока"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredInScope}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-600 to-teal-500 transition-[width] duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
        <div
          role="group"
          aria-label="Фильтр по темам"
          className="inline-flex items-center gap-1 rounded-xl bg-slate-200/70 p-1"
        >
          {TOPICS.map((topic) => {
            const count = filterQuestions(QUESTIONS, topic.id).length;
            const isActive = activeTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onTopicChange(topic.id)}
                aria-pressed={isActive}
                className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  isActive
                    ? 'bg-white text-sky-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {topic.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="mt-4 grid grid-cols-5 gap-2 sm:flex sm:flex-wrap sm:items-center"
        aria-label="Навигация по вопросам"
      >
        {scopedQuestions.map((question, idx) => {
          const answer = answers[question.id];
          const isCurrent = idx === safeIndex;
          const qCorrect = answer === question.correctAnswer;

          let stateLabel = 'не отвечен';
          let btnClasses =
            'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-800';

          if (answer && qCorrect) {
            stateLabel = 'ответ верный';
            btnClasses =
              'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100';
          } else if (answer && !qCorrect) {
            stateLabel = 'ответ неверный';
            btnClasses =
              'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100';
          }

          if (isCurrent) {
            btnClasses = answer
              ? qCorrect
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-rose-700 bg-rose-700 text-white'
              : 'border-sky-700 bg-sky-700 text-white';
          }

          return (
            <button
              key={question.id}
              type="button"
              onClick={() => onSelectQuestionIndex(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Вопрос ${question.id}: ${stateLabel}`}
              className={`inline-flex h-10 w-full items-center justify-center rounded-lg border px-2 text-sm font-semibold tabular-nums transition-colors sm:w-10 sm:shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 ${btnClasses}`}
            >
              {question.id}
            </button>
          );
        })}
      </div>

      <article
        key={currentQuestion.id}
        className="mt-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7 animate-panel-enter"
      >
        <p className="text-sm font-medium text-sky-700">
          {currentQuestion.topicLabel}
          <span aria-hidden="true" className="mx-2 text-slate-300">
            ·
          </span>
          <span className="text-slate-500">Вопрос №{currentQuestion.id}</span>
        </p>

        <h2 className="mt-2.5 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
          {currentQuestion.question}
        </h2>

        <fieldset className="mt-5" disabled={isAnswered}>
          <legend className="sr-only">
            Выберите один вариант ответа на вопрос {currentQuestion.id}
          </legend>
          <div className="space-y-3">
            {displayedOptions.map((option) => {
              const isSelected = selectedAnswer === option.key;
              const isRightOption =
                option.key === currentQuestion.correctAnswer;

              let rowClasses =
                'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40 cursor-pointer';
              let letterClasses =
                'border-slate-300 bg-slate-50 text-slate-700';

              if (isAnswered) {
                if (isRightOption) {
                  rowClasses =
                    'border-teal-400 bg-teal-50/70 text-teal-950 cursor-default';
                  letterClasses = 'border-teal-600 bg-teal-600 text-white';
                } else if (isSelected && !isRightOption) {
                  rowClasses =
                    'border-rose-300 bg-rose-50/70 text-rose-950 cursor-default';
                  letterClasses = 'border-rose-600 bg-rose-600 text-white';
                } else {
                  rowClasses =
                    'border-slate-200/70 bg-slate-50/50 text-slate-500 cursor-default';
                  letterClasses =
                    'border-slate-200 bg-slate-100 text-slate-400';
                }
              } else if (isSelected) {
                rowClasses =
                  'border-sky-600 bg-sky-50 text-sky-950 cursor-pointer';
                letterClasses = 'border-sky-700 bg-sky-700 text-white';
              }

              return (
                <label
                  key={option.key}
                  className={`flex min-h-[50px] w-full items-start gap-3 rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-600 has-[:focus-visible]:ring-offset-1 ${rowClasses}`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option.key}
                    checked={isSelected}
                    onChange={() =>
                      onSelectAnswer(currentQuestion.id, option.key)
                    }
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold transition-colors ${letterClasses}`}
                  >
                    {option.displayLetter}
                  </span>
                  <span className="flex-1 text-sm leading-relaxed font-medium sm:text-[15px]">
                    {option.text}
                  </span>
                  {isAnswered && isRightOption && (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
                      aria-hidden="true"
                    />
                  )}
                  {isAnswered && isSelected && !isRightOption && (
                    <XCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-rose-700"
                      aria-hidden="true"
                    />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        {isAnswered && (
          <section
            aria-live="polite"
            className={`mt-5 rounded-xl border p-4 animate-feedback-enter ${
              isCorrect
                ? 'border-teal-200 bg-teal-50/75 text-teal-950'
                : 'border-rose-200 bg-rose-50/75 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-teal-700"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="h-5 w-5 shrink-0 text-rose-700"
                  aria-hidden="true"
                />
              )}
              <p className="text-base font-bold">
                {isCorrect
                  ? 'Ответ верный'
                  : `Ответ неверный · Правильный вариант: ${correctDisplayLetter}`}
              </p>
            </div>

            {!isCorrect && (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
                <span className="font-semibold">Правильный ответ:</span>{' '}
                {correctDisplayLetter}){' '}
                {getOptionText(currentQuestion, currentQuestion.correctAnswer)}
              </p>
            )}

            <p className="mt-2 text-sm leading-relaxed text-slate-800">
              {!isCorrect && (
                <span className="font-semibold">Пояснение: </span>
              )}
              {formatFeedbackBody(currentQuestion.feedback, isCorrect)}
            </p>

            <p className="mt-3 border-t border-slate-900/10 pt-2.5 text-xs font-medium text-slate-600">
              Тема вопроса: {currentQuestion.topicLabel}
            </p>
          </section>
        )}

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onPrev}
            disabled={safeIndex === 0}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Назад</span>
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {allInScopeAnswered && !isLastQuestion && (
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
              >
                <ClipboardCheck
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>К результатам</span>
              </button>
            )}

            {isLastQuestion || allInScopeAnswered ? (
              <button
                type="button"
                onClick={isLastQuestion ? onFinish : onNext}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                <span>
                  {isLastQuestion
                    ? 'Посмотреть результат'
                    : 'Следующий вопрос'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                <span>Далее</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}
