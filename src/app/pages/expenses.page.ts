import { ChangeDetectionStrategy, Component, computed, inject, resource, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ApiService } from '../core/api.service';
import { GDatePipe, MadPipe } from '../core/format';
import type { Expenses } from '../core/models';
import { StateComponent } from '../ui/state';
import { ToastService } from '../ui/toast.service';

/** Dépenses de l'immeuble sur douze mois, regroupées par mois, avec leurs factures. */
@Component({
  selector: 'app-expenses',
  imports: [StateComponent, LucideDynamicIcon, TranslatePipe, MadPipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <div class="screen-title"><h1>{{ 'expenses.title' | translate }}</h1></div>
      @if (data.hasValue()) {
        @let d = data.value();
        <section class="card total">
          <span class="icon-bubble"><svg lucideIcon="receipt-text" [size]="22"></svg></span>
          <div class="grow">
            <span class="subtle">{{ 'expenses.last12' | translate }}</span>
            <strong class="num">{{ d.total | mad: 0 }}</strong>
          </div>
          <span class="chip">{{ 'expenses.count' | translate: { n: d.items.length } }}</span>
        </section>
        <p class="subtle intro">{{ 'expenses.intro' | translate }}</p>

        @for (g of groups(); track g.month) {
          <div class="month-head">
            <h3 class="cap">{{ g.month | gdate: 'month' }}</h3>
            <span class="num">{{ g.total | mad: 0 }}</span>
          </div>
          <div class="list">
            @for (e of g.items; track e.id) {
              <div class="row">
                <div class="date"><span>{{ e.date | gdate }}</span></div>
                <div class="grow">
                  <div class="title">{{ e.supplier }}</div>
                  <div class="sub ellipsis">{{ e.label }}</div>
                </div>
                <div class="end">
                  <span class="num amt">{{ e.amount | mad }}</span>
                  @if (e.hasInvoice) {
                    <button type="button" class="invoice" [disabled]="opening() === e.id" (click)="invoice(e.id)">
                      <svg lucideIcon="file-text" [size]="15"></svg>{{ 'expenses.invoice' | translate }}
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        } @empty {
          <div class="card empty"><svg lucideIcon="receipt-text" [size]="28"></svg>{{ 'expenses.none' | translate }}</div>
        }
      } @else {
        <app-state [error]="data.status() === 'error'" (retry)="data.reload()" [heights]="[84, 260, 200]" />
      }
    </div>
  `,
  styles: `
    .total { flex-direction: row; align-items: center; }
    .total .grow { flex: 1; display: flex; flex-direction: column; }
    .total strong { font-size: 24px; font-weight: 750; letter-spacing: -0.4px; }
    .intro { padding: 0 4px; }
    .month-head { display: flex; justify-content: space-between; align-items: baseline; padding: 6px 4px 0; }
    .month-head h3 { margin: 0; font-size: 15px; }
    .month-head .num { color: var(--ink-2); font-weight: 600; font-size: 14px; }
    .cap::first-letter { text-transform: uppercase; }
    .date { width: 48px; flex: none; text-align: center; font-size: 12px; font-weight: 650; color: var(--primary); background: var(--soft); border-radius: 12px; padding: 8px 2px; line-height: 1.2; }
    .ellipsis { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .end { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex: none; }
    .amt { font-weight: 650; }
    .invoice { display: inline-flex; align-items: center; gap: 4px; border: 0; background: var(--mint); color: var(--mint-ink); border-radius: 999px; padding: 6px 10px; font-size: 12px; font-weight: 650; min-height: 32px; }
  `,
})
export class ExpensesPage {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly t = inject(TranslateService);
  protected readonly data = resource({ loader: () => this.api.get<Expenses>('/owner/expenses') });
  protected readonly opening = signal<string | null>(null);

  protected readonly groups = computed(() => {
    if (!this.data.hasValue()) return [];
    const d = this.data.value();
    return d.months.map((m) => ({ ...m, items: d.items.filter((e) => e.date.startsWith(m.month)) }));
  });

  protected async invoice(id: string): Promise<void> {
    this.opening.set(id);
    // Fenêtre ouverte tout de suite (Safari bloque une ouverture après un appel réseau), puis dirigée vers la facture.
    const win = window.open('', '_blank');
    try {
      const { url } = await this.api.get<{ url: string }>(`/owner/expenses/${encodeURIComponent(id)}/invoice`);
      if (win) win.location.href = url;
      else window.location.href = url;
    } catch {
      win?.close();
      this.toast.show(this.t.instant('expenses.invoiceError'));
    } finally {
      this.opening.set(null);
    }
  }
}
