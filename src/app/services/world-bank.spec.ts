import { parseWorldBankHistory, worldBankHistoryUrl } from './world-bank';

const row = (id: string, date: string, value: number | null) => ({ indicator: { id }, date, value });

describe('parseWorldBankHistory', () => {
  it('agrupa los indicadores por año y ordena ascendente', () => {
    const points = parseWorldBankHistory([
      { page: 1 },
      [
        row('SP.POP.TOTL', '2024', 19_800_000),
        row('NY.GDP.PCAP.CD', '2024', 17_000),
        row('SP.POP.TOTL', '2023', 19_600_000),
        row('SP.DYN.LE00.IN', '2023', 81.2),
      ],
    ]);

    expect(points.map((p) => p.year)).toEqual([2023, 2024]);
    expect(points[0]).toEqual({ year: 2023, population: 19_600_000, gdpPerCapita: null, lifeExpectancy: 81.2 });
    expect(points[1].gdpPerCapita).toBe(17_000);
  });

  it('descarta años sin ningún valor', () => {
    const points = parseWorldBankHistory([{}, [row('SP.POP.TOTL', '2025', null), row('SP.POP.TOTL', '2024', 5)]]);
    expect(points.map((p) => p.year)).toEqual([2024]);
  });

  it('devuelve vacío ante la respuesta de error de la API', () => {
    expect(parseWorldBankHistory([{ message: [{ id: '120', value: 'Invalid value' }] }])).toEqual([]);
    expect(parseWorldBankHistory(null)).toEqual([]);
  });

  it('pide los tres indicadores en una sola URL', () => {
    expect(worldBankHistoryUrl('CHL')).toContain('/country/CHL/indicator/SP.POP.TOTL;NY.GDP.PCAP.CD;SP.DYN.LE00.IN');
  });
});
