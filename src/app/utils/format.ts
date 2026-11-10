import { Country } from '../models/country';

const compactFmt = new Intl.NumberFormat('es', { notation: 'compact', maximumSignificantDigits: 3 });
const usdFmt = new Intl.NumberFormat('es', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const flagUrl = (code2: string, width: 160 | 320 | 640 = 320): string =>
  `https://flagcdn.com/w${width}/${code2}.png`;

export function formatNumber(n: number | null | undefined, digits = 0): string {
  return n == null ? '—' : new Intl.NumberFormat('es', { maximumFractionDigits: digits }).format(n);
}

export function formatCompact(n: number | null | undefined): string {
  return n == null ? '—' : compactFmt.format(n);
}

export function formatUsd(n: number | null | undefined): string {
  return n == null ? '—' : usdFmt.format(n);
}

export function density(c: Country): number | null {
  return c.population != null && c.area > 0 ? c.population / c.area : null;
}

export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

export function matchesQuery(c: Country, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  return [c.name, c.nameEn, c.officialName, ...c.capital].some((v) => normalize(v).includes(normalizedQuery));
}
