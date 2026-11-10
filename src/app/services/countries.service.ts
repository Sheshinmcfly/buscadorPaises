import { Injectable, computed } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { CountriesDataset, Country } from '../models/country';

@Injectable({ providedIn: 'root' })
export class CountriesService {
  private readonly dataset = httpResource<CountriesDataset>(() => 'data/countries.json');

  readonly loading = this.dataset.isLoading;
  readonly error = computed(() => this.dataset.error() != null);
  readonly generatedAt = computed(() => this.dataset.value()?.generatedAt ?? '');
  readonly countries = computed<Country[]>(() => this.dataset.value()?.countries ?? []);

  readonly byCode = computed(() => new Map(this.countries().map((c) => [c.code, c])));

  readonly regions = computed(() =>
    [...new Set(this.countries().map((c) => c.region))].sort((a, b) => a.localeCompare(b, 'es')),
  );

  readonly worldPopulation = computed(() =>
    this.countries().reduce((sum, c) => sum + (c.population ?? 0), 0),
  );

  get(code: string): Country | undefined {
    return this.byCode().get(code);
  }

  random(): Country | undefined {
    const list = this.countries();
    return list[Math.floor(Math.random() * list.length)];
  }

  reload(): void {
    this.dataset.reload();
  }
}
