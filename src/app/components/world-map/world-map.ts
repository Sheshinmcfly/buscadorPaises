import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { Country, Theme } from '../../models/country';
import { CountriesService } from '../../services/countries.service';
import { MapState } from '../../services/map-state';
import { METRICS, METRIC_BY_ID, MetricId } from '../../utils/metrics';

export const REGION_COLORS: Record<string, string> = {
  África: '#f59e0b',
  América: '#ef4444',
  Antártida: '#94a3b8',
  Asia: '#a855f7',
  Europa: '#3b82f6',
  Oceanía: '#14b8a6',
};

const TILES_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

@Component({
  selector: 'app-world-map',
  templateUrl: './world-map.html',
  styleUrl: './world-map.css',
})
export class WorldMap {
  readonly theme = input.required<Theme>();
  readonly select = output<Country>();

  private readonly data = inject(CountriesService);
  protected readonly state = inject(MapState);
  protected readonly metrics = METRICS;
  protected readonly regions = Object.entries(REGION_COLORS).map(([name, color]) => ({ name, color }));
  protected readonly current = computed(() => METRIC_BY_ID[this.state.metric()]);

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('map');
  private readonly ready = signal(false);
  private map?: L.Map;
  private readonly bubbles = L.layerGroup();
  private readonly markers = new Map<string, L.CircleMarker>();

  constructor() {
    afterNextRender(() => {
      this.map = L.map(this.host().nativeElement, {
        center: [20, 10],
        zoom: 2,
        minZoom: 2,
        maxZoom: 7,
        worldCopyJump: true,
        zoomControl: true,
      });
      L.tileLayer(TILES_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(this.map);
      this.bubbles.addTo(this.map);
      this.ready.set(true);
    });

    effect(() => {
      if (!this.ready()) return;
      this.drawBubbles(this.data.countries(), this.state.metric());
      untracked(() => this.focusPending());
    });

    effect(() => {
      if (this.ready() && this.state.focusCode()) untracked(() => this.focusPending());
    });

    inject(DestroyRef).onDestroy(() => this.map?.remove());
  }

  private drawBubbles(countries: Country[], metricId: MetricId): void {
    const metric = METRIC_BY_ID[metricId];
    const values = countries.map((c) => metric.value(c)).filter((v): v is number => v != null);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    // La esperanza de vida varía poco en términos relativos: se escala por rango en vez de por raíz.
    const scale = (v: number) =>
      metricId === 'lifeExpectancy' ? (v - min) / (max - min || 1) : Math.sqrt(v / max);

    this.bubbles.clearLayers();
    this.markers.clear();

    // Las burbujas grandes van primero para que las chicas queden encima y sigan siendo clickeables.
    const sorted = [...countries].sort((a, b) => (metric.value(b) ?? 0) - (metric.value(a) ?? 0));
    for (const c of sorted) {
      const value = metric.value(c);
      const color = REGION_COLORS[c.region] ?? '#94a3b8';
      const marker = L.circleMarker(c.latlng as L.LatLngTuple, {
        radius: value == null ? 3 : 4 + 26 * scale(value),
        color,
        weight: 1,
        fillColor: color,
        fillOpacity: value == null ? 0.25 : 0.55,
      })
        .bindTooltip(`<strong>${escapeHtml(c.name)}</strong><br>${escapeHtml(metric.format(value))}`, {
          direction: 'top',
          offset: [0, -4],
        })
        .on('click', () => this.select.emit(c));
      marker.addTo(this.bubbles);
      this.markers.set(c.code, marker);
    }
  }

  private focusPending(): void {
    const code = this.state.focusCode();
    const marker = code ? this.markers.get(code) : undefined;
    if (!marker || !this.map) return;
    this.map.flyTo(marker.getLatLng(), 5, { duration: 1.2 });
    marker.openTooltip();
    marker.setStyle({ weight: 3, fillOpacity: 0.85 });
    this.state.focusCode.set(null);
  }
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
