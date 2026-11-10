import { Component, Injectable, computed, effect, inject, output, signal } from '@angular/core';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { flagUrl } from '../../utils/format';
import { QUIZ_OPTIONS, QUIZ_ROUNDS, QuizMode, QuizQuestion, buildQuiz, pointsFor } from '../../utils/quiz';

const RECORDS_KEY = 'paises-quiz-records';

interface Records {
  bestScore: number;
  bestStreak: number;
}

@Injectable({ providedIn: 'root' })
export class QuizRecords {
  readonly records = signal<Records>(this.load());

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(RECORDS_KEY, JSON.stringify(this.records()));
      } catch {
        /* almacenamiento no disponible */
      }
    });
  }

  // Devuelve true si el puntaje es un récord nuevo.
  submit(score: number, streak: number): boolean {
    const prev = this.records();
    this.records.set({ bestScore: Math.max(prev.bestScore, score), bestStreak: Math.max(prev.bestStreak, streak) });
    return score > prev.bestScore;
  }

  private load(): Records {
    try {
      const raw = JSON.parse(localStorage.getItem(RECORDS_KEY) ?? '{}');
      return { bestScore: Number(raw.bestScore) || 0, bestStreak: Number(raw.bestStreak) || 0 };
    } catch {
      return { bestScore: 0, bestStreak: 0 };
    }
  }
}

type Phase = 'setup' | 'playing' | 'finished';

@Component({
  selector: 'app-quiz',
  templateUrl: './quiz.html',
  styleUrl: './quiz.css',
  host: { '(document:keydown)': 'onKey($event)' },
})
export class Quiz {
  readonly select = output<Country>();

  protected readonly data = inject(CountriesService);
  protected readonly records = inject(QuizRecords);

  protected readonly mode = signal<QuizMode>('flag-to-name');
  protected readonly region = signal('');
  protected readonly onlyIndependent = signal(true);

  protected readonly phase = signal<Phase>('setup');
  protected readonly questions = signal<QuizQuestion[]>([]);
  protected readonly index = signal(0);
  protected readonly chosen = signal<string | null>(null);
  protected readonly score = signal(0);
  protected readonly streak = signal(0);
  protected readonly maxStreak = signal(0);
  protected readonly misses = signal<{ answer: Country; picked: Country }[]>([]);
  protected readonly lastPoints = signal(0);
  protected readonly newRecord = signal(false);

  protected readonly pool = computed(() =>
    this.data
      .countries()
      .filter((c) => (!this.region() || c.region === this.region()) && (!this.onlyIndependent() || c.independent)),
  );

  protected readonly current = computed(() => this.questions()[this.index()]);
  protected readonly total = computed(() => this.questions().length);
  protected readonly answered = computed(() => this.chosen() !== null);
  protected readonly rounds = QUIZ_ROUNDS;
  protected readonly correctCount = computed(() => this.total() - this.misses().length);
  protected readonly accuracy = computed(() =>
    this.total() ? Math.round((this.correctCount() / this.total()) * 100) : 0,
  );
  protected readonly progress = computed(() =>
    this.total() ? ((this.index() + (this.answered() ? 1 : 0)) / this.total()) * 100 : 0,
  );

  protected readonly options = computed(() => {
    const q = this.current();
    if (!q) return [];
    const chosen = this.chosen();
    return q.options.map((country, i) => ({
      country,
      key: i + 1,
      flag: flagUrl(country.code2, 320),
      state: !chosen
        ? 'idle'
        : country.code === q.answer.code
          ? 'correct'
          : country.code === chosen
            ? 'wrong'
            : 'dimmed',
    }));
  });

  protected readonly flag = computed(() => {
    const q = this.current();
    return q ? flagUrl(q.answer.code2, 640) : '';
  });

  constructor() {
    // Precarga las banderas de la próxima pregunta para que no haya parpadeo al avanzar.
    effect(() => {
      const next = this.questions()[this.index() + 1];
      if (!next) return;
      const urls = this.mode() === 'flag-to-name' ? [flagUrl(next.answer.code2, 640)] : next.options.map((c) => flagUrl(c.code2, 320));
      urls.forEach((src) => (new Image().src = src));
    });
  }

  protected start(): void {
    const questions = buildQuiz(this.pool());
    if (!questions.length) return;
    this.questions.set(questions);
    this.index.set(0);
    this.chosen.set(null);
    this.score.set(0);
    this.streak.set(0);
    this.maxStreak.set(0);
    this.misses.set([]);
    this.newRecord.set(false);
    this.phase.set('playing');
  }

  protected answer(country: Country): void {
    const q = this.current();
    if (!q || this.answered()) return;
    this.chosen.set(country.code);

    if (country.code === q.answer.code) {
      const streak = this.streak() + 1;
      const points = pointsFor(streak);
      this.streak.set(streak);
      this.maxStreak.update((m) => Math.max(m, streak));
      this.score.update((s) => s + points);
      this.lastPoints.set(points);
    } else {
      this.streak.set(0);
      this.lastPoints.set(0);
      this.misses.update((list) => [...list, { answer: q.answer, picked: country }]);
    }
  }

  protected next(): void {
    if (!this.answered()) return;
    if (this.index() + 1 < this.total()) {
      this.index.update((i) => i + 1);
      this.chosen.set(null);
    } else {
      this.newRecord.set(this.records.submit(this.score(), this.maxStreak()));
      this.phase.set('finished');
    }
  }

  protected onKey(event: KeyboardEvent): void {
    if (this.phase() !== 'playing' || event.target instanceof HTMLInputElement) return;
    const n = Number(event.key);
    if (!this.answered() && n >= 1 && n <= QUIZ_OPTIONS) {
      const option = this.options()[n - 1];
      if (option) this.answer(option.country);
    } else if (this.answered() && (event.key === 'Enter' || event.key === 'ArrowRight')) {
      event.preventDefault();
      this.next();
    }
  }

  protected flagOf(country: Country): string {
    return flagUrl(country.code2, 160);
  }
}
