import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { EventType } from '../../data/content';
import { ContentService } from '../../data/content.service';
import { IMG, num } from '../../data/site';
import { EventsStore, monthLabel, monthName, todayYmd } from '../../data/events.store';
import { GalleryStore, thumb } from '../../data/media.store';
import { EvRowComponent } from '../../ui/ev-row.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { LocalizedText, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** Only a fallback, for a month that has no photos yet: a sample picture, not one of that month. */
const FALLBACK = IMG + 'perumal_08.jpg';

/** utsavams() in docs/prototypes/review.html (page key 'cal'; 'past' is tab 2), with events from the backend. */
@Component({
  selector: 'nm-cal-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent, SegTabsComponent, IconComponent, PagerComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  providers: [provideTranslocoScope('cal')],
  template: `
    <ng-template #state>
      @if (store.status() === 'loading') {<p class="sub">{{ 'cal.loading' | transloco }}</p>}
      @if (store.status() === 'error') {<p class="sub">{{ 'cal.loadError' | transloco }}</p>}
    </ng-template>
    <ng-template #list>
      <ng-container [ngTemplateOutlet]="state" />
      @if (store.status() === 'ok') {
        <div class="eyebrow"><span>{{ (shown().recent ? 'cal.nothingNew' : 'cal.fromToday') | transloco }}</span><span>{{ shown().recent ? ('cal.recent' | transloco) : ('cal.eventsCount' | transloco: { n: shown().list.length }) }}</span></div>
        @for (e of listPage(); track e.id) {<nm-ev-row [e]="e" />}
        @if (!shown().recent) {<nm-pager [total]="shown().list.length" [per]="per()" [page]="page()" [prev]="'cal.sooner' | transloco" [next]="'cal.later' | transloco" />}
      }
    </ng-template>
    <ng-template #monthBar>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <button class="btn sec" style="min-height:48px;padding:0 12px" (click)="step(-1)" [attr.aria-label]="'cal.prevMonth' | transloco: { month: label(-1) }"><nm-icon name="back" /></button>
        <h2 style="font-size:20px">{{ label(0) }}</h2>
        <button class="btn sec" style="min-height:48px;padding:0 12px" (click)="step(1)" [attr.aria-label]="'cal.nextMonth' | transloco: { month: label(1) }"><nm-icon name="fwd" /></button>
      </div>
    </ng-template>
    <ng-template #grid>
      <div class="card" style="padding:10px"><div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:15px;color:var(--soft)">@for (x of wk; track x) {<span>{{ 'cal.' + x | transloco }}</span>}</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:4px">@for (c of days(); track $index) {@if (!c.x) {<span></span>} @else if (c.e.length) {<a [routerLink]="['/utsavams', c.e[0].id]" [class.today-ring]="c.t" [attr.aria-current]="c.t ? 'date' : null" [attr.aria-label]="c.x + ' ' + monthName(m()) + (c.t ? ', ' + ('cal.todayLower' | transloco) : '') + ', ' + names(c.e)" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;background:var(--s1);font-weight:600" [style.height.px]="site.desktop() ? (site.taShort() ? 48 : 54) : 42">{{ c.x }}<span class="tag" [class]="'t-' + c.e[0].type" style="font-size:0;gap:0"></span></a>} @else if (c.t) {<span class="today-ring" aria-current="date" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;" [style.height.px]="site.desktop() ? (site.taShort() ? 48 : 54) : 42">{{ c.x }}<span class="sr">{{ 'cal.todayLower' | transloco }}</span></span>} @else {<button tabindex="-1" aria-hidden="true" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;" [style.height.px]="site.desktop() ? (site.taShort() ? 48 : 54) : 42">{{ c.x }}</button>}}</div></div>
      @if (store.status() === 'ok' && !store.inMonth(m()).length) {
        <div class="today" style="padding:10px 12px"><p style="font-size:16px">{{ (m() >= thisMonth ? 'cal.noneInYet' : 'cal.noneIn') | transloco: { month: monthName(m()) } }}</p><a class="link more" routerLink="/utsavams">{{ 'cal.seeLatest' | transloco }}</a></div>
      } @else {
        <div class="row" style="gap:4px 14px">@for (k of types; track k) {<span class="tag" [class]="'t-' + k">{{ c.type()[k] }}</span>}</div>
      }
    </ng-template>
    <ng-template #past>
      <ng-container [ngTemplateOutlet]="state" />
      @if (store.status() === 'ok') {
        <p class="sub">{{ 'cal.pastIntro' | transloco }}</p><div class="g2">@for (p of pastPage(); track p.key) {<a class="card" style="padding:0;overflow:hidden;text-align:left" [routerLink]="'/utsavams/month/' + p.key"><span class="thumb" style="display:block" [style.height.px]="site.desktop() ? 108 : 96"><img [src]="thumb(p.key)" alt=""></span><span style="display:block;padding:6px 10px"><b style="font-weight:600;font-size:15px">{{ monthLabel(p.key) }}</b><span class="x" style="display:block;font-size:15px;color:var(--soft)">{{ store.inMonth(p.key).length }} {{ (store.inMonth(p.key).length === 1 ? 'cal.utsavamOne' : 'cal.utsavamMany') | transloco }}@if (gallery.status() === 'ok') { · {{ photos(p.key) }} {{ (photos(p.key) === 1 ? 'cal.photoOne' : 'cal.photoMany') | transloco }}}</span></span></a>}</div>
        <nm-pager [total]="store.pastMonths().length" [per]="4" [page]="ppage()" param="ppage" [prev]="'cal.newer' | transloco" [next]="'cal.older' | transloco" />
      }
    </ng-template>

    <h1 class="h1" tabindex="-1">{{ 'cal.utsavams' | transloco }}</h1>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 1fr"><div style="display:flex;flex-direction:column;gap:8px;min-height:0"><h2 style="font-size:20px">{{ (shown().recent ? 'cal.recentUtsavams' : 'cal.comingUp') | transloco }}</h2><ng-container [ngTemplateOutlet]="list" />@if (ta() && tab() !== 2) {<a class="new" routerLink="/utsavams" [queryParams]="{ tab: 2 }"><span>{{ 'cal.pastWithPhotos' | transloco }}</span><b>{{ 'cal.monthByMonth' | transloco }} →</b></a>}</div>
        <div style="display:flex;flex-direction:column;gap:8px;min-height:0">
          @if (tab() === 2) {
            <h2 style="font-size:20px">{{ 'cal.pastUtsavams' | transloco }}</h2><ng-container [ngTemplateOutlet]="past" /><a class="new" routerLink="/utsavams"><span>{{ 'cal.thisMonthCalendar' | transloco }}</span><b>{{ monthLabel(thisMonth) }} →</b></a>
          } @else {
            <ng-container [ngTemplateOutlet]="monthBar" /><ng-container [ngTemplateOutlet]="grid" />@if (!ta()) {<a class="new" routerLink="/utsavams" [queryParams]="{ tab: 2 }"><span>{{ 'cal.pastWithPhotos' | transloco }}</span><b>{{ 'cal.monthByMonth' | transloco }} →</b></a>}
          }
        </div></div>
    } @else {
      <nm-tabs [names]="[(shown().recent ? 'cal.recent' : 'cal.comingUp') | transloco, 'cal.calendar' | transloco, 'cal.past' | transloco]" [sel]="tab()" />
      @switch (tab()) {
        @case (1) {<ng-container [ngTemplateOutlet]="monthBar" /><ng-container [ngTemplateOutlet]="grid" />}
        @case (2) {<ng-container [ngTemplateOutlet]="past" />}
        @default {<ng-container [ngTemplateOutlet]="list" />}
      }
    }`,
})
export class UtsavamsPage {
  site = inject(SiteService);
  store = inject(EventsStore);
  gallery = inject(GalleryStore);
  private router = inject(Router);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  /** Past months have their own page, as both lists show together on desktop. */
  ppage = input(0, { transform: num });
  /** The calendar month, 'YYYY-MM'; this month when missing. */
  month = input<string | undefined>(undefined);
  c = inject(ContentService);
  monthLabel = monthLabel;
  monthName = monthName;
  types: EventType[] = ['t', 'u', 'o'];
  wk = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  today = todayYmd();
  thisMonth = this.today.slice(0, 7);

