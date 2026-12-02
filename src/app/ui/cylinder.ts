import { ChangeDetectionStrategy, Component, computed, input, signal, afterNextRender } from '@angular/core';

/**
 * Jauge en cylindre : la part payée remplit un réservoir de verre.
 * Le niveau monte à l'affichage (transition CSS sur une translation, compatible Safari iOS).
 */
@Component({
  selector: 'app-cylinder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="label()" [class.tone-light]="tone() === 'light'">
      <defs>
        <linearGradient [attr.id]="id + '-liquid'" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" class="liq-a" />
          <stop offset="0.55" class="liq-b" />
          <stop offset="1" class="liq-c" />
        </linearGradient>
        <linearGradient [attr.id]="id + '-glass'" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" class="glass-a" />
          <stop offset="0.5" class="glass-b" />
          <stop offset="1" class="glass-a" />
        </linearGradient>
        <clipPath [attr.id]="id + '-clip'">
          <rect class="level" [style.transform]="'translateY(' + shown() + 'px)'" [attr.x]="0" [attr.y]="0" [attr.width]="W" [attr.height]="H + RY" />
        </clipPath>
      </defs>

      <!-- Réservoir vide -->
      <path class="glass" [attr.d]="body" [attr.fill]="'url(#' + id + '-glass)'" />
      <ellipse class="bottom" [attr.cx]="CX" [attr.cy]="BOTTOM" [attr.rx]="RX" [attr.ry]="RY" />

      <!-- Liquide -->
      @if (ratio() > 0) {
        <g [attr.clip-path]="'url(#' + id + '-clip)'">
          <path [attr.d]="body" [attr.fill]="'url(#' + id + '-liquid)'" />
        </g>
        <ellipse class="surface" [style.transform]="'translateY(' + shown() + 'px)'" [attr.cx]="CX" [attr.cy]="0" [attr.rx]="RX" [attr.ry]="RY" />
      }

      <!-- Graduations et rebord -->
      @for (t of ticks; track t) {
        <line class="tick" [attr.x1]="CX + RX - 12" [attr.x2]="CX + RX - 4" [attr.y1]="levelY(t)" [attr.y2]="levelY(t)" />
      }
      <ellipse class="rim" [attr.cx]="CX" [attr.cy]="TOP" [attr.rx]="RX" [attr.ry]="RY" />
      <path class="shine" [attr.d]="shine" />

      <text class="pct" [attr.x]="CX" [attr.y]="H / 2 + 8" text-anchor="middle">{{ percent() }}%</text>
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; overflow: visible; }
    .liq-a { stop-color: #34c48f; } .liq-b { stop-color: #8ff0c4; } .liq-c { stop-color: #2aa87a; }
    .glass-a { stop-color: rgba(255,255,255,0.10); } .glass-b { stop-color: rgba(255,255,255,0.22); }
    .glass { stroke: rgba(255,255,255,0.55); stroke-width: 1.5; }
    .bottom { fill: rgba(0,0,0,0.12); }
    .rim { fill: rgba(255,255,255,0.18); stroke: rgba(255,255,255,0.75); stroke-width: 1.5; }
    .surface { fill: #b8f7da; stroke: rgba(255,255,255,0.8); stroke-width: 1; }
    .level, .surface { transition: transform 1.1s cubic-bezier(.2,.8,.2,1); }
    .tick { stroke: rgba(255,255,255,0.6); stroke-width: 1.5; stroke-linecap: round; }
    .shine { fill: rgba(255,255,255,0.22); }
    .pct { fill: #fff; font-weight: 700; font-size: 22px; font-family: var(--font); paint-order: stroke; stroke: rgba(8,60,52,0.35); stroke-width: 3px; }
    .tone-light .glass { stroke: #b7c9c3; } .tone-light .rim { fill: #eef6f3; stroke: #9fb8b0; }
    .tone-light .glass-a { stop-color: #f2f7f5; } .tone-light .glass-b { stop-color: #ffffff; }
    .tone-light .tick { stroke: #9fb8b0; } .tone-light .pct { fill: var(--ink); stroke: rgba(255,255,255,0.8); }
    @media (prefers-reduced-motion: reduce) { .level, .surface { transition: none; } }
  `,
})
export class CylinderComponent {
  /** Part remplie (payé) et capacité (appelé), dans la même unité. */
  readonly value = input.required<number>();
  readonly max = input.required<number>();
  readonly label = input('');
  /** « dark » sur la carte verte ; « light » sur fond clair. */
  readonly tone = input<'dark' | 'light'>('dark');

  protected readonly id = `cyl-${Math.random().toString(36).slice(2, 8)}`;
  protected readonly W = 120;
  protected readonly H = 190;
  protected readonly CX = 60;
  protected readonly RX = 52;
  protected readonly RY = 14;
  protected readonly TOP = 18;
  protected readonly BOTTOM = 172;
  protected readonly ticks = [0.25, 0.5, 0.75];
  protected readonly body = `M ${60 - 52} 18 L ${60 - 52} 172 A 52 14 0 0 0 ${60 + 52} 172 L ${60 + 52} 18 A 52 14 0 0 1 ${60 - 52} 18 Z`;
  protected readonly shine = `M 18 30 L 18 160 Q 22 166 27 166 L 27 34 Q 22 31 18 30 Z`;

  protected readonly ratio = computed(() => {
    const max = this.max();
    return max > 0 ? Math.min(1, Math.max(0, this.value() / max)) : 0;
  });
  protected readonly percent = computed(() => Math.round(this.ratio() * 100));
  private readonly ready = signal(false);
  /** Ordonnée de la surface du liquide : le bas du réservoir tant que l'animation n'a pas démarré. */
  protected readonly shown = computed(() => this.levelY(this.ready() ? this.ratio() : 0));

  constructor() {
    afterNextRender(() => requestAnimationFrame(() => this.ready.set(true)));
  }

  protected levelY(r: number): number {
    return this.BOTTOM - (this.BOTTOM - this.TOP) * r;
  }
}
