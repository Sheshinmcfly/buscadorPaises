import { Component } from '@angular/core';

@Component({
  selector: 'app-skeleton-card',
  template: `
    <div class="skeleton-card" aria-hidden="true">
      <div class="shimmer flag"></div>
      <div class="body">
        <div class="shimmer line short"></div>
        <div class="shimmer line"></div>
        <div class="shimmer line medium"></div>
      </div>
    </div>
  `,
  styles: `
    .skeleton-card {
      border-radius: 14px;
      overflow: hidden;
      background: var(--bs-tertiary-bg);
      border: 1px solid var(--bs-border-color);
    }
    .flag { aspect-ratio: 16 / 10; }
    .body { padding: 1rem; display: grid; gap: 0.6rem; }
    .line { height: 0.8rem; border-radius: 6px; }
    .short { width: 35%; }
    .medium { width: 60%; }
    .shimmer {
      background: linear-gradient(90deg, var(--bs-secondary-bg) 25%, var(--bs-border-color) 50%, var(--bs-secondary-bg) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.3s infinite linear;
    }
    @keyframes shimmer { to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .shimmer { animation: none; } }
  `,
})
export class SkeletonCard {}
