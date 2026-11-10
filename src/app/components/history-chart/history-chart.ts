import { Component, DestroyRef, ElementRef, afterRenderEffect, inject, input, viewChild } from '@angular/core';
import {
  CategoryScale,
  Chart,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { HistoryMetric, HistoryPoint } from '../../services/world-bank';
import { formatCompact, formatNumber, formatUsd } from '../../utils/format';

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip);

const FORMATTERS: Record<HistoryMetric, (n: number) => string> = {
  population: formatCompact,
  gdpPerCapita: formatUsd,
  lifeExpectancy: (n) => `${formatNumber(n, 1)} años`,
};

@Component({
  selector: 'app-history-chart',
  template: `<div class="chart-box"><canvas #canvas></canvas></div>`,
  styles: `.chart-box { position: relative; height: 240px; }`,
})
export class HistoryChart {
  readonly points = input.required<HistoryPoint[]>();
  readonly metric = input.required<HistoryMetric>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart<'line'>;

  constructor() {
    afterRenderEffect(() => this.render(this.points(), this.metric()));
    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }

  private render(points: HistoryPoint[], metric: HistoryMetric): void {
    const series = points.filter((p) => p[metric] != null);
    const css = getComputedStyle(document.documentElement);
    const accent = css.getPropertyValue('--accent').trim() || '#14b8a6';
    const muted = css.getPropertyValue('--bs-secondary-color').trim() || '#94a3b8';
    const grid = css.getPropertyValue('--bs-border-color').trim() || '#1e293b';
    const fmt = FORMATTERS[metric];

    this.chart?.destroy();
    this.chart = new Chart(this.canvas().nativeElement, {
      type: 'line',
      data: {
        labels: series.map((p) => p.year),
        datasets: [
          {
            data: series.map((p) => p[metric] as number),
            borderColor: accent,
            backgroundColor: `${accent}22`,
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 5,
            borderWidth: 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          tooltip: { callbacks: { label: (ctx) => fmt(ctx.parsed.y ?? 0) } },
        },
        scales: {
          x: { ticks: { color: muted, maxTicksLimit: 8 }, grid: { display: false } },
          y: { ticks: { color: muted, callback: (v) => fmt(Number(v)) }, grid: { color: grid } },
        },
      },
    });
  }
}
