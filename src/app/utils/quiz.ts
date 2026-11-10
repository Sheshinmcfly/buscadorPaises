import { Country } from '../models/country';

export type QuizMode = 'flag-to-name' | 'name-to-flag';

export interface QuizQuestion {
  answer: Country;
  options: Country[];
}

export const QUIZ_ROUNDS = 10;
export const QUIZ_OPTIONS = 4;

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Las opciones incorrectas salen primero de la misma región para que la pregunta no sea obvia.
export function buildQuiz(pool: Country[], rounds = QUIZ_ROUNDS, rng: () => number = Math.random): QuizQuestion[] {
  if (pool.length < QUIZ_OPTIONS) return [];
  return shuffle(pool, rng)
    .slice(0, Math.min(rounds, pool.length))
    .map((answer) => {
      const others = pool.filter((c) => c.code !== answer.code);
      const distractors = [
        ...shuffle(others.filter((c) => c.region === answer.region), rng),
        ...shuffle(others.filter((c) => c.region !== answer.region), rng),
      ].slice(0, QUIZ_OPTIONS - 1);
      return { answer, options: shuffle([answer, ...distractors], rng) };
    });
}

// Racha 1 = 100 pts; cada acierto seguido suma 20 más, con tope de 200 por pregunta.
export function pointsFor(streak: number): number {
  return 100 + Math.min(Math.max(streak - 1, 0), 5) * 20;
}
