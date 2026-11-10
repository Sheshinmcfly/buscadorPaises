import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { flagUrl, matchesQuery, normalize } from '../../utils/format';

let nextId = 0;

@Component({
  selector: 'app-country-picker',
  templateUrl: './country-picker.html',
  styleUrl: './country-picker.css',
})
export class CountryPicker {
  readonly placeholder = input('Buscar país…');
  readonly exclude = input<string[]>([]);
  readonly pick = output<Country>();

  private readonly data = inject(CountriesService);
  protected readonly listId = `picker-list-${nextId++}`;
  protected readonly query = signal('');
  protected readonly open = signal(false);
  protected readonly active = signal(0);

  protected readonly suggestions = computed(() => {
    const q = normalize(this.query().trim());
    if (!q) return [];
    const excluded = new Set(this.exclude());
    const score = (c: Country) => {
      const name = normalize(c.name);
      return name.startsWith(q) ? 0 : name.includes(q) ? 1 : 2;
    };
    return this.data
      .countries()
      .filter((c) => !excluded.has(c.code) && matchesQuery(c, q))
      .sort((a, b) => score(a) - score(b))
      .slice(0, 6)
      .map((c) => ({ country: c, flag: flagUrl(c.code2, 160) }));
  });

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
    this.open.set(true);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const total = this.suggestions().length;
    if (event.key === 'ArrowDown' && total) {
      event.preventDefault();
      this.open.set(true);
      this.active.update((i) => (i + 1) % total);
    } else if (event.key === 'ArrowUp' && total) {
      event.preventDefault();
      this.active.update((i) => (i - 1 + total) % total);
    } else if (event.key === 'Enter' && this.open() && total) {
      event.preventDefault();
      this.choose(this.suggestions()[this.active()].country);
    } else if (event.key === 'Escape') {
      this.open.set(false);
    }
  }

  protected choose(country: Country): void {
    this.pick.emit(country);
    this.query.set('');
    this.open.set(false);
  }

  // Se difiere para que el clic en una sugerencia llegue antes de cerrar la lista.
  protected onBlur(): void {
    setTimeout(() => this.open.set(false), 150);
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
