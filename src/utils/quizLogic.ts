import {
  QUESTIONS,
  type AnswerLetter,
  type Question,
  type QuestionOption,
  type QuestionTopicId,
  TOPICS,
  type TopicId,
} from '../data/questions';

export type AnswersMap = Partial<Record<number, AnswerLetter>>;
export type OptionOrdersMap = Partial<Record<number, AnswerLetter[]>>;

export const DISPLAY_LETTERS: AnswerLetter[] = ['А', 'Б', 'В', 'Г'];

export interface DisplayedOption extends QuestionOption {
  /** Original immutable letter key from QUESTIONS bank */
  key: AnswerLetter;
  /** Sequential letter shown to trainee after shuffling (А–Г) */
  displayLetter: AnswerLetter;
}

export interface TopicBreakdownItem {
  topicId: QuestionTopicId;
  topicLabel: string;
  total: number;
  answered: number;
  correct: number;
  percentage: number;
}

export interface MistakeItem {
  question: Question;
  selectedAnswer: AnswerLetter | null;
  selectedText: string | null;
  correctAnswer: AnswerLetter;
  correctText: string;
  explanation: string;
}

export interface QuizResult {
  scopeTopicId: TopicId;
  scopeLabel: string;
  total: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
  allCorrect: boolean;
  topicBreakdown: TopicBreakdownItem[];
  mistakes: MistakeItem[];
  unansweredQuestions: Question[];
}

export type AppScreen = 'start' | 'quiz' | 'results';

export interface PersistedState {
  traineeName: string;
  screen: AppScreen;
  activeTopic: TopicId;
  currentQuestionId: number;
  answers: AnswersMap;
  optionOrders: OptionOrdersMap;
  completedAt: string | null;
}

export const STORAGE_KEY = 'filtrdom_day1_attestation_v1';

export function isValidOrder(
  question: Question,
  order: unknown,
): order is AnswerLetter[] {
  if (!Array.isArray(order) || order.length !== question.options.length) {
    return false;
  }
  const expected = new Set(question.options.map((opt) => opt.letter));
  const seen = new Set<string>();
  for (const item of order) {
    if (typeof item !== 'string' || !expected.has(item as AnswerLetter) || seen.has(item)) {
      return false;
    }
    seen.add(item);
  }
  return seen.size === expected.size;
}

export function createShuffledOptionOrders(
  questions: Question[],
  rng: () => number = Math.random,
): OptionOrdersMap {
  const orders: OptionOrdersMap = {};
  for (const question of questions) {
    const keys = question.options.map((opt) => opt.letter);
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [keys[i], keys[j]] = [keys[j], keys[i]];
    }
    orders[question.id] = keys;
  }
  return orders;
}

export function getDisplayedOptions(
  question: Question,
  optionOrders?: OptionOrdersMap,
): DisplayedOption[] {
  const rawOrder = optionOrders?.[question.id];
  const orderedKeys = isValidOrder(question, rawOrder)
    ? rawOrder
    : question.options.map((opt) => opt.letter);

  return orderedKeys.map((key, idx) => {
    const option = question.options.find((opt) => opt.letter === key)!;
    return {
      ...option,
      key,
      displayLetter: DISPLAY_LETTERS[idx] ?? key,
    };
  });
}

export function getDisplayLetter(
  question: Question,
  optionKey: AnswerLetter,
  optionOrders?: OptionOrdersMap,
): AnswerLetter {
  const displayed = getDisplayedOptions(question, optionOrders);
  return (
    displayed.find((opt) => opt.key === optionKey)?.displayLetter ?? optionKey
  );
}

export function getTopicLabel(topicId: TopicId): string {
  return TOPICS.find((item) => item.id === topicId)?.label ?? 'Все вопросы';
}

export function filterQuestions(
  questions: Question[],
  topicId: TopicId,
): Question[] {
  if (topicId === 'all') {
    return questions;
  }
  return questions.filter((q) => q.topicId === topicId);
}

export function getOptionText(
  question: Question,
  letter: AnswerLetter,
): string {
  return question.options.find((opt) => opt.letter === letter)?.text ?? '';
}

