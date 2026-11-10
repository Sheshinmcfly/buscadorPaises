import { Component, computed, inject, output, signal } from '@angular/core';
import { Country } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { FavoritesService } from '../../services/favorites.service';
import { CountryCard } from '../country-card/country-card';
import { COMPARE_SLOTS } from '../compare/compare';
import { formatCompact } from '../../utils/format';

@Component({
  selector: 'app-favorites',
  imports: [CountryCard],
  templateUrl: './favorites.html',
  styleUrl: './favorites.css',
})
export class Favorites {
  readonly select = output<Country>();
  readonly explore = output<void>();
  readonly compare = output<string[]>();

  private readonly data = inject(CountriesService);
  protected readonly favs = inject(FavoritesService);
  protected readonly confirmingClear = signal(false);
  protected readonly compareSlots = COMPARE_SLOTS;

  protected readonly countries = computed(() =>
    this.favs
      .codes()
      .map((code) => this.data.get(code))
      .filter((c): c is Country => !!c),
  );

  protected readonly stats = computed(() => {
    const list = this.countries();
    return [
      { label: 'países', value: String(list.length) },
      { label: 'habitantes', value: formatCompact(list.reduce((s, c) => s + (c.population ?? 0), 0)) },
      { label: 'km²', value: formatCompact(list.reduce((s, c) => s + c.area, 0)) },
      { label: list.length === 1 ? 'región' : 'regiones', value: String(new Set(list.map((c) => c.region)).size) },
    ];
  });

  protected compareFirst(): void {
    this.compare.emit(this.countries().slice(0, COMPARE_SLOTS).map((c) => c.code));
  }

  protected clear(): void {
    this.favs.clear();
    this.confirmingClear.set(false);
  }
}
