import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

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
          { code: 'CHL', name: 'Chile', region: 'América', population: 2e7 },
          { code: 'JPN', name: 'Japón', region: 'Asia', population: 1.2e8 },
        ],
      });
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('actualizados 2026-11-09');
    expect(text).toContain('regiones');
  });
});