export function formatFeedbackBody(
  feedback: string,
  isCorrect: boolean,
): string {
  if (isCorrect) {
    return feedback;
  }
  return feedback.replace(/^Верно\.\s*/u, '');
}

export function countAnswered(
  questions: Question[],
  answers: AnswersMap,
): number {
  return questions.reduce((acc, q) => acc + (answers[q.id] ? 1 : 0), 0);
}

export function findNextUnansweredIndex(
  questions: Question[],
  answers: AnswersMap,
  currentIndex: number,
): number {
  for (let i = currentIndex + 1; i < questions.length; i++) {
    if (!answers[questions[i].id]) {
      return i;
    }
  }
  for (let i = 0; i < currentIndex; i++) {
    if (!answers[questions[i].id]) {
      return i;
    }
  }
  return -1;
}

export function calculateQuizResult(
  allQuestions: Question[],
  answers: AnswersMap,
  scopeTopicId: TopicId,
  optionOrders?: OptionOrdersMap,
): QuizResult {
  const scopedQuestions = filterQuestions(allQuestions, scopeTopicId);
  const total = scopedQuestions.length;

  let correctCount = 0;
  let answeredCount = 0;
  const mistakes: MistakeItem[] = [];
  const unansweredQuestions: Question[] = [];

  for (const question of scopedQuestions) {
    const selected = answers[question.id];
    const correctText = getOptionText(question, question.correctAnswer);
    const correctDisplayLetter = getDisplayLetter(
      question,
      question.correctAnswer,
      optionOrders,
    );

    if (!selected) {
      unansweredQuestions.push(question);
      continue;
    }

    answeredCount += 1;

    if (selected === question.correctAnswer) {
      correctCount += 1;
    } else {
      const selectedDisplayLetter = getDisplayLetter(
        question,
        selected,
        optionOrders,
      );
      mistakes.push({
        question,
        selectedAnswer: selectedDisplayLetter,
        selectedText: getOptionText(question, selected),
        correctAnswer: correctDisplayLetter,
        correctText,
        explanation: formatFeedbackBody(question.feedback, false),
      });
    }
  }

  const unansweredCount = total - answeredCount;
  const incorrectCount = mistakes.length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const topicOrder: QuestionTopicId[] = [
    'benefits_service',
    'stages_sensors',
    'osmosis_pumps_to',
    'assortment_rules',
  ];

  const topicBreakdown: TopicBreakdownItem[] = topicOrder
    .map((topicId) => {
      const topicQuestions = scopedQuestions.filter(
        (q) => q.topicId === topicId,
      );
      if (topicQuestions.length === 0) {
        return null;
      }
      const topicAnswered = countAnswered(topicQuestions, answers);
      const topicCorrect = topicQuestions.filter(
        (q) => answers[q.id] === q.correctAnswer,
      ).length;
      const topicPct = Math.round(
        (topicCorrect / topicQuestions.length) * 100,
      );
      return {
        topicId,
        topicLabel: getTopicLabel(topicId),
        total: topicQuestions.length,
        answered: topicAnswered,
        correct: topicCorrect,
        percentage: topicPct,
      };
    })
    .filter((item): item is TopicBreakdownItem => item !== null);

  return {
    scopeTopicId,
    scopeLabel: getTopicLabel(scopeTopicId),
    total,
    answeredCount,
    unansweredCount,
    correctCount,
    incorrectCount,
    percentage,
    allCorrect: total > 0 && correctCount === total,
    topicBreakdown,
    mistakes,
    unansweredQuestions,
  };
}

