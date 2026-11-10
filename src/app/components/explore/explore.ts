import { Component, Injectable, computed, inject, linkedSignal, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, map } from 'rxjs';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { CountryCard } from '../country-card/country-card';
import { density, matchesQuery, normalize } from '../../utils/format';

export type SortKey = 'name' | 'population' | 'area' | 'density' | 'gdp';

const PAGE_SIZE = 24;

const SORTERS: Record<SortKey, (c: Country) => number | null> = {
  name: () => null,
  population: (c) => c.population,
  area: (c) => c.area,
  density,
  gdp: (c) => c.gdpPerCapita,
};

@Injectable({ providedIn: 'root' })
export class ExploreFilters {
  readonly query = signal('');
  readonly region = signal('');
  readonly subregion = signal('');
  readonly sort = signal<SortKey>('name');

  readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(
      debounceTime(250),
      map((q) => normalize(q.trim())),
    ),
    { initialValue: '' },
  );

  setRegion(region: string): void {
    this.region.set(region);
    this.subregion.set('');
  }

  reset(): void {
    this.query.set('');
    this.setRegion('');
    this.sort.set('name');
  }
}

@Component({
  selector: 'app-explore',
  imports: [CountryCard],
  templateUrl: './explore.html',
  styleUrl: './explore.css',
})
export class Explore {
  readonly select = output<Country>();

  protected readonly data = inject(CountriesService);
  protected readonly f = inject(ExploreFilters);

  protected readonly sortOptions: { id: SortKey; label: string }[] = [
    { id: 'name', label: 'Nombre (A-Z)' },
    { id: 'population', label: 'Mayor población' },
    { id: 'area', label: 'Mayor superficie' },
    { id: 'density', label: 'Mayor densidad' },
    { id: 'gdp', label: 'Mayor PIB per cápita' },
  ];

  protected readonly subregions = computed(() => {
    const region = this.f.region();
    if (!region) return [];
    const subs = this.data.countries().filter((c) => c.region === region && c.subregion).map((c) => c.subregion);
    return [...new Set(subs)].sort((a, b) => a.localeCompare(b, 'es'));
  });

  protected readonly results = computed(() => {
    const q = this.f.debouncedQuery();
    const region = this.f.region();
    const subregion = this.f.subregion();
    const sort = this.f.sort();

    const filtered = this.data
      .countries()
      .filter((c) => (!region || c.region === region) && (!subregion || c.subregion === subregion) && matchesQuery(c, q));

    if (sort === 'name') return filtered;
    const value = SORTERS[sort];
    return [...filtered].sort((a, b) => (value(b) ?? -Infinity) - (value(a) ?? -Infinity));
  });

  protected readonly limit = linkedSignal({ source: this.results, computation: () => PAGE_SIZE });
  protected readonly visible = computed(() => this.results().slice(0, this.limit()));
  protected readonly hasFilters = computed(
    () => !!this.f.query() || !!this.f.region() || this.f.sort() !== 'name',
  );

  protected showMore(): void {
    this.limit.update((l) => l + PAGE_SIZE);
  }

  protected surprise(): void {
    const c = this.data.random();
    if (c) this.select.emit(c);
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }
}
