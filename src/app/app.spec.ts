import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { mockCountry } from './testing/mock-country';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('crea la app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renderiza las 6 tabs', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const tabs = (fixture.nativeElement as HTMLElement).querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(6);
  });

  it('muestra las estadísticas al cargar el dataset', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('data/countries.json')
      .flush({
        generatedAt: '2026-11-09',
        countries: [
          mockCountry(),
          mockCountry({ code: 'JPN', code2: 'jp', name: 'Japón', region: 'Asia', capital: ['Tokio'] }),
        ],
      });
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('actualizados 2026-11-09');
    expect(text).toContain('regiones');
    expect(text).toContain('Japón');
    expect(text).toContain('2 resultados');
  });
});
