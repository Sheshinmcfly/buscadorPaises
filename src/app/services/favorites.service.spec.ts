import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';

const KEY = 'paises-favoritos';

describe('FavoritesService', () => {
  beforeEach(() => localStorage.clear());

  it('agrega y quita con toggle', () => {
    const favs = TestBed.inject(FavoritesService);
    favs.toggle('CHL');
    favs.toggle('JPN');
    favs.toggle('CHL');
    expect(favs.codes()).toEqual(['JPN']);
    expect(favs.has('JPN')).toBe(true);
    expect(favs.count()).toBe(1);
  });

  it('persiste en localStorage', () => {
    const favs = TestBed.inject(FavoritesService);
    favs.toggle('DEU');
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(['DEU']);
  });

  it('restaura lo guardado e ignora datos corruptos', () => {
    localStorage.setItem(KEY, JSON.stringify(['BRA', 42, null]));
    expect(TestBed.inject(FavoritesService).codes()).toEqual(['BRA']);
  });

  it('arranca vacío si el JSON es inválido', () => {
    localStorage.setItem(KEY, '{roto');
    expect(TestBed.inject(FavoritesService).codes()).toEqual([]);
  });
});
