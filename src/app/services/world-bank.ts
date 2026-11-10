export type HistoryMetric = 'population' | 'gdpPerCapita' | 'lifeExpectancy';

export interface HistoryPoint {
  year: number;
  population: number | null;
  gdpPerCapita: number | null;
  lifeExpectancy: number | null;
}

interface WorldBankRow {
  indicator: { id: string };
  date: string;
  value: number | null;
}

const INDICATOR_TO_METRIC: Record<string, HistoryMetric> = {
  'SP.POP.TOTL': 'population',
  'NY.GDP.PCAP.CD': 'gdpPerCapita',
  'SP.DYN.LE00.IN': 'lifeExpectancy',
};

export const worldBankHistoryUrl = (iso3: string): string =>
  `https://api.worldbank.org/v2/country/${iso3}/indicator/${Object.keys(INDICATOR_TO_METRIC).join(';')}` +
  '?source=2&format=json&date=2000:2030&per_page=500';

// La API responde [meta, filas] o, para códigos desconocidos, [{ message: [...] }].
export function parseWorldBankHistory(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw) || !Array.isArray(raw[1])) return [];

  const byYear = new Map<number, HistoryPoint>();
  for (const row of raw[1] as WorldBankRow[]) {
    const metric = INDICATOR_TO_METRIC[row.indicator?.id];
    const year = Number(row.date);
    if (!metric || !Number.isFinite(year)) continue;
    const point = byYear.get(year) ?? { year, population: null, gdpPerCapita: null, lifeExpectancy: null };
    point[metric] = row.value;
    byYear.set(year, point);
  }

  return [...byYear.values()]
    .filter((p) => p.population != null || p.gdpPerCapita != null || p.lifeExpectancy != null)
    .sort((a, b) => a.year - b.year);
}
