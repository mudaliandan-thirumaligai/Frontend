import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY } from '../../data/content';
import { ContentService } from '../../data/content.service';
import { EventsStore, todayYmd } from '../../data/events.store';
import { ScheduleStore } from '../../data/schedule.store';
import { DOOR_PICS, IMG, MUD_1000, MUD_PT, MUD_VT, PORTRAITS } from '../../data/site';
import { TodayStore } from '../../data/today.store';
import { RingComponent, RingItem } from '../../ui/ring.component';
import { StoryProgress } from '../../data/story-progress';
import { IconComponent } from '../../ui/icon.component';
import { LocalizedPipe, LocalizedText, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope, TranslocoService, translateObjectSignal } from '@jsverse/transloco';

/** home() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-home-page',
  imports: [RouterLink, NgTemplateOutlet, RingComponent, IconComponent, LocalizedPipe, LangTagComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  providers: [provideTranslocoScope('home')],
  template: `
    <!-- The 3D ring of Acharyas, the days to the 1000th and What's new (B27; round 3, design 2 in docs/prototypes/lively). -->
    <ng-template #hero><div class="hr">
      <div class="hero-r">
        <nm-ring [items]="ring()" [wide]="site.desktop()" />
        @if (day() !== 'big') {
          @if (site.desktop()) {<button class="wnp" (click)="wn.set(!wn())" [attr.aria-expanded]="wn()" aria-controls="wnc"><nm-icon name="news" />{{ 'home.whatsNew' | transloco }}</button>}
          <div class="wnc" id="wnc" [hidden]="!wn()" (mouseenter)="keep = true" (focusin)="keep = true"><span class="wt"><b>{{ 'home.whatsNew' | transloco }}</b><span>{{ 'home.ribbonText' | transloco }}</span></span><a class="go" routerLink="/whats-new">{{ 'home.see' | transloco }} →</a><button class="ib" (click)="wn.set(false)" [attr.aria-label]="'home.closeNew' | transloco"><nm-icon name="x" /></button></div>
        }
      </div>
      <div class="hband">
        @if (day() !== 'big' && !site.desktop()) {<button class="wnp" (click)="wn.set(!wn())" [attr.aria-expanded]="wn()" aria-controls="wnc"><nm-icon name="news" />{{ 'home.whatsNew' | transloco }}</button>}
        @if (days > 0) {<div class="odo"><b aria-hidden="true">@for (d of digits; track $index) {<span class="dg"><span [style.--d]="d" [style.--i]="$index">0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span></span>}</b><span class="vh">{{ days }}</span><span class="ot">{{ 'home.daysTo1000' | transloco }}</span></div>}
        @if (site.desktop()) {<p class="hint">{{ 'home.tapPhoto' | transloco }}</p>}
      </div>
    </div></ng-template>
    <ng-template #learn><div class="today"><div class="eyebrow"><span class="tag t-t">{{ 'home.learnBefore' | transloco }}</span></div><h2>{{ 'home.hisThaniyanVaazhi' | transloco }}</h2><div class="row"><a class="btn pri" [routerLink]="'/prayers/p/' + MUD_PT">{{ 'home.thaniyan' | transloco }}</a><a class="btn sec" [routerLink]="'/prayers/v/' + MUD_VT">{{ 'home.vaazhi' | transloco }}</a></div></div></ng-template>
    <ng-template #today>
      @switch (day()) {
        @case ('star') {
          @if (event(); as e) {
            <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ 'home.starToday' | transloco }}</span><span>{{ e.dy }} {{ e.dd }} {{ e.mon }}</span></div><h2 [attr.lang]="pick(e.name, lang()).lang">{{ e.name | localized }}</h2><nm-lang-tag [of]="e.name" /><p class="sub" style="margin-bottom:8px" [attr.lang]="pick(e.place, lang()).lang">{{ e.place | localized }}</p><div class="row">@if (step(e.th); as s) {<a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: s === 1 ? null : s - 1 }">{{ 'home.reciteHis' | transloco }}</a>} @else if (e.th === 'mud') {<a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">{{ 'home.reciteHis' | transloco }}</a>}<a class="btn sec" [routerLink]="'/utsavams/' + e.id">{{ 'home.aboutDay' | transloco }}</a></div></div>
          } @else if (stars()[0]; as a) {
            <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ 'home.starToday' | transloco }}</span><span>{{ dateText }}@if (site.desktop()) { · {{ now.tamil() }}}</span></div><h2 [attr.lang]="pick(a.name, lang()).lang">{{ a.name | localized }}</h2><nm-lang-tag [of]="a.name" /><p class="sub" style="margin-bottom:8px">{{ (a.house ? 'home.houseAcharya' : 'home.guruParampara') | transloco }} @if (stars().length > 1) {{{ 'home.alsoBefore' | transloco }} @for (o of stars().slice(1); track o.name) {<a class="link" style="display:inline" [routerLink]="o.thaniyan" [attr.lang]="pick(o.name, lang()).lang">{{ o.name | localized }}</a>{{ $last ? ('home.alsoAfter' | transloco) : $index === stars().length - 3 ? ('home.and' | transloco) : ', ' }}}} @else {{{ 'home.reciteToday' | transloco }}}</p><div class="row"><a class="btn kum" [routerLink]="a.thaniyan">{{ 'home.reciteThe' | transloco }}</a>@if (a.about) {<a class="btn sec" [routerLink]="a.about">{{ 'home.whoWasHe' | transloco }}</a>}</div></div>
          } @else {
            <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ 'home.starToday' | transloco }}</span><span>Sat 2 Jan · {{ star().star }}</span></div><h2>{{ star().name }}</h2><p class="sub" style="margin-bottom:8px">{{ 'home.sampleStarText' | transloco }}</p><div class="row"><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: starStep || null }">{{ 'home.reciteHis' | transloco }}</a><a class="btn sec" routerLink="/swamy" [queryParams]="{ tab: 2 }">{{ 'home.whoWasHe' | transloco }}</a></div></div>
          }
        }
        @case ('big') {
          @if (event(); as e) {
            <div class="dark"><div class="eyebrow"><span>{{ 'home.today' | transloco }}</span><span>{{ e.dy }} {{ e.dd }} {{ e.mon }}</span></div><h2 [attr.lang]="pick(e.name, lang()).lang">{{ e.name | localized }}</h2><nm-lang-tag [of]="e.name" /><p [attr.lang]="pick(e.place, lang()).lang">{{ e.place | localized }}</p><div class="row" style="margin-top:8px"><a class="btn wht" [routerLink]="'/utsavams/' + e.id">{{ 'home.agendaInvitation' | transloco }}</a></div></div>
          } @else {
          <div class="dark"><div class="eyebrow"><span>{{ 'home.chithirai2027' | transloco }}</span><span>{{ 'home.year1000th' | transloco }}</span></div><h2>{{ 'home.mud1000th' | transloco }}</h2><p><span class="ph">{{ 'home.date' | transloco }}</span> · {{ 'home.koil' | transloco }} · <span class="ph">{{ 'home.time' | transloco }}</span></p><div class="row" style="margin-top:8px"><a class="btn wht" routerLink="/1000-years">{{ 'home.the1000Years' | transloco }}</a><button class="btn out" (click)="agendaSoon()">{{ 'home.agendaInvitation' | transloco }}</button></div></div>
          @if (!taD()) {<ng-container [ngTemplateOutlet]="learn" />}
          }
        }
        @default {
          @if (monthly()[0]; as a) {
            <!-- A monthly thirunakshatram of an Azhwar or the guru parampara (B32, option 1A) -->
            <div class="today hi starday"><div class="sdh">@if (a.img) {<span class="ph"><img [src]="a.img" alt=""></span>}<div class="sdt"><div class="eyebrow"><span>{{ dateText }}@if (site.desktop() && now.tamil()) { · {{ now.tamil() }}}</span></div><h2 [attr.lang]="pick(a.name, lang()).lang">{{ 'home.monthlyOf' | transloco: { name: pick(a.name, lang()).text } }}</h2>@if (monthly().length > 1 && site.desktop()) {<p class="sub">{{ 'home.alsoToday' | transloco }} @for (o of monthly().slice(1); track $index) {<a class="link" style="display:inline" [routerLink]="o.thaniyan" [queryParams]="o.tq" [attr.lang]="pick(o.name, lang()).lang">{{ o.name | localized }}</a>{{ $last ? '' : ', ' }}}</p>}</div></div><div class="row"><a class="btn kum" [routerLink]="a.thaniyan" [queryParams]="a.tq">{{ 'home.reciteThe' | transloco }}</a>@if (a.story) {<a class="btn sec" [routerLink]="a.story" [queryParams]="a.sq">{{ 'home.readStory' | transloco }}</a>}</div></div>
          } @else {
          <div class="today"><div class="eyebrow"><span>{{ dateText }}@if (now.tamil(); as t) { · {{ t }}}</span>@if (site.desktop() || !now.tamil()) {<span>{{ 'home.about3Min' | transloco }}</span>}</div><h2>{{ 'home.todaysPrayers' | transloco }}</h2>@if (stars().length) {<p class="sub" style="margin-bottom:8px">{{ 'home.starToday' | transloco }}: @for (a of stars(); track a.name) {<a class="link" style="display:inline" [routerLink]="a.thaniyan" [attr.lang]="pick(a.name, lang()).lang">{{ a.name | localized }}</a>{{ $last ? '' : ', ' }}}</p>}<div class="row"><a class="btn pri" routerLink="/prayers/today">{{ 'home.reciteNow' | transloco }}</a><a class="btn sec" routerLink="/prayers/today" [queryParams]="{ play: 1 }">{{ 'home.listen' | transloco }}</a></div></div>
          }
        }
      }
    </ng-template>
    <ng-template #doors>
      <a class="door dp" routerLink="/utsavams"><span class="im"><img [src]="IMG + PICS.utsavams" alt=""></span><span class="dt"><span class="t">{{ next().title }}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ day() === 'big' ? ('home.allThisYear' | transloco) : next().x }}</span>@if (day() !== 'big') {<nm-lang-tag [of]="next().of" />}</span></a>
      <a class="door dp" routerLink="/swamy"><span class="im"><img [src]="IMG + PICS.swamy" alt=""></span><span class="dt"><span class="t">{{ 'home.whereIsSwamy' | transloco }}</span><span class="x">@if (day() === 'big') {{{ 'home.atUtsavam' | transloco }}} @else { {{ where().x }} }</span>@if (day() !== 'big') {<nm-lang-tag [of]="where().of" />}</span></a>
      <a class="door dp" routerLink="/prayers/today"><span class="im"><img [src]="IMG + PICS.prayers" alt=""></span><span class="dt"><span class="t">{{ 'home.prayers' | transloco }}</span><span class="x">{{ 'home.prayersSub' | transloco }}</span></span></a>
      <a class="door dp" routerLink="/samashrayanam"><span class="im"><img [src]="IMG + PICS.samashrayanam" alt=""></span><span class="dt"><span class="t">{{ 'home.samashrayanam' | transloco }}</span><span class="x">{{ 'home.samashrayanamSub' | transloco }}</span></span></a>
      @if (day() !== 'big' && (site.desktop() || lang() !== 'ta')) {
        <a class="door dp" routerLink="/photos"><span class="im"><img [src]="IMG + PICS.photos" alt=""></span><span class="dt"><span class="t">{{ 'home.photosVideos' | transloco }}</span><span class="x">{{ 'home.december2026' | transloco }} · <span class="ph">‹n›</span> {{ 'home.photosWord' | transloco }}</span></span></a>
        @if (story(); as m) {<a class="door dp" [routerLink]="m.link" [queryParams]="m.q"><span class="im">@if (m.img) {<img [src]="m.img" alt="">}</span><span class="dt"><span class="t">{{ 'home.continueStory' | transloco }}</span><span class="x">{{ 'home.storyPart' | transloco: { name: m.name, part: m.part, n: m.n } }}</span></span></a>}
        @else {<a class="door dp" routerLink="/stay-in-touch"><span class="im"><img [src]="IMG + PICS.touch" alt=""></span><span class="dt"><span class="t">{{ 'home.stayInTouch' | transloco }}</span><span class="x">{{ 'home.stayInTouchSub' | transloco }}</span></span></a>}
      }
      @if (site.desktop()) {
        <a class="door dp" routerLink="/give"><span class="im"><img [src]="IMG + PICS.give" alt=""></span><span class="dt"><span class="t">{{ 'home.give' | transloco }}</span><span class="x">{{ 'home.sambhavanai' | transloco }}</span></span></a>
        <a class="door dp" routerLink="/thirumaligais"><span class="im"><img [src]="IMG + PICS.thirumaligais" alt=""></span><span class="dt"><span class="t">{{ 'home.ourThirumaligais' | transloco }}</span><span class="x">{{ 'home.thirumaligaisSub' | transloco }}</span></span></a>
        <a class="door dp" routerLink="/1000-years"><span class="im"><img [src]="IMG + PICS.year" alt=""></span><span class="dt"><span class="t">{{ 'home.the1000Years' | transloco }}</span><span class="x">{{ 'home.yearSub' | transloco }}</span></span></a>
      }
    </ng-template>
    <ng-template #isNew><a class="new" routerLink="/swamy" [queryParams]="{ tab: 1 }"><span>{{ 'home.newHere' | transloco }}</span><b>{{ 'home.startWithSwamy' | transloco }} →</b></a></ng-template>

    <h1 class="vh" tabindex="-1">{{ 'home.home' | transloco }}</h1>
    <ng-container [ngTemplateOutlet]="hero" />
    @if (site.desktop()) {
      <div class="hlow"><div class="hcol"><ng-container [ngTemplateOutlet]="today" />@if (taD() && day() === 'big' && !event()) {<ng-container [ngTemplateOutlet]="learn" />} @else if (!(taD() && day() === 'norm' && monthly().length)) {<ng-container [ngTemplateOutlet]="isNew" />}</div><div class="doors"><ng-container [ngTemplateOutlet]="doors" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="today" />
      <div class="doors"><ng-container [ngTemplateOutlet]="doors" /></div>
    }`,
})
export class HomePage {
  site = inject(SiteService);
  lang = inject(LanguageService).lang;
  pick = pick;
  private i18n = inject(TranslocoService);
  private tsKeys = translateObjectSignal('ts');
  /** A string built here; reading tsKeys() redoes it when the translations load or the language changes. */
  private t(key: string, params?: Record<string, unknown>): string {
    return Object.keys(this.tsKeys()).length ? this.i18n.translate<string>('home.ts.' + key, params) : '';
  }
  agendaSoon() { this.site.say(this.i18n.translate('home.agendaSoon')); }
  /** ?day= in the address, or the menu's preview: show the sample content of that kind of day. */
  private params = toSignal(inject(ActivatedRoute).queryParamMap);
  private preview = computed(() => !!this.params()?.has('day'));
  now = inject(TodayStore);
  /** Whose thirunakshatram it is today, by the Tamil calendar. */
  stars = computed(() => (this.preview() ? [] : this.now.stars()));
  /** Azhwars and guru parampara Acharyas whose monthly thirunakshatram it is (B32). */
  monthly = computed(() => (this.preview() ? [] : this.now.monthly()));
  /** The story read most recently and not finished (B33, 6A). */
  story = inject(StoryProgress).latest;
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
  PICS = DOOR_PICS;
  MUD_PT = MUD_PT;
  MUD_VT = MUD_VT;
  c = inject(ContentService);
  star = computed(() => this.c.th()['24']);
  starStep = DAILY.indexOf('24');
  store = inject(EventsStore);
  /**
   * Tamil text is longer, so Tamil splits Home where it did not fit one screen:
   * on desktop 2 coming events, not 3, and on a great day the "learn before" card takes their place
   * (no "New here?" bar); on phones the Photos and Stay in touch doors go (they are in the menu).
   */
  taD = computed(() => this.site.desktop() && this.lang() === 'ta');
  /** The Next utsavam door: the next event and how soon, or the latest one when nothing is scheduled. */
  next = computed((): { title: string; x: string; of?: LocalizedText } => {
    if (this.store.status() === 'loading') return { title: this.t('nextUtsavam'), x: this.t('loading') };
    if (this.store.status() === 'error') return { title: this.t('utsavams'), x: this.t('seeAll') };
    const { recent, list } = this.store.shown();
    const e = list[0];
    if (!e) return { title: this.t('utsavams'), x: this.t('noneScheduled') };
    const date = `${e.dy} ${e.dd} ${e.mon}`;
    const name = pick(e.name, this.lang()).text, of = e.name;
    if (recent) return { title: this.t('latestUtsavam'), x: date + ' · ' + name, of };
    const days = Math.round((Date.parse(e.startYmd!) - Date.parse(todayYmd())) / 864e5);
    return { title: this.t('nextUtsavam'), x: days <= 0 ? this.t('onNow', { name }) : this.t(days === 1 ? 'inDay' : 'inDays', { date, n: days }), of: days <= 0 ? of : undefined };
  });
  sched = inject(ScheduleStore);
  /** The ring: Mudaliandan, then the Acharyas of our house whose portraits we have, each opening his page. */
  ring = computed((): RingItem[] => {
    const ha = this.c.ha();
    return PORTRAITS.map(({ no, img }) => {
      const i = ha.findIndex(x => x.no === no);
      return { img: IMG + img, name: ha[i]?.name ?? '', link: '/acharyas-of-our-house' + (i < 0 ? '' : '/' + i) };
    });
  });
  /** Days to Mudaliandan's 1000th thirunakshatram, rolled in digit by digit. */
  days = Math.max(0, Math.round((Date.parse(MUD_1000) - Date.parse(todayYmd())) / 864e5));
  digits = [...String(this.days)];
  /** What's new pops up once a visit, then tucks back into its label unless someone is reading it. */
  wn = signal(false);
  keep = false;
  constructor() {
    afterNextRender(() => {
      try {
        if (sessionStorage.getItem('wnShown')) return;
        sessionStorage.setItem('wnShown', '1');
      } catch { return; }
      setTimeout(() => this.wn.set(true), 1500);
      setTimeout(() => { if (!this.keep) this.wn.set(false); }, 8500);
    });
  }
  /** The Where is Swamy door: where he is now, or his next stop. */
  where = computed((): { x: string; of?: LocalizedText } => {
    if (this.sched.status() === 'loading') return { x: this.t('loading') };
    if (this.sched.status() === 'error') return { x: this.t('seeWhere') };
    const now = this.sched.now(), nx = this.sched.next()[0];
    if (now) return { x: this.t('till', { place: pick(now.place, this.lang()).text, till: now.till }), of: now.place };
    if (nx) return { x: this.t('nextFrom', { place: pick(nx.place, this.lang()).text, date: `${nx.dd} ${nx.mon}` }), of: nx.place };
    return { x: this.t('noTravel') };
  });
}
