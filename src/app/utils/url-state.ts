import { AppTab } from '../models/country';

export interface UrlState {
  tab: AppTab;
  pais: string | null;
  paises: string[];
}

const TAB_SLUGS: Record<AppTab, string> = {
  explore: 'explorar',
  compare: 'comparar',
  rankings: 'rankings',
  map: 'mapa',
  favorites: 'favoritos',
  quiz: 'quiz',
};

const SLUG_TO_TAB = Object.fromEntries(Object.entries(TAB_SLUGS).map(([tab, slug]) => [slug, tab])) as Record<
  string,
  AppTab
>;

const CODE = /^[A-Z]{3}$/;
const MAX_COMPARE = 3;

const normalizeCode = (value: string | null): string | null => {
  const code = value?.trim().toUpperCase() ?? '';
  return CODE.test(code) ? code : null;
};

export function parseUrl(search: string): UrlState {
  const params = new URLSearchParams(search);
  const tab = SLUG_TO_TAB[params.get('tab') ?? ''] ?? 'explore';
  const paises = [
    ...new Set((params.get('paises') ?? '').split(',').map(normalizeCode).filter((c): c is string => !!c)),
  ].slice(0, MAX_COMPARE);
  return { tab, pais: normalizeCode(params.get('pais')), paises: tab === 'compare' ? paises : [] };
}

export function buildUrl(state: UrlState): string {
  const params = new URLSearchParams();
  if (state.tab !== 'explore') params.set('tab', TAB_SLUGS[state.tab]);
  if (state.tab === 'compare' && state.paises.length) params.set('paises', state.paises.join(','));
  if (state.pais) params.set('pais', state.pais);
  // URLSearchParams codifica las comas; se dejan legibles porque los códigos ISO no las necesitan escapadas.
  const query = params.toString().replace(/%2C/g, ',');
  return query ? `/?${query}` : '/';
}
