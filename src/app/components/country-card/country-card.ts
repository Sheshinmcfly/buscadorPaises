import { Component, computed, inject, input, output } from '@angular/core';
import { Country } from '../../models/country';
import { FavoritesService } from '../../services/favorites.service';
import { flagUrl, formatCompact } from '../../utils/format';

@Component({
  selector: 'app-country-card',
  templateUrl: './country-card.html',
  styleUrl: './country-card.css',
})
export class CountryCard {
  readonly country = input.required<Country>();
  readonly select = output<Country>();

  protected readonly favs = inject(FavoritesService);
  protected readonly flag = computed(() => flagUrl(this.country().code2, 320));
  protected readonly isFav = computed(() => this.favs.has(this.country().code));
  protected readonly compact = formatCompact;

  protected toggleFav(event: Event): void {
    event.stopPropagation();
    this.favs.toggle(this.country().code);
  }
}
