import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Rankings, RankingsFilters } from './rankings';
import { mockCountry } from '../../testing/mock-country';

const countries = [
  mockCountry({ code: 'CHL', code2: 'cl', name: 'Chile', region: 'América', population: 20, area: 100 }),
  mockCountry({ code: 'BRA', code2: 'br', name: 'Brasil', region: 'América', population: 200, area: 1000 }),
  mockCountry({ code: 'JPN', code2: 'jp', name: 'Japón', region: 'Asia', population: 120, area: 50 }),
  mockCountry({ code: 'MAC', code2: 'mo', name: 'Macao', region: 'Asia', population: 1, area: 0.1, independent: false }),
];

function names(el: HTMLElement): string[] {
  return [...el.querySelectorAll('.ranking .name')].map((n) => n.textContent!.trim());
}

describe('Rankings', () => {
  let el: HTMLElement;
  let filters: RankingsFilters;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    filters = TestBed.inject(RankingsFilters);
    filters.metric.set('population');
    filters.region.set('');
    filters.order.set('desc');
    filters.onlyIndependent.set(true);

    const fixture = TestBed.createComponent(Rankings);
    el = fixture.nativeElement;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('data/countries.json')
      .flush({ generatedAt: '2026-11-09', countries });
    await fixture.whenStable();
  });

  it('ordena de mayor a menor y excluye territorios', () => {
    expect(names(el)).toEqual(['Brasil', 'Japón', 'Chile']);
  });

  it('incluye territorios cuando se desactiva el filtro', () => {
    filters.order.set('asc');
    filters.onlyIndependent.set(false);
    TestBed.tick();
    expect(names(el)[0]).toBe('Macao');
  });

  it('filtra por región y por indicador', () => {
    filters.region.set('Asia');
    filters.metric.set('density');
    TestBed.tick();
    expect(names(el)).toEqual(['Japón']);
  });
});
