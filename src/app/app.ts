import { Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CountriesService } from './services/countries.service';
import { AppTab, Theme } from './models/country';

const THEME_KEY = 'paises-theme';

@Component({
  selector: 'app-root',
  imports: [DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly doc = inject(DOCUMENT);
  protected readonly data = inject(CountriesService);

  protected readonly theme = signal<Theme>(this.initialTheme());
  protected readonly activeTab = signal<AppTab>('explore');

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
