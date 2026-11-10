import { TestBed } from '@angular/core/testing';
import { QuizRecords } from './quiz';

describe('QuizRecords', () => {
  beforeEach(() => localStorage.clear());

  it('guarda el mejor puntaje y la mejor racha por separado', () => {
    const records = TestBed.inject(QuizRecords);
    expect(records.submit(500, 3)).toBe(true);
    expect(records.submit(300, 6)).toBe(false);
    expect(records.records()).toEqual({ bestScore: 500, bestStreak: 6 });
  });

  it('persiste y restaura desde localStorage', () => {
    TestBed.inject(QuizRecords).submit(820, 7);
    TestBed.tick();
    TestBed.resetTestingModule();
    expect(TestBed.inject(QuizRecords).records()).toEqual({ bestScore: 820, bestStreak: 7 });
  });

  it('tolera datos corruptos', () => {
    localStorage.setItem('paises-quiz-records', 'nope');
    expect(TestBed.inject(QuizRecords).records()).toEqual({ bestScore: 0, bestStreak: 0 });
  });
});
