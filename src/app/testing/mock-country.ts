import { Country } from '../models/country';

export function mockCountry(overrides: Partial<Country> = {}): Country {
  return {
    code: 'CHL',
    code2: 'cl',
    name: 'Chile',
    officialName: 'República de Chile',
    nameEn: 'Chile',
    capital: ['Santiago'],
    region: 'América',
    subregion: 'Sudamérica',
    languages: ['Español'],
    currencies: [{ code: 'CLP', name: 'Peso chileno', symbol: '$' }],
    borders: ['ARG', 'BOL', 'PER'],
    latlng: [-30, -71],
    area: 756102,
    landlocked: false,
    independent: true,
    unMember: true,
    tld: ['.cl'],
    callingCode: '+56',
    flagEmoji: '🇨🇱',
    population: 19859921,
    populationYear: 2025,
    gdpPerCapita: 17995,
    gdpYear: 2025,
    lifeExpectancy: 81.4,
    lifeExpectancyYear: 2024,
    ...overrides,
  };
}
