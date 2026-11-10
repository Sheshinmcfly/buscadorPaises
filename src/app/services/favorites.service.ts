import { Injectable, computed, effect, signal } from '@angular/core';

const STORAGE_KEY = 'paises-favoritos';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly codes = signal<string[]>(this.load());
  readonly count = computed(() => this.codes().length);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.codes()));
      } catch {
        /* almacenamiento no disponible */
      }
    });
  }

  has(code: string): boolean {
    return this.codes().includes(code);
  }

  toggle(code: string): void {
    this.codes.update((list) => (list.includes(code) ? list.filter((c) => c !== code) : [...list, code]));
  }

  clear(): void {
    this.codes.set([]);
  }

  private load(): string[] {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed.filter((c) => typeof c === 'string') : [];
    } catch {
      return [];
    }
  }
}
