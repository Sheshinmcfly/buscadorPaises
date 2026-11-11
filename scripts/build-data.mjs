// Genera public/data/countries.json desde mledoze/countries + indicadores del Banco Mundial.
// Uso: node scripts/build-data.mjs
import { writeFile, mkdir } from 'node:fs/promises';

const MLEDOZE_URL = 'https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json';
const WB_URL = (indicator) =>
  `https://api.worldbank.org/v2/country/all/indicator/${indicator}?format=json&mrnev=1&per_page=500`;

const INDICATORS = {
  population: 'SP.POP.TOTL',
  gdpPerCapita: 'NY.GDP.PCAP.CD',
  lifeExpectancy: 'SP.DYN.LE00.IN',
};

const REGIONS = {
  Africa: 'África',
  Americas: 'América',
  Asia: 'Asia',
  Europe: 'Europa',
  Oceania: 'Oceanía',
  Antarctic: 'Antártida',
};

const SUBREGIONS = {
  'Northern Africa': 'África del Norte',
  'Western Africa': 'África Occidental',
  'Middle Africa': 'África Central',
  'Eastern Africa': 'África Oriental',
  'Southern Africa': 'África Austral',
  'North America': 'América del Norte',
  'Central America': 'Centroamérica',
  Caribbean: 'Caribe',
  'South America': 'Sudamérica',
  'Central Asia': 'Asia Central',
  'Eastern Asia': 'Asia Oriental',
  'South-Eastern Asia': 'Sudeste Asiático',
  'Southern Asia': 'Asia del Sur',
  'Western Asia': 'Asia Occidental',
  'Northern Europe': 'Europa del Norte',
  'Western Europe': 'Europa Occidental',
  'Eastern Europe': 'Europa del Este',
  'Southern Europe': 'Europa del Sur',
  'Central Europe': 'Europa Central',
  'Southeast Europe': 'Europa del Sudeste',
  'Australia and New Zealand': 'Australia y Nueva Zelanda',
  Melanesia: 'Melanesia',
  Micronesia: 'Micronesia',
  Polynesia: 'Polinesia',
};

const CAPITALS_ES = {
  Tokyo: 'Tokio', Beijing: 'Pekín', Moscow: 'Moscú', London: 'Londres', 'Washington D.C.': 'Washington D. C.',
  Berlin: 'Berlín', Paris: 'París', Rome: 'Roma', Athens: 'Atenas', Lisbon: 'Lisboa', Brussels: 'Bruselas',
  Copenhagen: 'Copenhague', Stockholm: 'Estocolmo', Warsaw: 'Varsovia', Prague: 'Praga', Vienna: 'Viena',
  Bucharest: 'Bucarest', Kyiv: 'Kiev', Bern: 'Berna', Reykjavik: 'Reikiavik', Dublin: 'Dublín',
  Belgrade: 'Belgrado', Sofia: 'Sofía', Valletta: 'La Valeta', Luxembourg: 'Luxemburgo', Monaco: 'Mónaco',
  'Vatican City': 'Ciudad del Vaticano', Tehran: 'Teherán', Baghdad: 'Bagdad', Riyadh: 'Riad',
  'Kuwait City': 'Kuwait', Muscat: 'Mascate', "Sana'a": 'Saná', Damascus: 'Damasco', Amman: 'Amán',
  Jerusalem: 'Jerusalén', Cairo: 'El Cairo', Tripoli: 'Trípoli', Tunis: 'Túnez', Algiers: 'Argel',
  'Addis Ababa': 'Adís Abeba', 'Cape Town': 'Ciudad del Cabo', 'New Delhi': 'Nueva Delhi',
  Kathmandu: 'Katmandú', Dhaka: 'Daca', Hanoi: 'Hanói', Seoul: 'Seúl', Taipei: 'Taipéi',
  'Ulan Bator': 'Ulán Bator', Singapore: 'Singapur', Jakarta: 'Yakarta', 'Mexico City': 'Ciudad de México',
  Havana: 'La Habana', 'Panama City': 'Ciudad de Panamá', 'Guatemala City': 'Ciudad de Guatemala',
  'Brasília': 'Brasilia', 'Port-au-Prince': 'Puerto Príncipe', Tbilisi: 'Tiflis', Yerevan: 'Ereván',
  Baku: 'Bakú', 'Chișinău': 'Chisináu', Tashkent: 'Taskent', Bishkek: 'Biskek', Dushanbe: 'Dusambé',
  Ashgabat: 'Asjabad', Ljubljana: 'Liubliana', 'Andorra la Vella': 'Andorra la Vieja',
  'Port of Spain': 'Puerto España', Khartoum: 'Jartum', Mogadishu: 'Mogadiscio', Djibouti: 'Yibuti',
  "N'Djamena": 'Yamena', Ouagadougou: 'Uagadugú', 'São Tomé': 'Santo Tomé', Naypyidaw: 'Naipyidó',
  'Phnom Penh': 'Nom Pen', Vientiane: 'Vientián', Thimphu: 'Timbu', 'Kuala Lumpur': 'Kuala Lumpur',
  Nicosia: 'Nicosia', 'Abu Dhabi': 'Abu Dabi', Islamabad: 'Islamabad', Kabul: 'Kabul',
};

