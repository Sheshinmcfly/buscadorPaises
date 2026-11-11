import { Component, DOCUMENT, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CountriesService } from './services/countries.service';
import { AppTab, Country, Theme } from './models/country';
import { Explore } from './components/explore/explore';
import { SkeletonCard } from './components/skeleton-card/skeleton-card';
import { CountryDetail } from './components/country-detail/country-detail';
import { Compare, CompareState } from './components/compare/compare';
import { Rankings } from './components/rankings/rankings';
import { WorldMap } from './components/world-map/world-map';
import { Favorites } from './components/favorites/favorites';
import { Quiz } from './components/quiz/quiz';
import { FavoritesService } from './services/favorites.service';
import { MapState } from './services/map-state';
import { buildUrl, parseUrl } from './utils/url-state';

const THEME_KEY = 'paises-theme';

@Component({
  selector: 'app-root',
  imports: [DecimalPipe, Explore, SkeletonCard, CountryDetail, Compare, Rankings, WorldMap, Favorites, Quiz],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly doc = inject(DOCUMENT);
  protected readonly data = inject(CountriesService);
  protected readonly favs = inject(FavoritesService);
  private readonly compareState = inject(CompareState);
  private readonly mapState = inject(MapState);

  protected readonly theme = signal<Theme>(this.initialTheme());
  protected readonly activeTab = signal<AppTab>('explore');
  protected readonly selected = signal<Country | null>(null);
  protected readonly skeletons = Array.from({ length: 12 }, (_, i) => i);

  // Código de país pedido por la URL que todavía no se pudo resolver porque el dataset no terminó de cargar.
  private readonly pendingCode = signal<string | null>(null);

  private readonly url = computed(() =>
    buildUrl({
      tab: this.activeTab(),
      pais: this.selected()?.code ?? this.pendingCode(),
      paises: this.compareState.codes().filter((c): c is string => !!c),
    }),
  );

  protected readonly tabs: { id: AppTab; label: string; icon: string }[] = [
    { id: 'explore', label: 'Explorar', icon: 'bi-compass' },
    { id: 'compare', label: 'Comparar', icon: 'bi-layout-split' },
    { id: 'rankings', label: 'Rankings', icon: 'bi-bar-chart-line-fill' },
    { id: 'map', label: 'Mapa', icon: 'bi-globe-americas' },
    { id: 'favorites', label: 'Favoritos', icon: 'bi-heart-fill' },
    { id: 'quiz', label: 'Quiz', icon: 'bi-flag-fill' },
  ];

  constructor() {
    effect(() => {
      const theme = this.theme();
      this.doc.documentElement.setAttribute('data-bs-theme', theme);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* almacenamiento no disponible */
      }
    });

    this.applyUrlState();
    const onPopState = () => this.applyUrlState();
    window.addEventListener('popstate', onPopState);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('popstate', onPopState));

    effect(() => {
      const code = this.pendingCode();
      if (!code || this.data.loading()) return;
      this.selected.set(this.data.get(code) ?? null);
      this.pendingCode.set(null);
    });

    effect(() => {
      const next = this.url();
      untracked(() => this.writeUrl(next));
    });
  }

  protected addToCompare(country: Country): void {
    this.compareState.add(country.code);
    this.selected.set(null);
    this.activeTab.set('compare');
  }

  protected compareCodes(codes: string[]): void {
    this.compareState.setAll(codes);
    this.activeTab.set('compare');
  }

  protected showOnMap(country: Country): void {
    this.mapState.focusCode.set(country.code);
    this.selected.set(null);
    this.activeTab.set('map');
  }

  protected toggleTheme(): void {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  private applyUrlState(): void {
    const state = parseUrl(location.search);
    this.activeTab.set(state.tab);
    if (state.paises.length) this.compareState.setAll(state.paises);
    if (state.pais) {
      const country = this.data.loading() ? undefined : this.data.get(state.pais);
      if (country) this.selected.set(country);
      else this.pendingCode.set(state.pais);
    } else {
      this.selected.set(null);
      this.pendingCode.set(null);
    }
  }

  // Cambiar de tab o abrir un detalle agrega una entrada al historial (así "atrás" lo deshace).
  // Navegar entre países dentro del modal o cambiar la comparación solo reemplaza la URL actual,
  // para que cerrar el modal vuelva a donde estaba antes de abrirlo.
  private writeUrl(next: string): void {
    const current = location.pathname + location.search;
    if (next === current) return;

    const prev = parseUrl(location.search);
    const target = parseUrl(new URL(next, location.origin).search);
    const closingOwnModal = prev.pais && !target.pais && prev.tab === target.tab && history.state?.modal;

    if (closingOwnModal) {
      history.back();
    } else if (prev.tab !== target.tab || (!prev.pais && target.pais)) {
      history.pushState({ modal: !!target.pais }, '', next);
    } else {
      history.replaceState(history.state, '', next);
    }
  }

  private initialTheme(): Theme {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      /* almacenamiento no disponible */
    }
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
}
