import { useState, type FormEvent } from 'react';
import { ArrowRight, Droplets, AlertCircle } from 'lucide-react';
import { QUESTIONS, TOPICS, type TopicId } from '../data/questions';
import { filterQuestions } from '../utils/quizLogic';

interface StartScreenProps {
  traineeName: string;
  activeTopic: TopicId;
  nameError: string;
  answeredCount: number;
  onNameChange: (value: string) => void;
  onTopicChange: (topicId: TopicId) => void;
  onStart: () => void;
  onContinue: () => void;
  onRestart: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/filtrdom_pure_water_1798538518667.jpg';

export function StartScreen({
  traineeName,
  activeTopic,
  nameError,
  answeredCount,
  onNameChange,
  onTopicChange,
  onStart,
  onContinue,
  onRestart,
}: StartScreenProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const selectedCount = filterQuestions(QUESTIONS, activeTopic).length;
  const hasSavedProgress = answeredCount > 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onStart();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 animate-panel-enter">
      <div className="grid items-stretch gap-7 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div>
            <p className="text-sm font-medium text-sky-700">
              FiltrDom · День 1 · Внутренняя аттестация
            </p>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.12]">
              Аттестация стажёра FiltrDom — День 1
            </h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-600">
              Проверка базовых знаний по преимуществам компании, ступеням
              очистки, датчикам защиты, насосам, стоимости ТО и правилам продаж.
            </p>

            <div className="mt-5 border-t border-slate-200/80 pt-4">
              <p className="text-xs font-semibold text-slate-500">
                Правило прохождения
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                Переход к следующему этапу возможен только после усвоения
                текущего. После завершения теста итог Дня 1 копируется и сдаётся
                владельцу компании.
              </p>
            </div>

            <form
              id="start-attestation-form"
              onSubmit={handleSubmit}
              className="mt-5 space-y-5"
              noValidate
            >
              <div>
                <label
                  htmlFor="trainee-name-input"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Имя и фамилия стажёра
                </label>
                <input
                  id="trainee-name-input"
                  type="text"
                  value={traineeName}
                  onChange={(event) => onNameChange(event.target.value)}
                  placeholder="Например, Айгерим Нурланова"
                  autoComplete="name"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'trainee-name-error' : undefined}
                  className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                    nameError
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-sky-600 focus:ring-sky-100'
                  }`}
                />
                {nameError && (
                  <p
                    id="trainee-name-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-rose-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{nameError}</span>
                  </p>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Блок вопросов
                </p>
                <div
                  role="group"
                  aria-label="Фильтр по блокам вопросов"
                  className="mt-2 flex flex-wrap gap-2"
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
                        className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 ${
                          isActive
                            ? 'border-sky-700 bg-sky-700 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {topic.label} · {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-sky-700 px-6 py-2.5 text-base font-semibold text-white transition-colors hover:bg-sky-800 active:bg-sky-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 cursor-pointer"
                >
                  <span>
                    {hasSavedProgress
                      ? 'Начать заново'
                      : `Начать тест (${selectedCount})`}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                {hasSavedProgress && (
                  <>
                    <button
                      type="button"
                      onClick={onContinue}
                      className="inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-teal-300 bg-teal-50 px-5 py-2.5 text-sm font-semibold text-teal-900 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 cursor-pointer"
                    >
                      Продолжить ({answeredCount} из {QUESTIONS.length})
                    </button>
                    <button
                      type="button"
                      onClick={onRestart}
                      className="shrink-0 whitespace-nowrap px-2 py-2 text-sm font-medium text-slate-500 underline-offset-4 transition-colors hover:text-slate-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-sm cursor-pointer"
                    >
                      Сбросить
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        </section>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm lg:col-span-5">
          {!imageFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Чистая питьевая вода, наливаемая из современного фильтра FiltrDom"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-60 w-full object-cover sm:h-72 lg:h-full"
            />
          ) : (
            <div className="flex h-60 w-full flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-teal-50 p-8 text-center sm:h-72 lg:h-full">
              <Droplets
                className="h-12 w-12 text-sky-700"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="mt-4 text-lg font-bold text-slate-900">FiltrDom</p>
              <p className="mt-1 text-sm text-slate-600">
                Чистая вода и профессиональный сервис
              </p>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-6 sm:p-7">
            <p className="text-sm font-semibold text-white">
              Стандарт консультации с первого дня
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-100">
              Гарантия 36 месяцев, точная комплектация датчиков, расчёт ТО и
              правила продаж по регионам.
            </p>
          </div>
        </div>
      </div>

      <section
        aria-label="Параметры теста"
        className="mt-6 grid gap-5 border-t border-slate-200/90 pt-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div>
          <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
            10
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Вопросов в полной аттестации
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
            4
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Тематических блока с фильтрацией
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
            100%
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Мгновенный разбор после ответа
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
            1 клик
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Копирование отчёта владельцу
          </p>
        </div>
      </section>
    </main>
  );
}