const languageNames =new Intl.DisplayNames(['es'], { type: 'language', fallback: 'none' });
const currencyNames = new Intl.DisplayNames(['es'], { type: 'currency', fallback: 'none' });

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function getIndicator(code) {
  const [, rows] = await getJson(WB_URL(code));
  const byIso3 = new Map();
  for (const r of rows ?? []) {
    if (r.countryiso3code && r.value != null) {
      byIso3.set(r.countryiso3code, { value: r.value, year: Number(r.date) });
    }
  }
  return byIso3;
}

function languageEs(code, fallback) {
  try {
    const name = languageNames.of(code);
    if (name && name !== code) return name.charAt(0).toUpperCase() + name.slice(1);
  } catch { /* código no reconocido por ICU */ }
  return fallback;
}

function currencyEs(code, fallback) {
  try {
    const name = currencyNames.of(code);
    if (name && name !== code) return name.charAt(0).toUpperCase() + name.slice(1);
  } catch { /* código no reconocido por ICU */ }
  return fallback;
}

const round = (n, d) => (n == null ? null : Math.round(n * 10 ** d) / 10 ** d);

const [raw, ...indicatorMaps] = await Promise.all([
  getJson(MLEDOZE_URL),
  ...Object.values(INDICATORS).map(getIndicator),
]);
const ind = Object.fromEntries(Object.keys(INDICATORS).map((k, i) => [k, indicatorMaps[i]]));

const countries = raw
  .map((c) => {
    const es = c.translations?.spa;
    const pop = ind.population.get(c.cca3);
    const gdp = ind.gdpPerCapita.get(c.cca3);
    const life = ind.lifeExpectancy.get(c.cca3);
    return {
      code: c.cca3,
      code2: c.cca2.toLowerCase(),
      name: es?.common ?? c.name.common,
      officialName: es?.official ?? c.name.official,
      nameEn: c.name.common,
      capital: (c.capital ?? []).map((cap) => CAPITALS_ES[cap] ?? cap),
      region: REGIONS[c.region] ?? c.region,
      subregion: SUBREGIONS[c.subregion] ?? c.subregion ?? '',
      languages: Object.entries(c.languages ?? {}).map(([code, name]) => languageEs(code, name)),
      currencies: Object.entries(c.currencies ?? {}).map(([code, cur]) => ({
        code,
        name: currencyEs(code, cur.name),
        symbol: cur.symbol ?? '',
      })),
      borders: c.borders ?? [],
      latlng: c.latlng,
      area: c.area,
      landlocked: c.landlocked,
      independent: c.independent,
      unMember: c.unMember,
      tld: c.tld ?? [],
      callingCode: c.idd?.root ? c.idd.root + (c.idd.suffixes?.length === 1 ? c.idd.suffixes[0] : '') : '',
      population: pop?.value ?? null,
      populationYear: pop?.year ?? null,
      gdpPerCapita: round(gdp?.value, 0),
      gdpYear: gdp?.year ?? null,
      lifeExpectancy: round(life?.value, 1),
      lifeExpectancyYear: life?.year ?? null,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'es'));

// Una respuesta parcial de las APIs no debe pisar un dataset bueno: se aborta sin escribir.
const withPopulation = countries.filter((c) => c.population != null).length;
if (countries.length < 240 || withPopulation < 200) {
  throw new Error(`Dataset incompleto (${countries.length} países, ${withPopulation} con población): no se escribe.`);
}

await mkdir(new URL('../public/data/', import.meta.url), { recursive: true });
await writeFile(
  new URL('../public/data/countries.json', import.meta.url),
  JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), countries }),
);

console.log(`countries.json: ${countries.length} países · ${withPopulation} con población · ${countries.filter((c) => c.gdpPerCapita != null).length} con PIB`);
