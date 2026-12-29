import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, TOPICS } from '../data/questions';
import {
  buildOwnerReport,
  calculateQuizResult,
  filterQuestions,
  findNextUnansweredIndex,
  formatFeedbackBody,
  type AnswersMap,
} from './quizLogic';

test('question bank has exact 10 questions and balanced 4-topic mapping', () => {
  assert.equal(QUESTIONS.length, 10);
  assert.equal(TOPICS.length, 5);
  assert.equal(filterQuestions(QUESTIONS, 'benefits_service').length, 2);
  assert.equal(filterQuestions(QUESTIONS, 'stages_sensors').length, 2);
  assert.equal(filterQuestions(QUESTIONS, 'osmosis_pumps_to').length, 4);
  assert.equal(filterQuestions(QUESTIONS, 'assortment_rules').length, 2);
  assert.equal(QUESTIONS.find((q) => q.id === 7)?.correctAnswer, 'А');
  for (const q of QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.ok(q.feedback.startsWith('Верно. '));
  }
});

test('formatFeedbackBody preserves exact text when correct and removes leading prefix when wrong', () => {
  const sample = QUESTIONS[0].feedback;
  assert.equal(formatFeedbackBody(sample, true), sample);
  assert.equal(
    formatFeedbackBody(sample, false),
    'Гарантия 36 месяцев действует при соблюдении условий эксплуатации и своевременной замене картриджей.',
  );
});

test('calculateQuizResult computes exact score, percentages, topic breakdown, and mistakes', () => {
  const answers: AnswersMap = {
    1: 'Б',
    2: 'А', // wrong
    3: 'Б',
    4: 'Б',
    5: 'Б',
    6: 'Б',
    7: 'А',
    8: 'Б',
    9: 'Б',
    10: 'Б',
  };

  const result = calculateQuizResult(QUESTIONS, answers, 'all');
  assert.equal(result.total, 10);
  assert.equal(result.answeredCount, 10);
  assert.equal(result.correctCount, 9);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.percentage, 90);
  assert.equal(result.allCorrect, false);
  assert.equal(result.mistakes.length, 1);
  assert.equal(result.mistakes[0].question.id, 2);
  assert.equal(result.mistakes[0].selectedAnswer, 'А');
  assert.equal(result.mistakes[0].correctAnswer, 'Б');

  const benefitsStat = result.topicBreakdown.find(
    (item) => item.topicId === 'benefits_service',
  );
  assert.deepEqual(benefitsStat, {
    topicId: 'benefits_service',
    topicLabel: 'Преимущества и сервис',
    total: 2,
    answered: 2,
    correct: 1,
    percentage: 50,
  });
});

test('calculateQuizResult handles filtered block scope and unanswered items', () => {
  const answers: AnswersMap = {
    7: 'А',
    8: 'В', // wrong
  };
  const result = calculateQuizResult(QUESTIONS, answers, 'osmosis_pumps_to');
  assert.equal(result.total, 4);
  assert.equal(result.answeredCount, 2);
  assert.equal(result.unansweredCount, 2);
  assert.equal(result.correctCount, 1);
  assert.equal(result.percentage, 25);
  assert.equal(result.topicBreakdown.length, 1);
  assert.equal(result.unansweredQuestions.map((q) => q.id).join(','), '5,6');
});

test('findNextUnansweredIndex wraps around correctly', () => {
  const subset = QUESTIONS.slice(0, 3);
  assert.equal(findNextUnansweredIndex(subset, { 1: 'Б', 2: 'Б' }, 1), 2);
  assert.equal(findNextUnansweredIndex(subset, { 2: 'Б', 3: 'Б' }, 2), 0);
  assert.equal(
    findNextUnansweredIndex(subset, { 1: 'Б', 2: 'Б', 3: 'Б' }, 1),
    -1,
  );
});

test('buildOwnerReport includes trainee name, score, topic stats, mistakes, and questions for review', () => {
  const answers: AnswersMap = {
    1: 'Б',
    2: 'А',
    3: 'Б',
    4: 'Б',
    5: 'Б',
    6: 'Б',
    7: 'А',
    8: 'Б',
    9: 'Б',
    10: 'Б',
  };
  const result = calculateQuizResult(QUESTIONS, answers, 'all');
  const report = buildOwnerReport({
    traineeName: 'Айгерим Нурланова',
    result,
    completedAt: '2026-12-29T10:00:00.000Z',
  });

  assert.match(report, /Стажёр: Айгерим Нурланова/);
  assert.match(report, /Итог: 9 из 10 \(90%\)/);
  assert.match(report, /Преимущества и сервис: 1 из 2 \(50%\)/);
  assert.match(report, /Вопрос 2/);
  assert.match(report, /Ответ стажёра: А\)/);
  assert.match(report, /Правильный ответ: Б\)/);
  assert.match(report, /Вопросы для разбора:/);
});

test('buildOwnerReport marks 100% score as ready for owner handoff', () => {
  const answers: AnswersMap = Object.fromEntries(
    QUESTIONS.map((q) => [q.id, q.correctAnswer]),
  );
  const result = calculateQuizResult(QUESTIONS, answers, 'all');
  const report = buildOwnerReport({
    traineeName: 'Данияр',
    result,
    completedAt: '2026-12-29T10:00:00.000Z',
  });

  assert.equal(result.allCorrect, true);
  assert.match(report, /Итог: 10 из 10 \(100%\)/);
  assert.match(report, /Ошибки: нет\./);
  assert.match(report, /Все вопросы усвоены/);
});

test('createShuffledOptionOrders returns valid permutations and remaps displayed letters accurately', async () => {
  const {
    createShuffledOptionOrders,
    getDisplayedOptions,
    getDisplayLetter,
  } = await import('./quizLogic');

  let seed = 42;
  const deterministicRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const orders = createShuffledOptionOrders(QUESTIONS, deterministicRng);
  let changedPositions = 0;

  for (const question of QUESTIONS) {
    const displayed = getDisplayedOptions(question, orders);
    assert.equal(displayed.length, 4);
    assert.deepEqual(
      displayed.map((o) => o.displayLetter),
      ['А', 'Б', 'В', 'Г'],
    );
    const keySet = new Set(displayed.map((o) => o.key));
    assert.equal(keySet.size, 4);
    if (displayed[0].key !== 'А' || displayed[1].key !== 'Б') {
      changedPositions += 1;
    }
  }

  assert.ok(changedPositions > 0, 'Expected shuffled order to differ from original');

  const q2 = QUESTIONS.find((q) => q.id === 2)!;
  const customOrders = { 2: ['Г', 'В', 'А', 'Б'] as const };
  assert.equal(getDisplayLetter(q2, 'А', { 2: [...customOrders[2]] }), 'В');
  assert.equal(getDisplayLetter(q2, 'Б', { 2: [...customOrders[2]] }), 'Г');

  const result = calculateQuizResult(QUESTIONS, { 2: 'А' }, 'benefits_service', {
    2: [...customOrders[2]],
  });
  assert.equal(result.mistakes.length, 1);
  assert.equal(result.mistakes[0].selectedAnswer, 'В');
  assert.equal(result.mistakes[0].correctAnswer, 'Г');

  const report = buildOwnerReport({
    traineeName: 'Айгерим',
    result,
    completedAt: '2026-12-29T10:00:00.000Z',
    optionOrders: { 2: [...customOrders[2]] },
  });
  assert.match(report, /Ответ стажёра: В\)/);
  assert.match(report, /Правильный ответ: Г\)/);
});
