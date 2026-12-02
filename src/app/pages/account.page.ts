import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ApiService } from '../core/api.service';
import { GDatePipe, MadPipe, formatMad } from '../core/format';
import { formatRib } from '../core/money';
import type { Account } from '../core/models';
import { CylinderComponent } from '../ui/cylinder';
import { StateComponent } from '../ui/state';
import { ToastService, copyText } from '../ui/toast.service';

/** Mon compte : ce que je dois, ce que j'ai payé cette année (cylindre) et comment payer. */
@Component({
  selector: 'app-account',
  imports: [CylinderComponent, StateComponent, LucideDynamicIcon, TranslatePipe, MadPipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      @if (account.hasValue()) {
        @let a = account.value();
        <section class="hero summary">
          <div class="text">
            <span class="label">{{ 'account.balance' | translate }}</span>
            <span class="amount num">{{ (a.balance > 0 ? a.balance : 0) | mad: 0 }}</span>
            <span class="status" [class]="a.status">
              <svg [lucideIcon]="a.status === 'ok' ? 'circle-check' : a.status === 'late' ? 'triangle-alert' : 'clock'" [size]="15"></svg>
              {{ 'account.status.' + a.status | translate }}
            </span>
            @if (a.next) {
              <span class="due">{{ (a.status === 'late' ? 'account.lateSince' : 'account.dueOn') | translate: { date: (a.next.dueDate | gdate: 'long') } }}</span>
            }
          </div>
          <figure class="gauge">
            <app-cylinder [value]="a.year.paid" [max]="a.year.called" [label]="gaugeLabel()" />
            <figcaption>
              <strong>{{ 'account.paidIn' | translate: { year: a.year.year } }}</strong>
              <span class="num" dir="ltr">{{ a.year.paid | mad: 0 }} / {{ a.year.called | mad: 0 }}</span>
            </figcaption>
          </figure>
        </section>

        @if (a.next; as n) {
          <section class="card pay">
            <div class="pay-head">
              <div>
                <h2>{{ 'account.howToPay' | translate }}</h2>
                <p class="subtle">
                  @if (n.calls > 1) {
                    {{ 'account.periods' | translate: { n: n.calls } }}
                  } @else {
                    {{ 'account.period' | translate: { month: (n.period | gdate: 'month') } }}
                  }
                </p>
              </div>
              <span class="num big">{{ n.amount | mad }}</span>
            </div>
            @if (n.reference) {
              <button type="button" class="copy-row" (click)="copy(n.reference, 'account.refCopied')">
                <span class="kv"><span class="k">{{ 'account.reference' | translate }}</span><span class="v num" dir="ltr">{{ n.reference }}</span></span>
                <svg lucideIcon="copy" [size]="18"></svg>
              </button>
            }
            @if (a.bank.account) {
              <button type="button" class="copy-row" (click)="copy(a.bank.account, 'account.ribCopied')">
                <span class="kv"><span class="k">{{ 'account.rib' | translate }}</span><span class="v num" dir="ltr">{{ rib(a.bank.account) }}</span></span>
                <svg lucideIcon="copy" [size]="18"></svg>
              </button>
              <p class="subtle">{{ 'account.beneficiary' | translate }} : {{ a.bank.beneficiary }}</p>
            }
            <p class="hint"><svg lucideIcon="info" [size]="16"></svg>{{ 'account.refHint' | translate }}</p>
          </section>
        } @else {
          <section class="card done">
            <span class="icon-bubble mint"><svg lucideIcon="circle-check" [size]="22"></svg></span>
            <div><h2>{{ 'account.allPaid' | translate }}</h2><p class="subtle">{{ 'account.allPaidHint' | translate }}</p></div>
          </section>
        }

        <h3 class="section-title">{{ 'account.history' | translate }}</h3>
        @if (a.calls.length) {
          <div class="list">
            @for (c of a.calls; track c.period) {
              <div class="row">
                <span class="icon-bubble" [class.mint]="c.status === 'paid'" [class.amber]="c.status !== 'paid' && !c.late" [class.rose]="c.late">
                  <svg [lucideIcon]="c.status === 'paid' ? 'check' : c.late ? 'triangle-alert' : 'clock'" [size]="18"></svg>
                </span>
                <div class="grow">
                  <div class="title cap">{{ c.period | gdate: 'month' }}</div>
                  <div class="sub">
                    @if (c.status === 'paid') {
                      {{ 'account.line.paid' | translate }}
                    } @else if (c.status === 'partial') {
                      {{ 'account.line.partial' | translate: { due: fmt(c.due) } }}
                    } @else {
                      {{ (c.late ? 'account.line.late' : 'account.line.dueOn') | translate: { date: (c.dueDate | gdate) } }}
                    }
                  </div>
                </div>
                <span class="num amt" [class.paid]="c.status === 'paid'">{{ c.total | mad }}</span>
              </div>
            }
          </div>
        } @else {
          <div class="card empty">{{ 'account.noCalls' | translate }}</div>
        }
      } @else {
        <app-state [error]="account.status() === 'error'" (retry)="account.reload()" [heights]="[210, 170, 240]" />
      }
    </div>
  `,
  styles: `
    .summary { display: flex; align-items: center; gap: 12px; min-height: 210px; }
    .text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
    .label { font-size: 14px; opacity: 0.85; font-weight: 500; }
    .amount { font-size: 34px; font-weight: 750; letter-spacing: -0.8px; line-height: 1.1; }
    .status { display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.16); border-radius: 999px; padding: 5px 11px; font-size: 13px; font-weight: 650; }
    .status.late { background: #ffe1e1; color: var(--rose-ink); }
    .status.due { background: #fff1cf; color: var(--amber-ink); }
    .due { font-size: 13px; opacity: 0.85; }
    .gauge { margin: 0; width: 118px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .gauge app-cylinder { width: 100px; }
    figcaption { display: flex; flex-direction: column; align-items: center; text-align: center; font-size: 11.5px; line-height: 1.3; }
    figcaption strong { font-weight: 650; }
    figcaption .num { opacity: 0.9; white-space: normal; }
    .pay-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .big { font-size: 22px; font-weight: 750; }
    .copy-row { display: flex; align-items: center; gap: 10px; width: 100%; border: 1px dashed #b9d3cb; background: var(--soft); border-radius: 14px; padding: 12px 14px; min-height: 52px; text-align: start; color: var(--ink); }
    .kv { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
    .copy-row .k { color: var(--ink-2); font-size: 12px; font-weight: 600; }
    .copy-row .v { font-weight: 700; font-size: 16px; letter-spacing: 0.3px; white-space: normal; overflow-wrap: anywhere; }
    .copy-row svg { color: var(--primary-2); flex: none; }
    .hint { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; color: var(--ink-2); }
    .hint svg { flex: none; margin-top: 2px; color: var(--primary-2); }
    .done { flex-direction: row; align-items: center; }
    .cap::first-letter { text-transform: uppercase; }
    .amt { font-weight: 650; }
    .amt.paid { color: var(--ink-2); font-weight: 500; }
    @media (max-width: 360px) { .amount { font-size: 28px; } .gauge { width: 100px; } .gauge app-cylinder { width: 84px; } }
  `,
})
export class AccountPage {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly t = inject(TranslateService);
  protected readonly account = resource({ loader: () => this.api.get<Account>('/owner/account') });

  protected readonly gaugeLabel = computed(() => {
    if (!this.account.hasValue()) return '';
    const y = this.account.value().year;
    return this.t.instant('account.gaugeA11y', { paid: formatMad(y.paid, 0), called: formatMad(y.called, 0), year: y.year });
  });

  protected fmt(cents: number): string {
    return formatMad(cents);
  }

  protected rib(value: string): string {
    return formatRib(value);
  }

  protected async copy(text: string, key: string): Promise<void> {
    const ok = await copyText(text);
    this.toast.show(this.t.instant(ok ? key : 'common.copyFailed'));
  }
}
