import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { PASSWORD_RULES, passwordChecks } from '../core/password-rules';

/** Règles du mot de passe, cochées pendant la saisie : celles qui manquent restent visibles. */
@Component({
  selector: 'app-password-rules',
  imports: [LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="rules" [attr.aria-label]="'password.rulesLabel' | translate">
      @for (r of rules; track r) {
        <li [class.ok]="checks()[r]">
          <svg [lucideIcon]="checks()[r] ? 'circle-check' : 'circle-dashed'" [size]="16"></svg>
          <span>{{ 'password.rules.' + r | translate }}</span>
          <span class="sr-only">{{ (checks()[r] ? 'password.met' : 'password.missing') | translate }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    .rules { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; font-size: 13px; color: var(--ink-3); }
    .rules li { display: flex; align-items: center; gap: 6px; }
    .rules li.ok { color: var(--mint-ink); }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  `,
})
export class PasswordRulesComponent {
  readonly value = input('');
  protected readonly rules = PASSWORD_RULES;
  protected readonly checks = computed(() => passwordChecks(this.value()));
}
