import { mockCountry } from '../testing/mock-country';
import { density, formatNumber, matchesQuery, normalize } from './format';

describe('format utils', () => {
  it('normaliza acentos y mayúsculas', () => {
    expect(normalize('Japón')).toBe('japon');
    expect(normalize('BOGOTÁ')).toBe('bogota');
  });

  it('busca por nombre en español, en inglés y por capital', () => {
    const japan = mockCountry({ name: 'Japón', nameEn: 'Japan', officialName: 'Japón', capital: ['Tokio'] });
    expect(matchesQuery(japan, 'japon')).toBe(true);
    expect(matchesQuery(japan, 'japan')).toBe(true);
    expect(matchesQuery(japan, 'toki')).toBe(true);
    expect(matchesQuery(japan, 'chile')).toBe(false);
    expect(matchesQuery(japan, '')).toBe(true);
  });

  it('calcula la densidad y tolera datos faltantes', () => {
    expect(density(mockCountry({ population: 1000, area: 10 }))).toBe(100);
    expect(density(mockCountry({ population: null }))).toBeNull();
    expect(density(mockCountry({ area: 0 }))).toBeNull();
  });

  it('muestra guion para valores nulos', () => {
    expect(formatNumber(null)).toBe('—');
  });
});
