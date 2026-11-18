# AtlasMundi · Buscador de países

Atlas interactivo de los 250 países y territorios del mundo, hecho con **Angular 22** (zoneless + Signals). Permite explorar, comparar, rankear y ubicar países en un mapa, con datos demográficos y económicos del Banco Mundial, y trae un quiz de banderas.

**Aplicación en línea:** https://victorious-pond-0fe11980f.6.azurestaticapps.net

![Explorar](docs/screenshots/01-explorar.png)

## Funcionalidades

| Tab | Qué hace |
|-----|----------|
| **Explorar** | Búsqueda sin acentos por nombre (español o inglés) o capital, filtros por región y subregión, orden por población, superficie, densidad o PIB per cápita, paginación incremental y país aleatorio. |
| **Detalle** | Modal con 10 indicadores, idiomas, monedas, países limítrofes navegables y gráfico histórico 2000–2025 (población, PIB per cápita, esperanza de vida) consultado en vivo al Banco Mundial. |
| **Comparar** | Hasta 3 países lado a lado: barras por indicador con el máximo marcado, tabla de datos generales y aviso de fronteras compartidas. |
| **Rankings** | Top 10 por indicador, filtrable por región, de mayor a menor o al revés, con opción de excluir territorios dependientes. |
| **Mapa** | Mapa mundial con una burbuja por país: tamaño según el indicador elegido y color por región. "Ver en el mapa" desde el detalle centra el país. |
| **Favoritos** | Lista persistente con estadísticas agregadas y acceso directo al comparador. |
| **Quiz** | "Adivina la bandera" en dos modos (bandera → país y país → bandera), 10 rondas, bonus por racha y récords guardados. Se juega también con teclado (1–4 y Enter). |

Además: tema claro/oscuro persistente, diseño responsive (en móvil el detalle se abre como hoja inferior), skeleton loaders y soporte de `prefers-reduced-motion`.

**Links compartibles.** La URL refleja la tab, el país abierto y los países comparados, y el botón "atrás" del navegador funciona como se espera. Por ejemplo:

- [`?tab=comparar&paises=CHL,ARG,PER`](https://victorious-pond-0fe11980f.6.azurestaticapps.net/?tab=comparar&paises=CHL,ARG,PER) abre esa comparación.
- [`?pais=JPN`](https://victorious-pond-0fe11980f.6.azurestaticapps.net/?pais=JPN) abre el detalle de Japón.

## Capturas

| Detalle del país | Evolución histórica |
|---|---|
| ![Detalle](docs/screenshots/02-detalle.png) | ![Historia](docs/screenshots/03-detalle-historia.png) |
| **Comparar** | **Rankings** |
| ![Comparar](docs/screenshots/04-comparar.png) | ![Rankings](docs/screenshots/05-rankings.png) |
| **Mapa** | **Quiz** |
| ![Mapa](docs/screenshots/06-mapa.png) | ![Quiz](docs/screenshots/07-quiz.png) |

<p align="center"><img src="docs/screenshots/08-movil.png" alt="Vista móvil" width="300"></p>

## Stack

- **Angular 22**: componentes standalone, aplicación *zoneless*, Signals (`signal`, `computed`, `linkedSignal`, `effect`), `httpResource`, signal inputs/outputs y control flow (`@if`, `@for`, `@switch`, `@defer`).
- **TypeScript 6**
- **Bootstrap 5.3** + **Bootstrap Icons**, con tokens CSS propios para el tema claro/oscuro.
- **Chart.js 4** para la serie histórica y **Leaflet 1.9** con teselas de OpenStreetMap para el mapa.
- **Vitest** para los tests unitarios.

## Decisiones técnicas

**Datos propios en vez de depender de una API frágil.** La versión original (2022) consumía REST Countries v2. Esa API dio de baja las versiones 1 a 4 y la v5 exige una API key, que en una app solo frontend quedaría expuesta. Ahora `scripts/build-data.mjs` genera un `countries.json` estático (≈150 KB) combinando el dataset abierto [mledoze/countries](https://github.com/mledoze/countries) con los últimos indicadores del Banco Mundial, y traduce capitales, idiomas y monedas al español. En tiempo de ejecución solo se consulta al Banco Mundial para la serie histórica del detalle, con manejo de error y reintento.

**Estado con Signals, sin librerías de estado.** Cada feature tiene su servicio raíz con signals (`ExploreFilters`, `CompareState`, `RankingsFilters`, `MapState`, `FavoritesService`, `QuizRecords`), así los filtros y selecciones sobreviven al cambiar de tab. Los datos derivados son `computed`. La URL se sincroniza con un `computed` y la History API, sin necesidad del router: abrir un detalle o cambiar de tab agrega una entrada al historial, y navegar dentro del detalle solo la reemplaza.

**Carga diferida de lo pesado.** Chart.js y Leaflet viven en chunks `@defer`: se descargan recién al abrir un detalle o el mapa. La carga inicial transfiere unos 112 KB.

**Lógica pura y testeable.** El armado del quiz (Fisher-Yates con generador aleatorio inyectable y distractores de la misma región), el puntaje, el parser del Banco Mundial y los formateadores son funciones puras con tests propios.

**Accesibilidad.** Buscador con patrón *combobox* ARIA (flechas, Enter, Escape), tabs y botones con nombre accesible también en su versión solo-ícono, modal con `aria-modal` y cierre con Escape, contraste revisado en ambos temas y animaciones que respetan `prefers-reduced-motion`.

## Cómo ejecutarlo

Requiere Node.js 22.22.3+, 24.15+ o 26+ (mínimo exigido por Angular CLI 22).

```bash
npm install
npm start          # servidor de desarrollo en http://localhost:4200
npm test           # tests unitarios (Vitest)
npm run build      # build de producción en dist/paises-app/browser
npm run data       # regenera public/data/countries.json con datos frescos
```

## Despliegue

Publicado en **Azure Static Web Apps** (plan Free). Cada push ejecuta el pipeline de Azure DevOps definido en `azure-pipelines.yml`: instala dependencias, corre los tests, regenera el dataset con los últimos datos del Banco Mundial y hace el build; si el push es a `main` y todo pasa, despliega la nueva versión automáticamente. Además corre solo el día 1 de cada mes para mantener los datos al día. Si las APIs externas fallan o responden incompletas, el build usa el dataset del repo. Los headers de seguridad (CSP incluida) y la caché se configuran en `public/staticwebapp.config.json`.

## Estructura

```
scripts/build-data.mjs        Genera el dataset (mledoze + Banco Mundial)
public/data/countries.json    Dataset generado
src/app/
  components/                 Una carpeta por componente (explore, country-detail, compare,
                              rankings, world-map, favorites, quiz, country-card, ...)
  services/                   Datos, favoritos, estado del mapa y cliente del Banco Mundial
  utils/                      Formato, indicadores compartidos y lógica del quiz
  models/                     Tipos del dominio
```

## Fuentes de datos

- Países: [mledoze/countries](https://github.com/mledoze/countries), licencia ODbL.
- Indicadores: [Banco Mundial – World Development Indicators](https://data.worldbank.org/), licencia CC BY 4.0.
- Banderas: [flagcdn.com](https://flagcdn.com/).
- Mapa: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright).

## Historia

La primera versión (2022) era un buscador básico en Angular 14 con NgModules: búsqueda por país, capital o región y una vista de detalle. En 2026 se reescribió desde cero sobre Angular 22, con un dataset propio y las seis secciones actuales.