  shown = this.store.shown;
  /** Tamil on desktop: the calendar column did not fit one screen, so its "Past utsavams" link moves under the list, which shows 3 a page, not 4. */
  ta = computed(() => this.site.desktop() && this.lang() === 'ta');
  per = computed(() => (this.ta() ? 3 : 4));
  listPage = computed(() => (this.shown().recent ? this.shown().list.slice(0, this.per()) : pageOf(this.shown().list, this.per(), this.page())));
  pastPage = computed(() => pageOf(this.store.pastMonths(), 4, this.ppage()));
  m = computed(() => (/^\d{4}-\d{2}$/.test(this.month() || '') ? this.month()! : this.thisMonth));
  days = computed(() => {
    const [y, mo] = this.m().split('-').map(Number);
    const lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay();
    const n = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    this.store.all(); // recompute when events arrive
    return [...Array(lead).fill(0), ...Array.from({ length: n }, (_, i) => i + 1)]
      // t: today, ringed and read out as "today".
      .map(x => { const d = `${this.m()}-${String(x).padStart(2, '0')}`; return { x, t: !!x && d === this.today, e: x ? this.store.onDay(d) : [] }; });
  });

  private shift(k: number) {
    const [y, mo] = this.m().split('-').map(Number);
    const d = new Date(Date.UTC(y, mo - 1 + k, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  }
  label(k: number) { return monthLabel(this.shift(k)); }
  step(k: number) {
    const key = this.shift(k);
    this.router.navigate([], { queryParams: { month: key === this.thisMonth ? null : key }, queryParamsHandling: 'merge', replaceUrl: true });
  }
  private lang = inject(LanguageService).lang;
  names(e: { name: LocalizedText }[]) { return e.map(x => pick(x.name, this.lang()).text).join('; '); }
  /** The month's first album cover, or the sample fallback. */
  thumb(key: string) { const a = this.gallery.inMonth(key)[0]?.a; return a?.images[0] ? thumb(a.images[0]) : FALLBACK; }
  photos(key: string) { return this.gallery.inMonth(key).reduce((n, x) => n + x.a.images.length, 0); }
}
