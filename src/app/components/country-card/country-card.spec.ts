import { TestBed } from '@angular/core/testing';
import { CountryCard } from './country-card';
import { FavoritesService } from '../../services/favorites.service';
import { mockCountry } from '../../testing/mock-country';

describe('CountryCard', () => {
  beforeEach(() => localStorage.clear());

  function render() {
    const fixture = TestBed.createComponent(CountryCard);
    fixture.componentRef.setInput('country', mockCountry());
    fixture.detectChanges();
    const selected: string[] = [];
    fixture.componentInstance.select.subscribe((c) => selected.push(c.code));
    return { fixture, el: fixture.nativeElement as HTMLElement, selected };
  }

  it('abre el detalle desde el botón del nombre', () => {
    const { el, selected } = render();
    el.querySelector<HTMLButtonElement>('.card-link')!.click();
    expect(selected).toEqual(['CHL']);
  });

  it('el favorito alterna sin abrir el detalle', () => {
    const { fixture, el, selected } = render();
    const fav = el.querySelector<HTMLButtonElement>('.fav-btn')!;
    fav.click();
    fixture.detectChanges();
    expect(TestBed.inject(FavoritesService).has('CHL')).toBe(true);
    expect(fav.getAttribute('aria-pressed')).toBe('true');
    expect(selected).toEqual([]);
  });

  it('no usa roles ARIA inválidos ni botones anidados', () => {
    const { el } = render();
    expect(el.querySelector('[role="button"]')).toBeNull();
    expect(el.querySelector('button button')).toBeNull();
  });
});
