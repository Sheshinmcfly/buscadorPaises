import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { FavoritesService } from '../../services/favorites.service';
import { HistoryMetric, parseWorldBankHistory, worldBankHistoryUrl } from '../../services/world-bank';
import { HistoryChart } from '../history-chart/history-chart';
import { density, flagUrl, formatNumber, formatUsd } from '../../utils/format';

interface Fact {
  icon: string;
  label: string;
  value: string;
  note?: string;
}

@Component({
  selector: 'app-country-detail',
  imports: [HistoryChart],
  templateUrl: './country-detail.html',
  styleUrl: './country-detail.css',
  host: { '(document:keydown.escape)': 'close.emit()' },
})
export class CountryDetail {
  readonly country = input.required<Country>();
  readonly close = output<void>();
  readonly selectCountry = output<Country>();
  readonly compare = output<Country>();
  readonly showOnMap = output<Country>();

  private readonly data = inject(CountriesService);
  protected readonly favs = inject(FavoritesService);
  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');

  protected readonly flag = computed(() => flagUrl(this.country().code2, 640));
  protected readonly isFav = computed(() => this.favs.has(this.country().code));

  protected readonly borders = computed(() =>
    this.country()
      .borders.map((code) => this.data.get(code))
      .filter((c): c is Country => !!c)
      .map((c) => ({ country: c, flag: flagUrl(c.code2, 160) })),
  );

  protected readonly facts = computed<Fact[]>(() => {
    const c = this.country();
    const year = (y: number | null) => (y ? `(${y})` : undefined);
    return [
      { icon: 'bi-building', label: 'Capital', value: c.capital.join(', ') || '—' },
      { icon: 'bi-globe2', label: 'Región', value: c.subregion ? `${c.region} · ${c.subregion}` : c.region },
      { icon: 'bi-people-fill', label: 'Población', value: formatNumber(c.population), note: year(c.populationYear) },
      { icon: 'bi-bounding-box', label: 'Superficie', value: `${formatNumber(c.area)} km²` },
      { icon: 'bi-grid-3x3', label: 'Densidad', value: density(c) == null ? '—' : `${formatNumber(density(c), 1)} hab/km²` },
      { icon: 'bi-cash-coin', label: 'PIB per cápita', value: formatUsd(c.gdpPerCapita), note: year(c.gdpYear) },
      {
        icon: 'bi-heart-pulse',
        label: 'Esperanza de vida',
        value: c.lifeExpectancy == null ? '—' : `${formatNumber(c.lifeExpectancy, 1)} años`,
        note: year(c.lifeExpectancyYear),
      },
      { icon: 'bi-telephone', label: 'Prefijo', value: c.callingCode || '—' },
      { icon: 'bi-link-45deg', label: 'Dominio', value: c.tld.join(', ') || '—' },
      { icon: 'bi-upc', label: 'Código ISO', value: `${c.code} · ${c.code2.toUpperCase()}` },
    ];
  });

  protected readonly metrics: { id: HistoryMetric; label: string }[] = [
    { id: 'population', label: 'Población' },
    { id: 'gdpPerCapita', label: 'PIB per cápita' },
    { id: 'lifeExpectancy', label: 'Esperanza de vida' },
  ];
  protected readonly metric = signal<HistoryMetric>('population');

  protected readonly history = httpResource(() => worldBankHistoryUrl(this.country().code), {
    parse: parseWorldBankHistory,
    defaultValue: [],
  });

  protected readonly hasMetric = computed(() => this.history.value().some((p) => p[this.metric()] != null));

  constructor() {
    const doc = inject(DOCUMENT);
    const opener = doc.activeElement as HTMLElement | null;
    doc.body.classList.add('overflow-hidden');
    inject(DestroyRef).onDestroy(() => {
      doc.body.classList.remove('overflow-hidden');
      // Devuelve el foco a quien abrió el modal (si sigue en la página).
      if (opener?.isConnected) opener.focus();
    });

    effect(() => {
      this.country();
      const el = this.dialog().nativeElement;
      el.scrollTop = 0;
      el.focus();
    });
  }

  protected toggleFav(): void {
    this.favs.toggle(this.country().code);
  }
}
