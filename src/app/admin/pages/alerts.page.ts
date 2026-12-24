import { Component, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { LocalizedPipe } from '../../shared/i18n/localized';
import { num } from '../../site/data/site';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { SegTabsComponent } from '../../site/ui/seg-tabs.component';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { Res } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { dayOf, fmt } from '../data/dates';
import { langErrors, two } from '../data/lang';
import { SentAlert, SentAlerts } from '../data/types';
import { ChipsComponent } from '../ui/chips.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { TextComponent } from '../ui/lang.component';
import { StateComponent } from '../ui/state.component';

/** As the backend allows (DTO/alert.dto.ts). */
const MAX = 160;
const PAGES = [['/', 'home'], ['/whats-new', 'whatsnew'], ['/swamy', 'swamy'], ['/utsavams', 'utsavams'], ['/photos', 'photos'], ['/videos', 'videos'], ['/prayers/today', 'prayers'], ['/documents', 'documents']] as const;

/** A message to everyone: on the site's card, and as an alert on phones with the app (mock-up 3 in docs/prototypes/notify). */
@Component({
  selector: 'ad-alerts',
  imports: [NgTemplateOutlet, ChipsComponent, TextComponent, StateComponent, PagerComponent, SegTabsComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.alerts' | transloco }}</h1>
    @if (ui.desktop()) {
      <p class="sub">{{ 'admin.alerts.intro' | transloco }}</p>
      <div class="cols"><div class="card"><ng-container *ngTemplateOutlet="form" /></div><div class="col"><h2 style="font-size:20px">{{ 'admin.alerts.before' | transloco }}</h2><ng-container *ngTemplateOutlet="rows" /></div></div>
    } @else {
      <nm-tabs [names]="[('admin.titles.alerts' | transloco), ('admin.alerts.before' | transloco)]" [sel]="tab()" [label]="('admin.titles.alerts' | transloco)" />
      <ng-container *ngTemplateOutlet="tab() ? rows : form" />
    }

    <ng-template #form>
      <form class="col" novalidate (submit)="$event.preventDefault(); send()">
        <ad-text key="text" [label]="('admin.alerts.text' | transloco)" [(value)]="text" [errs]="err()" [hint]="('admin.alerts.hint' | transloco)" />
        <ad-chips [label]="('admin.alerts.opens' | transloco)" [options]="pages()" [(value)]="link" />
        <div class="pv"><span class="stepn">{{ 'admin.alerts.preview' | transloco }}</span><div><b>{{ 'admin.alerts.brand' | transloco }}</b><p style="overflow-wrap:anywhere">{{ loc(text()) || ('admin.alerts.empty' | transloco) }}</p></div></div>
        @if (list.value() && !list.value()!.phones) { <p class="sub">{{ 'admin.alerts.notSetUp' | transloco }}</p> }
        <button class="btn kum" [disabled]="busy()">{{ (busy() ? 'admin.alerts.sending' : 'admin.alerts.send') | transloco }}</button>
        @if (week()) { <p class="sub">{{ 'admin.alerts.week' | transloco: { n: week() } }}</p> }
      </form>
    </ng-template>

    <ng-template #rows>
      <ad-state [of]="list">
        @for (a of shown(); track a._id) {
          <div class="ev"><span style="flex:1;min-width:0;overflow-wrap:anywhere"><span class="t">{{ a.text | localized }}</span><span class="x">{{ day(a) }} · {{ 'admin.alerts.phones.' + a.phones | transloco }}</span></span><button class="textlink" type="button" [disabled]="busy()" (click)="remove(a)">{{ 'admin.alerts.remove' | transloco }}</button></div>
        } @empty { <p class="sub">{{ 'admin.alerts.none' | transloco }}</p> }
        <nm-pager [total]="list.value()?.alerts?.length ?? 0" [per]="PER" [page]="page()" />
      </ad-state>
    </ng-template>`,
})
export class AlertsPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  loc = inject(AdminText).loc;
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  PER = 5;

  list = new Res(() => this.api.get<SentAlerts>('/alerts'));
  shown = computed(() => pageOf(this.list.value()?.alerts ?? [], this.PER, this.page()));
  week = computed(() => (this.list.value()?.alerts ?? []).filter(a => Date.now() - Date.parse(a.createdAt) < 7 * 864e5).length);
  day = (a: SentAlert) => fmt(dayOf(a.createdAt));
  pages = computed(() => PAGES.map(([p, k]) => [p, this.t('alerts.pages.' + k)] as const));

  text = signal(two(''));
  link = signal<string>('/');
  busy = signal(false);
  private tried = signal(false);
  err = computed<Errors>(() => (this.tried() ? this.problems() : {}));

  constructor() { this.list.load(); }

  private problems(): Errors {
    const v = this.text(), e = langErrors(this.t, 'text', v, null, this.t('alerts.write'));
    if (v.en.trim().length > MAX) e['text'] = this.t('alerts.tooLong');
    if (v.ta.trim().length > MAX) e['textTa'] = this.t('alerts.tooLong');
    return e;
  }

  async send() {
    if (this.busy()) return;
    this.tried.set(true);
    if (hasErrors(this.problems())) return focusFirstError();
    if (!(await this.ui.ask(this.t('alerts.confirm'), this.t('alerts.yes')))) return;
    const { en, ta } = this.text();
    await this.run(async () => {
      const r = await this.api.post<{ phones: 'sent' | 'failed' | 'off' }>('/alerts', { text: { en: en.trim(), ta: ta.trim() }, link: this.link() });
      this.text.set(two(''));
      this.tried.set(false);
      return this.t('alerts.' + r.phones);
    });
  }
  async remove(a: SentAlert) {
    if (this.busy() || !(await this.ui.ask(this.t('alerts.removeAsk'), this.t('alerts.remove')))) return;
    await this.run(async () => { await this.api.delete('/alerts/' + a._id); return this.t('alerts.removed'); });
  }
  private async run(f: () => Promise<string>) {
    this.busy.set(true);
    try { const said = await f(); await this.list.load(); this.ui.say(said); }
    catch (e) { this.ui.say((e as Error).message); }
    this.busy.set(false);
  }
}
