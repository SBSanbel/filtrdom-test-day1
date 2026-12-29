import type { AppScreen } from '../utils/quizLogic';

interface HeaderProps {
  screen: AppScreen;
  canOpenQuiz: boolean;
  canOpenResults: boolean;
  onNavigate: (target: AppScreen) => void;
  onPrimaryAction: () => void;
}

export function Header({
  screen,
  canOpenQuiz,
  canOpenResults,
  onNavigate,
  onPrimaryAction,
}: HeaderProps) {
  const primaryLabel =
    screen === 'start'
      ? 'Начать тест'
      : screen === 'quiz'
        ? 'Завершить'
        : 'Пройти заново';

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('start')}
          className="shrink-0 whitespace-nowrap text-xl font-extrabold tracking-tight text-slate-900 transition-colors hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 rounded-sm cursor-pointer"
        >
          FiltrDom
        </button>

        <nav
          aria-label="Разделы аттестации"
          className="hidden md:flex items-center gap-6"
        >
          <button
            type="button"
            onClick={() => onNavigate('start')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 rounded-sm ${
              screen === 'start'
                ? 'border-sky-700 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Старт
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            disabled={!canOpenQuiz && screen !== 'quiz'}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 rounded-sm ${
              screen === 'quiz'
                ? 'border-sky-700 text-slate-900 cursor-pointer'
                : canOpenQuiz
                  ? 'border-transparent text-slate-500 hover:text-slate-900 cursor-pointer'
                  : 'border-transparent text-slate-300 cursor-not-allowed'
            }`}
          >
            Тест
          </button>
          <button
            type="button"
            onClick={() => onNavigate('results')}
            disabled={!canOpenResults && screen !== 'results'}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 rounded-sm ${
              screen === 'results'
                ? 'border-sky-700 text-slate-900 cursor-pointer'
                : canOpenResults
                  ? 'border-transparent text-slate-500 hover:text-slate-900 cursor-pointer'
                  : 'border-transparent text-slate-300 cursor-not-allowed'
            }`}
          >
            Итоги
          </button>
        </nav>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="shrink-0 whitespace-nowrap rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-800 active:bg-sky-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 cursor-pointer"
        >
          {primaryLabel}
        </button>
      </div>
    </header>
  );
}
