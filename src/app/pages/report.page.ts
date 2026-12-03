import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ApiService } from '../core/api.service';
import { DataStore } from '../core/data.store';
import { GDatePipe } from '../core/format';
import type { IncidentCategory, IncidentStatus, Report } from '../core/models';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';
import { REPORT_CATEGORY } from '../ui/status';

/** Les six catégories de la maquette ; « Autre » couvre le reste. */
const CATEGORIES: IncidentCategory[] = ['plomberie', 'electricite', 'ascenseur', 'nettoyage', 'securite', 'autre'];

/** Signaler un souci (maquette « Owner / Signaler un souci ») : catégorie, détails, confirmation, puis le suivi. */
@Component({
  selector: 'app-report',
  imports: [PageHead, StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen no-tabs report" [class.with-bar]="canUse() && !sent()">
      <app-page-head [title]="'report.title' | translate" [subtitle]="data.owner()?.building?.name ?? ''" back="/" />

      @if (data.owner(); as m) {
        @if (m.modules.incidents) {
          @if (sent(); as s) {
            <section class="card sent">
              <span class="bubble mint big"><svg lucideIcon="circle-check" [size]="30"></svg></span>
              <h2>{{ 'report.sentTitle' | translate }}</h2>
              <p>{{ 'report.sentText' | translate: { number: s.number } }}</p>
              <button class="btn block" type="button" (click)="sent.set(null)">{{ 'report.another' | translate }}</button>
            </section>
          } @else {
            <ol class="steps">
              <li [class.on]="step() >= 1"><span>1</span>{{ 'report.step1' | translate }}</li>
              <li class="sep"></li>
              <li [class.on]="step() >= 2"><span>2</span>{{ 'report.step2' | translate }}</li>
              <li class="sep"></li>
              <li [class.on]="step() >= 3"><span>3</span>{{ 'report.step3' | translate }}</li>
            </ol>

            <section class="section">
              <div class="q"><span class="n">1</span><div><h2>{{ 'report.what' | translate }}</h2><p>{{ 'report.pick' | translate }}</p></div></div>
              <div class="cats" role="radiogroup" [attr.aria-label]="'report.what' | translate">
                @for (c of categories; track c) {
                  <button type="button" class="cat" role="radio" [attr.aria-checked]="category() === c" [class.on]="category() === c" (click)="category.set(c)">
                    <span class="bubble" [class]="look(c).tone"><svg [lucideIcon]="look(c).icon" [size]="20"></svg></span>
                    <span>{{ 'report.cat.' + c | translate }}</span>
                  </button>
                }
              </div>
            </section>

            <section class="section" [class.dim]="!category()">
              <div class="q"><span class="n">2</span><div><h2>{{ 'report.details' | translate }}</h2><p>{{ 'report.detailsHint' | translate }}</p></div></div>
              <div class="seg where" role="radiogroup">
                <button type="button" role="radio" [attr.aria-checked]="where() === 'common'" [class.on]="where() === 'common'" (click)="where.set('common')">{{ 'report.common' | translate }}</button>
                <button type="button" role="radio" [attr.aria-checked]="where() === 'lot'" [class.on]="where() === 'lot'" (click)="where.set('lot')">{{ 'report.home' | translate }}</button>
              </div>
              <textarea class="input" rows="4" maxlength="2000" [attr.aria-label]="'report.describe' | translate" [placeholder]="'report.describePh' | translate" [value]="text()" (input)="text.set($any($event.target).value)"></textarea>
            </section>
          }

          <section class="section">
            <div class="section-head"><h2>{{ 'report.mine' | translate }}</h2></div>
            @if (data.reports.hasValue()) {
              <div class="list">
                @for (r of data.reports.value(); track r.id) {
                  <div class="item">
                    <span class="bubble" [class]="look(r.category).tone"><svg [lucideIcon]="look(r.category).icon" [size]="18"></svg></span>
                    <span class="grow"><span class="t">{{ r.title }}</span><span class="s">{{ r.number }} · {{ r.createdAt | gdate }}</span></span>
                    <span class="chip" [class.good]="done(r.status)" [class.warn]="!done(r.status)">{{ 'report.status.' + r.status | translate }}</span>
                  </div>
                } @empty {
                  <div class="empty">{{ 'report.noneYet' | translate }}</div>
                }
              </div>
            } @else {
              <app-state [error]="data.reports.status() === 'error'" (retry)="data.reports.reload()" [heights]="[120]" />
            }
          </section>

          @if (!sent()) {
            <div class="bottom">
              <div class="q"><span class="n" [class.off]="!canSend()">3</span><div><h2>{{ 'report.step3' | translate }}</h2><p>{{ summary() }}</p></div></div>
              @if (error()) {
                <div class="error-box">{{ error() }}</div>
              }
              <button class="btn block" type="button" [disabled]="!canSend() || sending()" (click)="send()">
                <svg lucideIcon="send" class="flip" [size]="18"></svg>{{ (sending() ? 'report.sending' : 'report.send') | translate }}
              </button>
            </div>
          }
        } @else {
          <section class="card sent">
            <span class="bubble big"><svg lucideIcon="phone" [size]="26"></svg></span>
            <h2>{{ 'report.offTitle' | translate }}</h2>
            <p>{{ 'report.offText' | translate: { syndic: m.syndic.name ?? ('common.yourSyndic' | translate) } }}</p>
            <a class="btn block" routerLink="/contacts">{{ 'report.offCta' | translate }}</a>
          </section>
        }
      } @else {
        <app-state [error]="data.me.status() === 'error'" (retry)="data.me.reload()" />
      }
    </div>
  `,
  styles: `
    .report.with-bar { padding-bottom: calc(190px + env(safe-area-inset-bottom)); }
    .steps { list-style: none; margin: 0; padding: 0; display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ink-3); flex-wrap: nowrap; overflow: hidden; }
    .steps li { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    .steps li span { width: 22px; height: 22px; border-radius: 50%; background: #e6e9ed; color: var(--ink-2); display: grid; place-items: center; font-size: 11px; font-weight: 700; flex: none; }
    .steps li.on { color: var(--ink); font-weight: 600; }
    .steps li.on span { background: var(--primary); color: #fff; }
    .steps .sep { flex: 1; min-width: 8px; height: 1px; background: var(--line); }
    .q { display: flex; gap: 10px; align-items: flex-start; }
    .q h2 { font-size: 16px; font-weight: 600; }
    .q p { font-size: 13px; color: var(--ink-2); }
    .n { width: 24px; height: 24px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 12px; font-weight: 700; display: grid; place-items: center; flex: none; margin-top: 1px; }
    .n.off { background: #c9cfd6; }
    .cats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .cat { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 16px 6px 14px; border-radius: 18px; border: 2px solid transparent; background: #fff; font-size: 13px; font-weight: 500; color: var(--ink); text-align: center; min-width: 0; }
    .cat .bubble { width: 44px; height: 44px; border-radius: 14px; }
    .cat span:last-child { overflow-wrap: anywhere; line-height: 17px; }
    .cat.on { border-color: var(--primary); }
    .bubble.muted { background: #eceff2; color: var(--ink-2); }
    .dim { opacity: 0.55; }
    .where button { flex: 1; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .sent { align-items: center; text-align: center; padding: 26px 18px; gap: 12px; }
    .sent h2 { font-size: 18px; font-weight: 700; }
    .sent p { font-size: 14px; color: var(--ink-2); line-height: 20px; }
    .big { width: 60px; height: 60px; border-radius: 18px; }
    .bottom { position: fixed; inset-inline: 0; bottom: 0; z-index: 10; background: #fff; border-radius: 22px 22px 0 0; box-shadow: 0 -10px 28px rgba(16, 24, 40, 0.08); padding: 18px max(20px, calc((100% - 520px) / 2)) calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
    .bottom p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `,
})
export class ReportPage {
  protected readonly data = inject(DataStore);
  private readonly api = inject(ApiService);
  private readonly t = inject(TranslateService);
  protected readonly categories = CATEGORIES;
  protected readonly category = signal<IncidentCategory | null>(null);
  protected readonly where = signal<'common' | 'lot'>('common');
  protected readonly text = signal('');
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly sent = signal<{ number: string } | null>(null);

  protected readonly canUse = computed(() => !!this.data.owner()?.modules.incidents);
  protected readonly canSend = computed(() => !!this.category() && this.text().trim().length >= 3);
  protected readonly step = computed(() => (this.canSend() ? 3 : this.category() ? 2 : 1));
  protected readonly summary = computed(() => {
    const c = this.category();
    if (!c) return this.t.instant('report.summaryEmpty');
    return [this.t.instant('report.cat.' + c), this.t.instant(this.where() === 'common' ? 'report.common' : 'report.home')].join(' · ');
  });

  protected look(c: IncidentCategory) {
    return REPORT_CATEGORY[c] ?? REPORT_CATEGORY.autre;
  }

  protected done(s: IncidentStatus): boolean {
    return s === 'resolved' || s === 'closed';
  }

  protected async send(): Promise<void> {
    if (!this.canSend()) return;
    this.sending.set(true);
    this.error.set(null);
    const text = this.text().trim();
    // Le titre est la première ligne, coupée à 140 caractères ; le texte entier va dans la description.
    const firstLine = text.split('\n')[0]!.trim();
    const title = firstLine.length > 140 ? `${firstLine.slice(0, 139)}…` : firstLine;
    try {
      const r = await this.api.post<Report>('/owner/incidents', {
        category: this.category(),
        title: title.length >= 3 ? title : text.slice(0, 140),
        ...(text !== title ? { description: text } : {}),
        where: this.where(),
      });
      this.sent.set({ number: r.number });
      this.category.set(null);
      this.text.set('');
      this.data.reports.reload();
    } catch {
      this.error.set(this.t.instant('report.sendError'));
    } finally {
      this.sending.set(false);
    }
  }
}
