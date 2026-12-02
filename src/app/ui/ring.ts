import { ChangeDetectionStrategy, Component, afterNextRender, computed, input, signal } from '@angular/core';

/**
 * Jauge en cercle : l'anneau se remplit de la part payée, le pourcentage au centre.
 * L'anneau se dessine à l'affichage (transition CSS sur stroke-dashoffset, compatible Safari iOS).
 */
@Component({
  selector: 'app-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 120 120" role="img" [attr.aria-label]="label()" [class.tone-light]="tone() === 'light'">
      <defs>
        <linearGradient [attr.id]="id" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" class="g-a" />
          <stop offset="1" class="g-b" />
        </linearGradient>
      </defs>
      <circle class="track" cx="60" cy="60" [attr.r]="R" />
      @if (ratio() > 0) {
        <circle class="arc" cx="60" cy="60" [attr.r]="R" [attr.stroke]="'url(#' + id + ')'" [attr.stroke-dasharray]="C" [style.stroke-dashoffset]="offset()" />
      }
      <text class="pct" x="60" y="66" text-anchor="middle">{{ percent() }}%</text>
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; }
    .track { fill: none; stroke: rgba(255,255,255,0.18); stroke-width: 12; }
    .arc { fill: none; stroke-width: 12; stroke-linecap: round; transform: rotate(-90deg); transform-origin: 60px 60px; transition: stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1); }
    .g-a { stop-color: #b8f7da; } .g-b { stop-color: #34c48f; }
    .pct { fill: #fff; font-weight: 750; font-size: 24px; font-family: var(--font); letter-spacing: -0.5px; }
    .tone-light .track { stroke: var(--mint); } .tone-light .g-a { stop-color: #34c48f; } .tone-light .g-b { stop-color: #0d554e; } .tone-light .pct { fill: var(--ink); }
    /* En arabe, l'anneau tourne dans le sens de lecture (de droite à gauche). */
    :host-context([dir='rtl']) .arc { transform: rotate(-90deg) scaleY(-1); }
    @media (prefers-reduced-motion: reduce) { .arc { transition: none; } }
  `,
})
export class RingComponent {
  /** Part remplie (payé) et total (appelé), dans la même unité. */
  readonly value = input.required<number>();
  readonly max = input.required<number>();
  readonly label = input('');
  /** « dark » sur la carte verte ; « light » sur fond clair. */
  readonly tone = input<'dark' | 'light'>('dark');

  protected readonly id = `ring-${Math.random().toString(36).slice(2, 8)}`;
  protected readonly R = 50;
  protected readonly C = 2 * Math.PI * 50;

  protected readonly ratio = computed(() => {
    const max = this.max();
    return max > 0 ? Math.min(1, Math.max(0, this.value() / max)) : 0;
  });
  protected readonly percent = computed(() => Math.round(this.ratio() * 100));
  private readonly ready = signal(false);
  /** Anneau vide tant que l'animation n'a pas démarré. */
  protected readonly offset = computed(() => this.C * (1 - (this.ready() ? this.ratio() : 0)));

  constructor() {
    afterNextRender(() => requestAnimationFrame(() => this.ready.set(true)));
  }
}
