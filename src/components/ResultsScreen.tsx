import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  buildOwnerReport,
  formatReportDate,
  getDisplayLetter,
  getOptionText,
  type OptionOrdersMap,
  type QuizResult,
} from '../utils/quizLogic';

interface ResultsScreenProps {
  traineeName: string;
  result: QuizResult;
  completedAt: string | null;
  optionOrders: OptionOrdersMap;
  onRestart: () => void;
  onReviewQuestion: (questionId: number) => void;
  onSwitchToAllQuestions: () => void;
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ResultsScreen({
  traineeName,
  result,
  completedAt,
  optionOrders,
  onRestart,
  onReviewQuestion,
  onSwitchToAllQuestions,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [showReportPreview, setShowReportPreview] = useState(false);

  const reportText = useMemo(
    () =>
      buildOwnerReport({
        traineeName,
        result,
        completedAt,
        optionOrders,
      }),
    [traineeName, result, completedAt, optionOrders],
  );

  const dateText = useMemo(() => formatReportDate(completedAt), [completedAt]);

  const handleCopy = async () => {
    setCopyFailed(false);
    const success = await copyTextWithFallback(reportText);
    if (success) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } else {
      setCopyFailed(true);
      setShowReportPreview(true);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 animate-panel-enter">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-sky-700">
              Итог аттестации · День 1 · {result.scopeLabel}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {traineeName.trim() || 'Стажёр'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Дата: {dateText}
              <span aria-hidden="true"> · </span>
              Отвечено {result.answeredCount} из {result.total}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-4xl font-extrabold tabular-nums tracking-tight text-slate-900 sm:text-5xl">
              {result.percentage}%
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600">
              <span className="font-bold tabular-nums text-slate-900">
                {result.correctCount}
              </span>{' '}
              из{' '}
              <span className="font-bold tabular-nums text-slate-900">
                {result.total}
              </span>{' '}
              правильно
            </p>
          </div>
        </div>

        <div
          className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${
            result.allCorrect
              ? 'border-teal-200 bg-teal-50/75 text-teal-950'
              : 'border-amber-200 bg-amber-50/75 text-amber-950'
          }`}
        >
          {result.allCorrect ? (
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
              aria-hidden="true"
            />
          )}
          <div>
            <p className="text-sm font-bold">
              {result.allCorrect
                ? 'Все вопросы усвоены'
                : 'Есть вопросы для разбора'}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
              {result.allCorrect
                ? 'Можно скопировать отчёт и сдать итог Дня 1 владельцу компании.'
                : 'Изучите список ошибок ниже и разберите темы перед сдачей итога владельцу компании.'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              copied
                ? 'bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-600'
                : 'bg-sky-700 hover:bg-sky-800 focus-visible:ring-sky-600'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Отчёт скопирован</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Скопировать отчёт для владельца</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Пройти заново</span>
          </button>

          {result.scopeTopicId !== 'all' && (
            <button
              type="button"
              onClick={onSwitchToAllQuestions}
              className="shrink-0 whitespace-nowrap px-2 py-2 text-sm font-semibold text-sky-700 underline-offset-4 hover:text-sky-900 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm"
            >
              Открыть все 10 вопросов
            </button>
          )}
        </div>

        {copyFailed && (
          <p className="mt-3 text-sm font-medium text-rose-700" role="alert">
            Браузер не разрешил автоматическое копирование. Выделите и
            скопируйте текст отчёта вручную ниже.
          </p>
        )}

        <div className="mt-8 border-t border-slate-200/80 pt-7">
          <h2 className="text-lg font-bold text-slate-900">
            Разбивка по темам
          </h2>
          <ul className="mt-4 divide-y divide-slate-200/75">
            {result.topicBreakdown.map((item) => {
              const perfect = item.correct === item.total;
              return (
                <li key={item.topicId} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {item.topicLabel}
                    </span>
                    <span className="text-sm text-slate-600">
                      <span className="font-semibold tabular-nums text-slate-900">
                        {item.correct} / {item.total}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span
                        className={`font-semibold tabular-nums ${
                          perfect ? 'text-teal-700' : 'text-amber-700'
                        }`}
                      >
                        {item.percentage}%
                      </span>
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        perfect ? 'bg-teal-600' : 'bg-sky-600'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-8 border-t border-slate-200/80 pt-7">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Разбор ошибок
            </h2>
            <span className="text-sm font-semibold tabular-nums text-slate-500">
              {result.mistakes.length + result.unansweredQuestions.length}
            </span>
          </div>

          {result.mistakes.length === 0 &&
          result.unansweredQuestions.length === 0 ? (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-teal-50/70 p-4 text-sm font-medium text-teal-900">
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <span>Ошибок нет — все вопросы в этом разделе отвечены верно.</span>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-200/80">
              {result.mistakes.map((mistake) => (
                <div key={mistake.question.id} className="py-5 first:pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">
                      Вопрос №{mistake.question.id}
                      <span aria-hidden="true"> · </span>
                      {mistake.question.topicLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => onReviewQuestion(mistake.question.id)}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900 hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm"
                    >
                      Открыть вопрос
                    </button>
                  </div>
                  <p className="mt-1.5 text-base font-bold text-slate-900">
                    {mistake.question.question}
                  </p>

                  <div className="mt-3 space-y-1.5 text-sm">
                    <p className="flex items-start gap-2 text-rose-800">
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="font-semibold">Ваш ответ:</span>{' '}
                        {mistake.selectedAnswer}) {mistake.selectedText}
                      </span>
                    </p>
                    <p className="flex items-start gap-2 text-teal-900">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="font-semibold">Правильный ответ:</span>{' '}
                        {mistake.correctAnswer}) {mistake.correctText}
                      </span>
                    </p>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-700">
                      Пояснение:
                    </span>{' '}
                    {mistake.explanation}
                  </p>
                </div>
              ))}

              {result.unansweredQuestions.map((question) => (
                <div key={question.id} className="py-5 first:pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">
                      Вопрос №{question.id}
                      <span aria-hidden="true"> · </span>
                      {question.topicLabel}
                      <span aria-hidden="true"> · </span>
                      Без ответа
                    </p>
                    <button
                      type="button"
                      onClick={() => onReviewQuestion(question.id)}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-900 hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm"
                    >
                      Ответить
                    </button>
                  </div>
                  <p className="mt-1.5 text-base font-bold text-slate-900">
                    {question.question}
                  </p>
                  <p className="mt-2.5 flex items-start gap-2 text-sm text-teal-900">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="font-semibold">Правильный ответ:</span>{' '}
                      {getDisplayLetter(
                        question,
                        question.correctAnswer,
                        optionOrders,
                      )}
                      ) {getOptionText(question, question.correctAnswer)}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 border-t border-slate-200/80 pt-6">
          <button
            type="button"
            onClick={() => setShowReportPreview((prev) => !prev)}
            aria-expanded={showReportPreview}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 transition-colors hover:text-sky-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm"
          >
            <span>Текст отчёта для владельца</span>
            {showReportPreview ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {showReportPreview && (
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
              {reportText}
            </pre>
          )}
        </div>
      </section>
    </main>
  );
}
