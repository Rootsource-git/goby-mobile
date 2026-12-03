import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ApiService } from '../core/api.service';
import { DataStore } from '../core/data.store';
import { LanguageService } from '../core/language.service';
import { GDatePipe, MadPipe } from '../core/format';
import { formatRib } from '../core/money';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';
import { ToastService, copyText } from '../ui/toast.service';

/** Payer mes charges (maquette « Owner / Payer ») : montant, moyen de paiement, coordonnées du virement, déclaration. */
@Component({
  selector: 'app-pay',
  imports: [PageHead, StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe, MadPipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen no-tabs pay">
      <app-page-head [title]="'pay.title' | translate" [subtitle]="subtitle()" back="/paiements" />
      @if (data.account.hasValue()) {
        @let a = data.account.value();
        @if (a.next; as n) {
          <section class="hero">
            <div class="hero-top">
              <span class="eyebrow">{{ 'pay.amount' | translate }}</span>
              <span class="pill" [class.late]="a.status === 'late'">{{ (a.status === 'late' ? 'status.late' : 'pay.before') | translate: { date: (n.dueDate | gdate) } }}</span>
            </div>
            <span class="big num">{{ n.amount | mad }}</span>
          </section>

          <section class="section">
            <h2 class="h">{{ 'pay.method' | translate }}</h2>
            <div class="option on" role="radio" aria-checked="true">
              <span class="bubble mint"><svg lucideIcon="landmark" [size]="18"></svg></span>
              <span class="grow"><span class="t">{{ 'pay.transfer' | translate }}</span><span class="s">{{ 'pay.transferHint' | translate }}</span></span>
              <span class="radio"><span></span></span>
            </div>
            <div class="option off" role="radio" aria-checked="false" aria-disabled="true">
              <span class="bubble"><svg lucideIcon="credit-card" [size]="18"></svg></span>
              <span class="grow"><span class="t">{{ 'pay.card' | translate }}</span><span class="s">{{ 'pay.cardHint' | translate }}</span></span>
              <span class="chip muted">{{ 'pay.soon' | translate }}</span>
            </div>
          </section>

          <section class="section">
            <h2 class="h">{{ 'pay.details' | translate }}</h2>
            <div class="list">
              <div class="item">
                <span class="grow"><span class="s">{{ 'pay.beneficiary' | translate }}</span><span class="t wrap">{{ a.bank.beneficiary }}</span></span>
                <button type="button" class="chip" (click)="copy(a.bank.beneficiary, 'pay.copied')">{{ 'common.copy' | translate }}</button>
              </div>
              @if (a.bank.account; as rib) {
                <div class="item">
                  <span class="grow"><span class="s">{{ 'pay.rib' | translate }}</span><span class="t num wrap" dir="ltr">{{ ribText(rib) }}</span></span>
                  <button type="button" class="chip" (click)="copy(rib, 'pay.ribCopied')">{{ 'common.copy' | translate }}</button>
                </div>
              }
              @if (n.reference) {
                <div class="item">
                  <span class="grow"><span class="s ref-k">{{ 'pay.reference' | translate }}</span><span class="t ref num" dir="ltr">{{ n.reference }}</span></span>
                  <button type="button" class="chip" (click)="copy(n.reference, 'payments.refCopied')">{{ 'common.copy' | translate }}</button>
                </div>
              }
            </div>
            <p class="note"><svg lucideIcon="info" [size]="15"></svg>{{ 'pay.refHint' | translate }}</p>
          </section>

          @if (error()) {
            <div class="error-box">{{ error() }}</div>
          }
          <div class="bottom">
            <button type="button" class="btn block" [disabled]="sending()" (click)="declare(n.amount, n.reference)">
              <svg lucideIcon="check" [size]="18" [strokeWidth]="2.6"></svg>{{ (sending() ? 'pay.sending' : 'pay.done') | translate }}
            </button>
            <p>{{ 'pay.doneHint' | translate }}</p>
          </div>
        } @else {
          <div class="card empty">
            <span class="bubble mint lg"><svg lucideIcon="circle-check" [size]="24"></svg></span>
            {{ 'payments.nothing' | translate }}
            <a class="btn sm" routerLink="/paiements">{{ 'pay.backPayments' | translate }}</a>
          </div>
        }
      } @else {
        <app-state [error]="data.account.status() === 'error'" (retry)="data.account.reload()" [heights]="[120, 150, 200]" />
      }
    </div>
  `,
  styles: `
    .pay { padding-bottom: calc(150px + env(safe-area-inset-bottom)); }
    .hero { padding: 18px; gap: 10px; }
    .hero .big { font-size: 32px; letter-spacing: -0.8px; }
    .h { font-size: 16px; font-weight: 600; }
    .option { display: flex; align-items: center; gap: 12px; background: #fff; border-radius: 18px; padding: 14px 16px; border: 2px solid transparent; }
    .option.on { border-color: var(--primary); }
    .option.off { opacity: 0.55; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .option .t { font-size: 15px; font-weight: 600; }
    .option .s { font-size: 12px; color: var(--ink-2); }
    .radio { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--primary); display: grid; place-items: center; flex: none; }
    .radio span { width: 10px; height: 10px; border-radius: 50%; background: var(--primary); }
    .wrap { white-space: normal; overflow-wrap: anywhere; }
    .ref-k { color: var(--amber-ink) !important; }
    .ref { color: var(--primary); font-size: 15px !important; font-weight: 700 !important; }
    .bottom { position: fixed; inset-inline: 0; bottom: 0; background: #fff; padding: 14px max(20px, calc((100% - 520px) / 2)) calc(14px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; align-items: center; box-shadow: 0 -8px 24px rgba(16, 24, 40, 0.06); z-index: 10; }
    .bottom p { font-size: 12px; color: var(--ink-2); text-align: center; }
  `,
})
export class PayPage {
  protected readonly data = inject(DataStore);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly t = inject(TranslateService);
  private readonly lang = inject(LanguageService);
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly subtitle = computed(() => {
    this.lang.current();
    const m = this.data.owner();
    const n = this.data.account.hasValue() ? this.data.account.value().next : null;
    if (!m || !n) return '';
    const lot = this.t.instant('lot.short.' + m.lot.type, { n: m.lot.number });
    return n.calls > 1 ? `${this.t.instant('payments.calls', { n: n.calls })} · ${lot}` : lot;
  });

  protected ribText(v: string): string {
    return formatRib(v);
  }

  protected async copy(text: string, key: string): Promise<void> {
    const ok = await copyText(text);
    this.toast.show(this.t.instant(ok ? key : 'common.copyFailed'));
  }

  protected async declare(amount: number, reference: string | null): Promise<void> {
    this.sending.set(true);
    this.error.set(null);
    try {
      await this.api.post('/owner/payments/declare', { amount, ...(reference ? { reference } : {}) });
      this.data.account.reload();
      await this.router.navigateByUrl('/paiements/confirmation');
    } catch {
      this.error.set(this.t.instant('pay.error'));
    } finally {
      this.sending.set(false);
    }
  }
}
