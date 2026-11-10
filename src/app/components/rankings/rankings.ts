import { Component, Injectable, computed, inject, output, signal } from '@angular/core';
import { LowerCasePipe } from '@angular/common';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { flagUrl } from '../../utils/format';
import { METRICS, METRIC_BY_ID, MetricId } from '../../utils/metrics';

const TOP_N = 10;

@Injectable({ providedIn: 'root' })
export class RankingsFilters {
  readonly metric = signal<MetricId>('population');
  readonly region = signal('');
  readonly order = signal<'desc' | 'asc'>('desc');
  readonly onlyIndependent = signal(true);
}

@Component({
  selector: 'app-rankings',
  imports: [LowerCasePipe],
  templateUrl: './rankings.html',
  styleUrl: './rankings.css',
})
export class Rankings {
  readonly select = output<Country>();

  protected readonly data = inject(CountriesService);
  protected readonly f = inject(RankingsFilters);
  protected readonly metrics = METRICS;
  protected readonly current = computed(() => METRIC_BY_ID[this.f.metric()]);

  private readonly candidates = computed(() => {
    const m = this.current();
    const region = this.f.region();
    const onlyIndependent = this.f.onlyIndependent();
    return this.data
      .countries()
      .filter((c) => (!region || c.region === region) && (!onlyIndependent || c.independent))
      .map((country) => ({ country, value: m.value(country) }))
      .filter((e): e is { country: Country; value: number } => e.value != null);
  });

  protected readonly ranking = computed(() => {
    const dir = this.f.order() === 'desc' ? -1 : 1;
    const top = [...this.candidates()].sort((a, b) => dir * (a.value - b.value)).slice(0, TOP_N);
    const max = Math.max(...top.map((e) => e.value), 0);
    const m = this.current();
    return top.map((e, i) => ({
      ...e,
      rank: i + 1,
      flag: flagUrl(e.country.code2, 160),
      text: m.format(e.value),
      width: max === 0 ? 0 : Math.max(2, (e.value / max) * 100),
    }));
  });

  protected readonly total = computed(() => this.candidates().length);

  protected readonly average = computed(() => {
    const list = this.candidates();
    if (!list.length) return null;
    // La densidad promedio se calcula como población total / superficie total, no como promedio de densidades.
    if (this.f.metric() === 'density') {
      const pop = list.reduce((s, e) => s + (e.country.population ?? 0), 0);
      const area = list.reduce((s, e) => s + e.country.area, 0);
      return area ? pop / area : null;
    }
    return list.reduce((s, e) => s + e.value, 0) / list.length;
  });

  protected readonly scopeLabel = computed(() => this.f.region() || 'el mundo');
}
