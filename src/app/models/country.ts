export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface Country {
  code: string;
  code2: string;
  name: string;
  officialName: string;
  nameEn: string;
  capital: string[];
  region: string;
  subregion: string;
  languages: string[];
  currencies: Currency[];
  borders: string[];
  latlng: [number, number];
  area: number;
  landlocked: boolean;
  independent: boolean;
  unMember: boolean;
  tld: string[];
  callingCode: string;
  flagEmoji: string;
  population: number | null;
  populationYear: number | null;
  gdpPerCapita: number | null;
  gdpYear: number | null;
  lifeExpectancy: number | null;
  lifeExpectancyYear: number | null;
}

export interface CountriesDataset {
  generatedAt: string;
  countries: Country[];
}

export type AppTab = 'explore' | 'compare' | 'rankings' | 'map' | 'favorites' | 'quiz';

export type Theme = 'dark' | 'light';
