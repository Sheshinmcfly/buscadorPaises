import { Injectable, signal } from '@angular/core';
import { MetricId } from '../utils/metrics';

@Injectable({ providedIn: 'root' })
export class MapState {
  readonly metric = signal<MetricId>('population');
  readonly focusCode = signal<string | null>(null);
}
