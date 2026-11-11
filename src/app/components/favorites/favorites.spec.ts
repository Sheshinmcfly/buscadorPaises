import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Favorites } from './favorites';
import { FavoritesService } from '../../services/favorites.service';
import { mockCountry } from '../../testing/mock-country';

describe('Favorites', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  async function render() {
    const fixture = TestBed.createComponent(Favorites);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('data/countries.json')
      .flush({
        generatedAt: '2026-11-09',
        countries: [
          mockCountry(),
          mockCountry({ code: 'JPN', code2: 'jp', name: 'Japón', region: 'Asia' }),
          mockCountry({ code: 'DEU', code2: 'de', name: 'Alemania', region: 'Europa' }),
          mockCountry({ code: 'BRA', code2: 'br', name: 'Brasil' }),
        ],
      });
    await fixture.whenStable();
    return fixture;
  }

  it('muestra el estado vacío sin favoritos', async () => {
    const fixture = await render();
    expect(fixture.nativeElement.textContent).toContain('Todavía no tienes favoritos');
  });

  it('emite los primeros 3 códigos al comparar', async () => {
    ['CHL', 'JPN', 'DEU', 'BRA'].forEach((c) => TestBed.inject(FavoritesService).toggle(c));
    const fixture = await render();
    const emitted: string[][] = [];
    fixture.componentInstance.compare.subscribe((codes) => emitted.push(codes));

    const btn = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].find((b) =>
      b.textContent!.includes('Comparar'),
    )!;
    btn.click();

    expect(emitted).toEqual([['CHL', 'JPN', 'DEU']]);
    expect(fixture.nativeElement.querySelectorAll('app-country-card').length).toBe(4);
  });
});
