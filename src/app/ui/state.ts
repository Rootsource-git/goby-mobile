import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';

/** Chargement (squelettes) et erreur réseau, communs à tous les écrans. */
@Component({
  selector: 'app-state',
  imports: [LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (error()) {
      <div class="card err">
        <svg lucideIcon="circle-alert" [size]="28"></svg>
        <p>{{ 'common.loadError' | translate }}</p>
        <button class="btn" type="button" (click)="retry.emit()"><svg lucideIcon="refresh-cw" [size]="18"></svg>{{ 'common.retry' | translate }}</button>
      </div>
    } @else {
      @for (h of heights(); track $index) {
        <div class="skeleton" [style.height.px]="h"></div>
      }
    }
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 14px; }
    .err { align-items: center; text-align: center; color: var(--ink-2); padding: 28px 16px; }
  `,
})
export class StateComponent {
  readonly error = input(false);
  readonly heights = input<number[]>([180, 120, 220]);
  readonly retry = output<void>();
}
