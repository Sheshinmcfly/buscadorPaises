import { buildUrl, parseUrl } from './url-state';

describe('url-state', () => {
  it('sin parámetros abre Explorar sin país', () => {
    expect(parseUrl('')).toEqual({ tab: 'explore', pais: null, paises: [] });
    expect(buildUrl({ tab: 'explore', pais: null, paises: [] })).toBe('/');
  });

  it('lee tab, país y comparación', () => {
    expect(parseUrl('?tab=comparar&paises=chl,ARG,per&pais=jpn')).toEqual({
      tab: 'compare',
      pais: 'JPN',
      paises: ['CHL', 'ARG', 'PER'],
    });
  });

  it('descarta valores inválidos, duplicados y el exceso de países', () => {
    expect(parseUrl('?tab=inventada&pais=<script>')).toEqual({ tab: 'explore', pais: null, paises: [] });
    expect(parseUrl('?tab=comparar&paises=CHL,CHL,XX,ARG,PER,BRA').paises).toEqual(['CHL', 'ARG', 'PER']);
  });

  it('solo considera los países comparados en la tab Comparar', () => {
    expect(parseUrl('?tab=mapa&paises=CHL,ARG').paises).toEqual([]);
    expect(buildUrl({ tab: 'map', pais: null, paises: ['CHL'] })).toBe('/?tab=mapa');
  });

  it('arma URLs legibles e ida y vuelta consistente', () => {
    const state = { tab: 'compare' as const, pais: 'DEU', paises: ['CHL', 'ARG'] };
    const url = buildUrl(state);
    expect(url).toBe('/?tab=comparar&paises=CHL,ARG&pais=DEU');
    expect(parseUrl(url.slice(1))).toEqual(state);
  });
});
