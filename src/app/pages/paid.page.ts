import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';
import { MadPipe } from '../core/format';

/** Virement déclaré (maquette « Owner / Payer · Confirmation ») : en attente de réception sur le relevé du syndic. */
@Component({
  selector: 'app-paid',
  imports: [RouterLink, LucideDynamicIcon, TranslatePipe, MadPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen no-tabs done">
      <span class="halo"><span><svg lucideIcon="check" [size]="34" [strokeWidth]="2.4"></svg></span></span>
      <h1>{{ 'paid.title' | translate }}</h1>
      <p class="lead">{{ 'paid.text' | translate: { name: firstName() } }}</p>
      @if (declared(); as d) {
        <div class="list">
          <div class="item"><span class="grow s">{{ 'paid.amount' | translate }}</span><span class="t num">{{ d.amount | mad }}</span></div>
          @if (d.reference) {
            <div class="item"><span class="grow s">{{ 'pay.referenceShort' | translate }}</span><span class="t num" dir="ltr">{{ d.reference }}</span></div>
          }
          <div class="item"><span class="grow s">{{ 'paid.delay' | translate }}</span><span class="t">{{ 'paid.delayValue' | translate }}</span></div>
          <div class="item"><span class="grow s">{{ 'paid.status' | translate }}</span><span class="chip warn">{{ 'paid.pending' | translate }}</span></div>
        </div>
      }
      <div class="actions">
        <a class="btn block" routerLink="/paiements">{{ 'pay.backPayments' | translate }}</a>
        <a class="btn link block" routerLink="/">{{ 'paid.home' | translate }}</a>
      </div>
    </div>
  `,
  styles: `
    .done { align-items: center; text-align: center; padding-top: calc(72px + env(safe-area-inset-top)); min-height: 100dvh; }
    .halo { width: 120px; height: 120px; border-radius: 50%; background: #dff5ea; display: grid; place-items: center; }
    .halo span { width: 84px; height: 84px; border-radius: 50%; background: var(--mint); color: var(--primary); display: grid; place-items: center; }
    h1 { font-size: 24px; font-weight: 700; letter-spacing: -0.4px; margin-top: 12px; }
    .lead { font-size: 14px; color: var(--ink-2); line-height: 21px; max-width: 340px; }
    .list { width: 100%; text-align: start; }
    .item { min-height: 50px; }
    .s { font-size: 14px; color: var(--ink-2); }
    .t { font-size: 14px; font-weight: 600; }
    .actions { margin-top: auto; width: 100%; display: flex; flex-direction: column; gap: 6px; padding-top: 24px; }
  `,
})
export class PaidPage {
  private readonly data = inject(DataStore);
  protected readonly firstName = computed(() => this.data.owner()?.name.split(' ')[0] ?? '');
  protected readonly declared = computed(() => (this.data.account.hasValue() ? this.data.account.value().declared : null));
}
