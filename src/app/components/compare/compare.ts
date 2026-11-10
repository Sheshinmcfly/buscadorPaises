import { Component, Injectable, computed, inject, output, signal } from '@angular/core';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { CountryPicker } from '../country-picker/country-picker';
import { flagUrl } from '../../utils/format';
import { METRICS } from '../../utils/metrics';

export const COMPARE_SLOTS = 3;

@Injectable({ providedIn: 'root' })
export class CompareState {
  readonly codes = signal<(string | null)[]>(Array(COMPARE_SLOTS).fill(null));

  set(index: number, code: string | null): void {
    this.codes.update((list) => list.map((c, i) => (i === index ? code : c)));
  }

  // Agrega en el primer hueco libre; si no hay, reemplaza el último.
  add(code: string): void {
    const list = this.codes();
    if (list.includes(code)) return;
    const free = list.indexOf(null);
    this.set(free === -1 ? COMPARE_SLOTS - 1 : free, code);
  }

  setAll(codes: string[]): void {
    this.codes.set(Array.from({ length: COMPARE_SLOTS }, (_, i) => codes[i] ?? null));
  }

  clear(): void {
    this.setAll([]);
  }
}

interface Preset {
  label: string;
  codes: string[];
}

@Component({
  selector: 'app-compare',
  imports: [CountryPicker],
  templateUrl: './compare.html',
  styleUrl: './compare.css',
})
export class Compare {
  readonly select = output<Country>();

  private readonly data = inject(CountriesService);
  protected readonly state = inject(CompareState);

  protected readonly presets: Preset[] = [
    { label: 'Chile · Argentina · Perú', codes: ['CHL', 'ARG', 'PER'] },
    { label: 'EE. UU. · China · India', codes: ['USA', 'CHN', 'IND'] },
    { label: 'Alemania · Francia · Italia', codes: ['DEU', 'FRA', 'ITA'] },
    { label: 'Japón · Corea del Sur · Australia', codes: ['JPN', 'KOR', 'AUS'] },
  ];

  protected readonly slots = computed(() =>
    this.state.codes().map((code) => {
      const country = code ? this.data.get(code) ?? null : null;
      return country ? { country, flag: flagUrl(country.code2, 320) } : null;
    }),
  );

  protected readonly filled = computed(() =>
    this.slots()
      .map((s, slot) => (s ? { country: s.country, slot } : null))
      .filter((x): x is { country: Country; slot: number } => !!x),
  );

  protected readonly selectedCodes = computed(() => this.filled().map((f) => f.country.code));

  protected readonly metricRows = computed(() =>
    METRICS.map((m) => {
      const entries = this.filled().map(({ country, slot }) => ({ country, slot, value: m.value(country) }));
      const max = Math.max(0, ...entries.map((e) => e.value ?? 0));
      return {
        metric: m,
        entries: entries.map((e) => ({
          ...e,
          text: m.format(e.value),
          width: e.value == null || max === 0 ? 0 : Math.max(2, (e.value / max) * 100),
          isMax: e.value != null && e.value === max && entries.length > 1,
        })),
      };
    }),
  );

  protected readonly generalRows = computed(() => {
    const list = this.filled().map((f) => f.country);
    return [
      { label: 'Capital', values: list.map((c) => c.capital.join(', ') || '—') },
      { label: 'Región', values: list.map((c) => c.subregion || c.region) },
      { label: 'Idiomas', values: list.map((c) => c.languages.join(', ') || '—') },
      { label: 'Monedas', values: list.map((c) => c.currencies.map((m) => m.name).join(', ') || '—') },
      { label: 'Países limítrofes', values: list.map((c) => String(c.borders.length)) },
      { label: 'Salida al mar', values: list.map((c) => (c.landlocked ? 'No' : 'Sí')) },
      { label: 'Miembro de la ONU', values: list.map((c) => (c.unMember ? 'Sí' : 'No')) },
    ];
  });

  protected readonly sharedBorders = computed(() => {
    const list = this.filled().map((f) => f.country);
    const pairs: string[] = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (list[i].borders.includes(list[j].code)) pairs.push(`${list[i].name} y ${list[j].name}`);
      }
    }
    return pairs;
  });

  protected pick(index: number, country: Country): void {
    this.state.set(index, country.code);
  }
}