export function formatReportDate(isoString: string | null): string {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleDateString('ru-RU');
  }
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildOwnerReport(params: {
  traineeName: string;
  result: QuizResult;
  completedAt: string | null;
  optionOrders?: OptionOrdersMap;
}): string {
  const { traineeName, result, completedAt, optionOrders } = params;
  const displayName = traineeName.trim() || 'Не указано';
  const dateText = formatReportDate(completedAt);

  const lines: string[] = [
    'Отчёт об аттестации стажёра FiltrDom — День 1',
    `Стажёр: ${displayName}`,
    `Дата и время: ${dateText}`,
    `Раздел: ${result.scopeLabel}`,
    `Итог: ${result.correctCount} из ${result.total} (${result.percentage}%)`,
    `Статус: ${
      result.allCorrect
        ? 'Все вопросы усвоены — готово к сдаче владельцу компании'
        : 'Требуется разбор вопросов с ошибками или без ответа'
    }`,
    '',
    'Разбивка по темам:',
  ];

  for (const item of result.topicBreakdown) {
    lines.push(
      `— ${item.topicLabel}: ${item.correct} из ${item.total} (${item.percentage}%)`,
    );
  }

  if (result.mistakes.length > 0) {
    lines.push('', 'Ошибки и правильные ответы:');
    for (const mistake of result.mistakes) {
      lines.push(
        `Вопрос ${mistake.question.id} (${mistake.question.topicLabel}): ${mistake.question.question}`,
      );
      lines.push(
        `Ответ стажёра: ${mistake.selectedAnswer}) ${mistake.selectedText ?? ''}`,
      );
      lines.push(
        `Правильный ответ: ${mistake.correctAnswer}) ${mistake.correctText}`,
      );
      lines.push('');
    }
  } else {
    lines.push('', 'Ошибки: нет.');
  }

  if (result.unansweredQuestions.length > 0) {
    lines.push('Вопросы без ответа:');
    for (const question of result.unansweredQuestions) {
      const correctText = getOptionText(question, question.correctAnswer);
      const correctDisplay = getDisplayLetter(
        question,
        question.correctAnswer,
        optionOrders,
      );
      lines.push(
        `Вопрос ${question.id} (${question.topicLabel}): ${question.question}`,
      );
      lines.push(`Правильный ответ: ${correctDisplay}) ${correctText}`);
      lines.push('');
    }
  }

  const questionsToReview = [
    ...result.mistakes.map((m) => m.question),
    ...result.unansweredQuestions,
  ];

  if (questionsToReview.length > 0) {
    lines.push('Вопросы для разбора:');
    for (const q of questionsToReview) {
      lines.push(`— №${q.id} [${q.topicLabel}]: ${q.question}`);
    }
  }

  return lines.join('\n').trimEnd();
}

export function loadPersistedState(): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== 'object') return null;

    const validScreens: AppScreen[] = ['start', 'quiz', 'results'];
    const screen: AppScreen = validScreens.includes(parsed.screen as AppScreen)
      ? (parsed.screen as AppScreen)
      : 'start';

    const validTopics: TopicId[] = TOPICS.map((t) => t.id);
    const activeTopic: TopicId = validTopics.includes(
      parsed.activeTopic as TopicId,
    )
      ? (parsed.activeTopic as TopicId)
      : 'all';

    const answers: AnswersMap = {};
    if (parsed.answers && typeof parsed.answers === 'object') {
      const validLetters: AnswerLetter[] = ['А', 'Б', 'В', 'Г'];
      for (const [k, v] of Object.entries(parsed.answers)) {
        const numKey = Number(k);
        if (
          Number.isInteger(numKey) &&
          numKey >= 1 &&
          numKey <= 10 &&
          validLetters.includes(v as AnswerLetter)
        ) {
          answers[numKey] = v as AnswerLetter;
        }
      }
    }

    const optionOrders: OptionOrdersMap = {};
    const fallbackOrders = createShuffledOptionOrders(QUESTIONS);
    for (const question of QUESTIONS) {
      const savedOrder = parsed.optionOrders?.[question.id];
      optionOrders[question.id] = isValidOrder(question, savedOrder)
        ? savedOrder
        : fallbackOrders[question.id];
    }

    return {
      traineeName:
        typeof parsed.traineeName === 'string' ? parsed.traineeName : '',
      screen,
      activeTopic,
      currentQuestionId:
        typeof parsed.currentQuestionId === 'number' &&
        parsed.currentQuestionId >= 1 &&
        parsed.currentQuestionId <= 10
          ? parsed.currentQuestionId
          : 1,
      answers,
      optionOrders,
      completedAt:
        typeof parsed.completedAt === 'string' ? parsed.completedAt : null,
    };
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}
