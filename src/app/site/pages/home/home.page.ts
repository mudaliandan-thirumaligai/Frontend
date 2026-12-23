import { Component, computed, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, TH } from '../../data/content';
import { EventsStore, todayYmd } from '../../data/events.store';
import { ScheduleStore } from '../../data/schedule.store';
import { IMG, MUD_PT, MUD_VT } from '../../data/site';
import { TodayStore } from '../../data/today.store';
import { EvRowComponent } from '../../ui/ev-row.component';
import { IconComponent } from '../../ui/icon.component';

/** home() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-home-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #swamy><a class="who" routerLink="/swamy" [queryParams]="{ tab: 1 }"><img [src]="IMG + 'aachariyan.jpg'" alt=""><span><span class="n"><span class="ph">‹Swamy's name›</span></span><span class="s" style="display:block">Our Acharya · <span class="ph">‹his place in the line›</span></span></span></a></ng-template>
    <ng-template #ribbon><a class="ribbon wn" routerLink="/whats-new"><nm-icon name="news" /><span class="wt"><b>What's new</b><span>1000th year, latest photos</span></span><span class="go">See →</span></a></ng-template>
    <ng-template #today>
      @switch (day()) {
        @case ('star') {
          @if (event(); as e) {
            <div class="today hi"><div class="eyebrow"><span class="tag t-t">Thirunakshatram today</span><span>{{ e.dy }} {{ e.dd }} {{ e.mon }}</span></div><h2>{{ e.name }}</h2><p class="sub" style="margin-bottom:8px">{{ e.place }}</p><div class="row">@if (step(e.th); as s) {<a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: s === 1 ? null : s - 1 }">Recite his thaniyan</a>} @else if (e.th === 'mud') {<a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">Recite his thaniyan</a>}<a class="btn sec" [routerLink]="'/utsavams/' + e.id">About the day</a></div></div>
          } @else if (stars()[0]; as a) {
            <div class="today hi"><div class="eyebrow"><span class="tag t-t">Thirunakshatram today</span><span>{{ dateText }}@if (site.desktop()) { · {{ now.tamil() }}}</span></div><h2>{{ a.name }}</h2><p class="sub" style="margin-bottom:8px">{{ a.house ? 'An Acharya of our house.' : 'One of our guru parampara.' }} @if (stars().length > 1) {Today is also the thirunakshatram of @for (o of stars().slice(1); track o.name) {<a class="link" style="display:inline" [routerLink]="o.thaniyan">{{ o.name }}</a>{{ $last ? '.' : $index === stars().length - 3 ? ' and ' : ', ' }}}} @else {Recite the thaniyan today.}</p><div class="row"><a class="btn kum" [routerLink]="a.thaniyan">Recite the thaniyan</a>@if (a.about) {<a class="btn sec" [routerLink]="a.about">Who was he?</a>}</div></div>
          } @else {
            <div class="today hi"><div class="eyebrow"><span class="tag t-t">Thirunakshatram today</span><span>Sat 2 Jan · {{ star.s }}</span></div><h2>{{ star.n }}</h2><p class="sub" style="margin-bottom:8px">An Acharya of our house. Recite his thaniyan today.</p><div class="row"><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: starStep || null }">Recite his thaniyan</a><a class="btn sec" routerLink="/swamy" [queryParams]="{ tab: 2 }">Who was he?</a></div></div>
          }
        }
        @case ('big') {
          @if (event(); as e) {
            <div class="dark"><div class="eyebrow"><span>Today</span><span>{{ e.dy }} {{ e.dd }} {{ e.mon }}</span></div><h2>{{ e.name }}</h2><p>{{ e.place }}</p><div class="row" style="margin-top:8px"><a class="btn wht" [routerLink]="'/utsavams/' + e.id">Agenda, invitation</a></div></div>
          } @else {
          <div class="dark"><div class="eyebrow"><span>Chithirai Punarpusam 2027</span><span>1000th year</span></div><h2>Mudaliandan's 1000th Thirunakshatram</h2><p><span class="ph">‹date›</span> · Singaperumal Koil · <span class="ph">‹time›</span></p><div class="row" style="margin-top:8px"><a class="btn wht" routerLink="/1000-years">The 1000 years</a><button class="btn out" (click)="site.say('The agenda and invitation appear here once they are ready')">Agenda, invitation</button></div></div>
          <div class="today"><div class="eyebrow"><span class="tag t-t">Learn before you go</span></div><h2>His thaniyan and Vaazhi Thirunaamam</h2><div class="row"><a class="btn pri" [routerLink]="'/prayers/p/' + MUD_PT">Thaniyan</a><a class="btn sec" [routerLink]="'/prayers/v/' + MUD_VT">Vaazhi Thirunaamam</a></div></div>
          }
        }
        @default {
          <div class="today"><div class="eyebrow"><span>{{ dateText }}@if (now.tamil(); as t) { · {{ t }}}</span><span>About 3 min</span></div><h2>Today's prayers</h2>@if (stars().length) {<p class="sub" style="margin-bottom:8px">Thirunakshatram today: @for (a of stars(); track a.name) {<a class="link" style="display:inline" [routerLink]="a.thaniyan">{{ a.name }}</a>{{ $last ? '' : ', ' }}}</p>}<div class="row"><a class="btn pri" routerLink="/prayers/today">Recite now</a><a class="btn sec" routerLink="/prayers/today" [queryParams]="{ play: 1 }">Listen</a></div></div>
        }
      }
    </ng-template>
    <ng-template #doors>
      <a class="door" routerLink="/utsavams"><span class="t">{{ next().title }}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ day() === 'big' ? 'All utsavams this year' : next().x }}</span></a>
      <a class="door" routerLink="/swamy"><span class="t">Where is Swamy</span><span class="x">@if (day() === 'big') {At the utsavam today} @else { {{ where() }} }</span></a>
      <a class="door" routerLink="/prayers/today"><span class="t">Prayers</span><span class="x">Thaniyans, Vaazhi Thirunaamam</span></a>
      <a class="door" routerLink="/samashrayanam"><span class="t">Samashrayanam</span><span class="x">What it is, and how to ask</span></a>
      @if (day() !== 'big') {
        <a class="door" routerLink="/photos"><span class="t">Photos and videos</span><span class="x">December 2026 · <span class="ph">‹n›</span> photos</span></a>
        <a class="door" routerLink="/stay-in-touch"><span class="t">Stay in touch</span><span class="x">Join the group, write to Swamy</span></a>
      }
    </ng-template>
    <ng-template #isNew><a class="new" routerLink="/swamy" [queryParams]="{ tab: 1 }"><span>New here?</span><b>Start with Swamy →</b></a></ng-template>

    @if (site.desktop()) {
      <div class="hgrid"><div style="display:flex;flex-direction:column;gap:14px"><ng-container [ngTemplateOutlet]="swamy" /><ng-container [ngTemplateOutlet]="ribbon" /><ng-container [ngTemplateOutlet]="today" /><ng-container [ngTemplateOutlet]="isNew" /></div><div style="display:flex;flex-direction:column;gap:12px"><h1 class="h1" tabindex="-1">What would you like to do?</h1><div class="doors"><ng-container [ngTemplateOutlet]="doors" /><a class="door" routerLink="/give"><span class="t">Give</span><span class="x">Sambhavanai</span></a><a class="door" routerLink="/thirumaligais"><span class="t">Our Thirumaligais</span><span class="x">Seven, with their stories</span></a><a class="door" routerLink="/1000-years"><span class="t">The 1000 years</span><span class="x">Mudaliandan's year, month by month</span></a></div><h2 style="font-size:20px;margin-top:4px">{{ store.shown().recent ? 'Recent utsavams' : 'Coming up' }}</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">@for (e of coming(); track e.id) {<nm-ev-row [e]="e" />}</div></div></div>
    } @else {
      <h1 class="vh" tabindex="-1">Home</h1>
      <ng-container [ngTemplateOutlet]="swamy" />
      @if (day() !== 'big') {<ng-container [ngTemplateOutlet]="ribbon" />}
      <ng-container [ngTemplateOutlet]="today" />
      <div class="doors"><ng-container [ngTemplateOutlet]="doors" /></div>
      @if (day() === 'norm') {
        <div class="row" style="font-size:15px;gap:4px 16px"><a class="link" routerLink="/give">Give</a><a class="link" routerLink="/thirumaligais">Our Thirumaligais</a><a class="link" routerLink="/documents">Documents</a></div>
        <ng-container [ngTemplateOutlet]="isNew" />
      }
    }`,
})
export class HomePage {
  site = inject(SiteService);
  /** ?day= in the address, or the menu's preview: show the sample content of that kind of day. */
  private params = toSignal(inject(ActivatedRoute).queryParamMap);
  private preview = computed(() => !!this.params()?.has('day'));
  now = inject(TodayStore);
  /** Whose thirunakshatram it is today, by the Tamil calendar. */
  stars = computed(() => (this.preview() ? [] : this.now.stars()));
  private kind = computed(() => (this.preview() ? this.site.day() : this.now.kind()));
  /** The kind of day. A great day needs an event listed for today, a thirunakshatram an event or an Acharya; without them it is a normal day. */
  day = computed(() => (this.preview() || this.event() || (this.kind() === 'star' && this.stars().length) ? this.kind() : 'norm'));
  /** Today's event behind that choice. */
  event = computed(() => {
    const kind = this.kind();
    if (this.preview() || kind === 'norm') return undefined;
    const today = this.store.onDay(todayYmd());
    return kind === 'star' ? today.find(e => e.type === 't') : today.find(e => e.type === 'u') ?? today[0];
  });
  /** Where a house Acharya's thaniyan is in Today's prayers, counted from 1; 0 when it isn't there. */
  step = (th?: string) => DAILY.indexOf(th as any) + 1;
  dateText = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date()).replace(',', '');
  IMG = IMG;
  MUD_PT = MUD_PT;
  MUD_VT = MUD_VT;
  star = TH['24'];
  starStep = DAILY.indexOf('24');
  store = inject(EventsStore);
  coming = computed(() => this.store.shown().list.slice(0, 3));
  /** The Next utsavam door: the next event and how soon, or the latest one when nothing is scheduled. */
  next = computed(() => {
    if (this.store.status() === 'loading') return { title: 'Next utsavam', x: 'Loading…' };
    if (this.store.status() === 'error') return { title: 'Utsavams', x: 'See all utsavams' };
    const { recent, list } = this.store.shown();
    const e = list[0];
    if (!e) return { title: 'Utsavams', x: 'None scheduled yet' };
    const date = `${e.dy} ${e.dd} ${e.mon}`;
    if (recent) return { title: 'Latest utsavam', x: date + ' · ' + e.name };
    const days = Math.round((Date.parse(e.startYmd!) - Date.parse(todayYmd())) / 864e5);
    return { title: 'Next utsavam', x: days <= 0 ? 'On now · ' + e.name : date + ' · in ' + days + (days === 1 ? ' day' : ' days') };
  });
  sched = inject(ScheduleStore);
  /** The Where is Swamy door: where he is now, or his next stop. */
  where = computed(() => {
    if (this.sched.status() === 'loading') return 'Loading…';
    if (this.sched.status() === 'error') return 'See where he is';
    const now = this.sched.now(), nx = this.sched.next()[0];
    if (now) return `${now.place} · till ${now.till}`;
    if (nx) return `Next: ${nx.place} · from ${nx.dd} ${nx.mon}`;
    return 'No travel listed for today';
  });
}
