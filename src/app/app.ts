import { Component, DOCUMENT, effect, inject, signal } from '@angular/core';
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

  protected readonly theme = signal<Theme>(this.initialTheme());
  protected readonly activeTab = signal<AppTab>('explore');
  protected readonly selected = signal<Country | null>(null);
  protected readonly skeletons = Array.from({ length: 12 }, (_, i) => i);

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
  }

  protected readonly favs = inject(FavoritesService);
  private readonly compareState = inject(CompareState);
  private readonly mapState = inject(MapState);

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
