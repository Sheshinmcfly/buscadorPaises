import { Country } from '../models/country';
import { density, formatCompact, formatNumber, formatUsd } from './format';

export type MetricId = 'population' | 'area' | 'density' | 'gdpPerCapita' | 'lifeExpectancy';

export interface Metric {
  id: MetricId;
  label: string;
  icon: string;
  unit: string;
  value: (c: Country) => number | null;
  format: (n: number | null) => string;
  compact: (n: number | null) => string;
}

export const METRICS: Metric[] = [
  {
    id: 'population',
    label: 'Población',
    icon: 'bi-people-fill',
    unit: 'habitantes',
    value: (c) => c.population,
    format: (n) => formatNumber(n),
    compact: formatCompact,
  },
  {
    id: 'area',
    label: 'Superficie',
    icon: 'bi-bounding-box',
    unit: 'km²',
    value: (c) => c.area,
    format: (n) => (n == null ? '—' : `${formatNumber(n)} km²`),
    compact: (n) => (n == null ? '—' : `${formatCompact(n)} km²`),
  },
  {
    id: 'density',
    label: 'Densidad',
    icon: 'bi-grid-3x3',
    unit: 'hab/km²',
    value: density,
    format: (n) => (n == null ? '—' : `${formatNumber(n, 1)} hab/km²`),
    compact: (n) => (n == null ? '—' : `${formatCompact(n)} hab/km²`),
  },
  {
    id: 'gdpPerCapita',
    label: 'PIB per cápita',
    icon: 'bi-cash-coin',
    unit: 'US$',
    value: (c) => c.gdpPerCapita,
    format: formatUsd,
    compact: formatUsd,
  },
  {
    id: 'lifeExpectancy',
    label: 'Esperanza de vida',
    icon: 'bi-heart-pulse',
    unit: 'años',
    value: (c) => c.lifeExpectancy,
    format: (n) => (n == null ? '—' : `${formatNumber(n, 1)} años`),
    compact: (n) => (n == null ? '—' : `${formatNumber(n, 1)} años`),
  },
];

export const METRIC_BY_ID = Object.fromEntries(METRICS.map((m) => [m.id, m])) as Record<MetricId, Metric>;
