import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';
import { LanguageService } from '../core/language.service';
import { GDatePipe, MadPipe, formatMad } from '../core/format';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';
import { daysUntil } from '../ui/status';
import { ToastService, copyText } from '../ui/toast.service';

/** Paiements (maquette « Owner / Paiements ») : prochaine échéance, référence, payé et impayés, historique. */
@Component({
  selector: 'app-payments',
  imports: [PageHead, StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe, MadPipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <app-page-head [title]="'tabs.payments' | translate" [subtitle]="where()" [bell]="true" />
      @if (data.account.hasValue()) {
        @let a = data.account.value();
        <section class="hero">
          <div class="hero-top">
            <span class="eyebrow">{{ (a.next ? 'payments.next' : 'payments.balance') | translate }}</span>
            <span class="pill" [class.late]="a.status === 'late'">{{ pill() }}</span>
          </div>
          <div class="amount">
            <span class="big num">{{ (a.next?.amount ?? 0) | mad }}</span>
            <span class="sub">
              @if (a.next; as n) {
                @if (n.calls > 1) {
                  {{ 'payments.calls' | translate: { n: n.calls } }}
                } @else {
                  <span class="cap">{{ 'payments.chargesOf' | translate: { month: (n.period | gdate: 'period') } }}</span> · {{ 'payments.before' | translate: { date: (n.dueDate | gdate) } }}
                }
              } @else {
                {{ 'payments.nothing' | translate }}
              }
            </span>
            @if (a.declared; as d) {
              <span class="declared"><svg lucideIcon="clock" [size]="14"></svg>{{ 'payments.declared' | translate: { date: (d.declaredAt | gdate) } }}</span>
            }
          </div>
          @if (a.next; as n) {
            <a class="btn white block" routerLink="/paiements/payer">{{ 'payments.payAmount' | translate: { amount: fmt(n.amount) } }}<svg lucideIcon="chevron-right" class="flip" [size]="16"></svg></a>
          }
        </section>

        @if (a.next?.reference; as ref) {
          <button type="button" class="card ref" (click)="copy(ref)">
            <span class="bubble"><svg lucideIcon="credit-card" [size]="18"></svg></span>
            <span class="grow"><span class="k">{{ 'payments.reference' | translate }}</span><span class="v num" dir="ltr">{{ ref }}</span></span>
            <span class="chip">{{ 'common.copy' | translate }}</span>
          </button>
        }

        <div class="stats">
          <div class="stat">
            <span class="k">{{ 'payments.paidIn' | translate: { year: a.year.year } }}</span>
            <span class="v num">{{ a.year.paid | mad: 0 }}</span>
            <span class="n">{{ 'payments.settled' | translate: { n: settledCount() } }}</span>
          </div>
          <div class="stat">
            <span class="k">{{ 'payments.unpaid' | translate }}</span>
            <span class="v num">{{ a.overdue | mad: 0 }}</span>
            @if (a.overdue > 0) {
              <span class="n bad">{{ 'status.late' | translate }}</span>
            } @else {
              <span class="n good">✓ {{ 'status.ok' | translate }}</span>
            }
          </div>
        </div>

        <section class="section">
          <div class="section-head">
            <h2>{{ 'payments.history' | translate }}</h2>
            @if (a.calls.length > 6) {
              <button type="button" class="more link-btn" (click)="all.set(!all())">{{ (all() ? 'common.less' : 'common.seeAllN') | translate: { n: a.calls.length } }}</button>
            }
          </div>
          @if (a.calls.length) {
            <div class="list">
              @for (c of shown(); track c.period) {
                <div class="item">
                  <span class="bubble round" [class.mint]="c.status === 'paid'" [class.amber]="c.status !== 'paid' && !c.late" [class.rose]="c.late">
                    <svg [lucideIcon]="c.status === 'paid' ? 'check' : c.late ? 'triangle-alert' : 'clock'" [size]="18"></svg>
                  </span>
                  <span class="grow">
                    <span class="t cap">{{ 'payments.chargesOf' | translate: { month: (c.period | gdate: 'period') } }}</span>
                    <span class="s">
                      @if (c.status === 'paid') {
                        {{ 'payments.line.paid' | translate }}
                      } @else if (c.status === 'partial') {
                        {{ 'payments.line.partial' | translate: { due: fmt(c.due) } }}
                      } @else {
                        {{ (c.late ? 'payments.line.late' : 'payments.line.dueOn') | translate: { date: (c.dueDate | gdate) } }}
                      }
                    </span>
                  </span>
                  <span class="end">
                    <span class="t num">{{ c.total | mad }}</span>
                    @if (c.status === 'paid') {
                      <span class="ok">{{ 'payments.received' | translate }}</span>
                    }
                  </span>
                </div>
              }
            </div>
          } @else {
            <div class="card empty">{{ 'payments.noCalls' | translate }}</div>
          }
        </section>
      } @else {
        <app-state [error]="data.account.status() === 'error'" (retry)="data.account.reload()" [heights]="[230, 70, 110, 200]" />
      }
    </div>
  `,
  styles: `
    .hero { padding: 18px; gap: 14px; }
    .amount { display: flex; flex-direction: column; gap: 4px; }
    .hero .big { font-size: 32px; letter-spacing: -0.8px; }
    .declared { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #ffe2a8; margin-top: 4px; }
    .ref { flex-direction: row; align-items: center; gap: 12px; padding: 14px 16px; border: 0; text-align: start; width: 100%; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .ref .k { font-size: 12px; color: var(--ink-2); }
    .ref .v { font-size: 15px; font-weight: 600; letter-spacing: 0.2px; }
    .ok { font-size: 12px; font-weight: 500; color: var(--primary-2); }
    .link-btn { border: 0; background: none; padding: 0; }
  `,
})
export class PaymentsPage {
  protected readonly data = inject(DataStore);
  private readonly toast = inject(ToastService);
  private readonly t = inject(TranslateService);
  private readonly lang = inject(LanguageService);
  protected readonly all = signal(false);

  protected readonly where = computed(() => {
    this.lang.current();
    const m = this.data.owner();
    return m ? `${this.t.instant('lot.short.' + m.lot.type, { n: m.lot.number })} · ${m.building.name}` : '';
  });
  protected readonly shown = computed(() => {
    const calls = this.data.account.hasValue() ? this.data.account.value().calls : [];
    return this.all() ? calls : calls.slice(0, 6);
  });
  protected readonly settledCount = computed(() => {
    if (!this.data.account.hasValue()) return 0;
    const a = this.data.account.value();
    return a.calls.filter((c) => c.status === 'paid' && c.period.startsWith(String(a.year.year))).length;
  });
  protected readonly pill = computed(() => {
    this.lang.current();
    const a = this.data.account.hasValue() ? this.data.account.value() : null;
    if (!a?.next) return this.t.instant('status.ok');
    if (a.status === 'late') return this.t.instant('status.late');
    const d = daysUntil(a.next.dueDate);
    return d <= 0 ? this.t.instant('payments.today') : this.t.instant('payments.inDays', { n: d });
  });

  protected fmt(cents: number): string {
    return formatMad(cents);
  }

  protected async copy(text: string): Promise<void> {
    const ok = await copyText(text);
    this.toast.show(this.t.instant(ok ? 'payments.refCopied' : 'common.copyFailed'));
  }
}
