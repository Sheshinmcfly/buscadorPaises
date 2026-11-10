import { buildQuiz, pointsFor, shuffle } from './quiz';
import { mockCountry } from '../testing/mock-country';

// Generador determinista para que los tests no dependan del azar.
function seeded(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

const country = (code: string, region: string) => mockCountry({ code, code2: code.toLowerCase().slice(0, 2), name: code, region });

const pool = [
  ...['ARG', 'BRA', 'CHL', 'PER', 'URY'].map((c) => country(c, 'América')),
  ...['DEU', 'FRA', 'ITA', 'ESP', 'PRT'].map((c) => country(c, 'Europa')),
];

describe('quiz utils', () => {
  it('shuffle conserva los elementos sin mutar el original', () => {
    const items = [1, 2, 3, 4, 5];
    const out = shuffle(items, seeded());
    expect([...out].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });

  it('arma preguntas con respuestas únicas y 4 opciones distintas que incluyen la correcta', () => {
    const quiz = buildQuiz(pool, 10, seeded());
    expect(quiz.length).toBe(10);
    expect(new Set(quiz.map((q) => q.answer.code)).size).toBe(10);
    for (const q of quiz) {
      expect(q.options.length).toBe(4);
      expect(new Set(q.options.map((o) => o.code)).size).toBe(4);
      expect(q.options.some((o) => o.code === q.answer.code)).toBe(true);
    }
  });

  it('prioriza distractores de la misma región', () => {
    for (const q of buildQuiz(pool, 10, seeded(7))) {
      expect(q.options.every((o) => o.region === q.answer.region)).toBe(true);
    }
  });

  it('no arma quiz con menos de 4 países y limita rondas al tamaño del pool', () => {
    expect(buildQuiz(pool.slice(0, 3))).toEqual([]);
    expect(buildQuiz(pool.slice(0, 5), 10, seeded()).length).toBe(5);
  });

  it('suma bonus por racha con tope', () => {
    expect(pointsFor(1)).toBe(100);
    expect(pointsFor(2)).toBe(120);
    expect(pointsFor(6)).toBe(200);
    expect(pointsFor(20)).toBe(200);
  });
});
