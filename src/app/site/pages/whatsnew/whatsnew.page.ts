import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IMG, num } from '../../data/site';
import { EventsStore, monthLabel, todayYmd } from '../../data/events.store';
import { ScheduleStore } from '../../data/schedule.store';
import { GalleryStore, VideosStore, thumb } from '../../data/media.store';
import { IconComponent } from '../../ui/icon.component';
import { videoEmbedUrl } from '../../../pages/User/Videos/video-embed';
import { LocalizedText, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope, TranslocoService, translateObjectSignal } from '@jsverse/transloco';

/** One card: what the strip, the card and Back/Next need. */
interface Card { k: 'year' | 'photos' | 'event' | 'swamy'; strip: string; next: string; tag: string; tagCls: string; h: string; of?: LocalizedText; sub: string; pics: string[]; link: string; btn: string }

const dayF = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' });
const shortDay = (d: Date) => { const p = Object.fromEntries(dayF.formatToParts(d).map(x => [x.type, x.value])); return `${p['weekday']} ${p['day']} ${p['month']}`; };

/** What's new: option B2 in docs/prototypes/highlights/index.html (1000th year first). The cards fill themselves from the stores. */
@Component({
  selector: 'nm-whatsnew-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent, LangTagComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  providers: [provideTranslocoScope('whatsnew')],
  template: `
    <ng-template #card let-c>
      @if (c.k === 'year') {
        <div class="bigc dark wn-year"><div class="eyebrow"><span>{{ 'whatsnew.announcement' | transloco }}</span></div><h2>{{ 'whatsnew.mud1000th' | transloco }}</h2><p>{{ 'whatsnew.chithirai2027' | transloco }} · {{ 'whatsnew.koil' | transloco }}<br><span class="ph">{{ 'whatsnew.date' | transloco }}</span> · <span class="ph">{{ 'whatsnew.time' | transloco }}</span></p><div class="row" style="margin-top:auto"><a class="btn wht" routerLink="/1000-years">{{ 'whatsnew.the1000Years' | transloco }}</a></div></div>
      } @else {
        <div class="bigc">
          @if (c.pics.length > 1) {<div class="im">@for (p of c.pics; track $index) {<img [src]="p" alt="">}</div>}
          @else {<span class="thumb wn-im"><img [src]="c.pics[0]" alt="" [style.object-position]="c.k === 'swamy' ? 'top' : null"></span>}
          <div class="bd"><span class="tag" [class]="c.tagCls">{{ c.tag }}</span><h2 [attr.lang]="c.of ? pick(c.of, lang()).lang : null">{{ c.h }}</h2><nm-lang-tag [of]="c.of" />@if (c.sub) {<p class="sub">{{ c.sub }}</p>}
            <a class="btn" [class]="c.k === 'photos' ? 'pri' : 'sec'" style="margin-top:4px" [routerLink]="c.link">@if (c.k === 'photos') {<nm-icon name="image" />}{{ c.btn }}</a></div>
        </div>
      }
    </ng-template>

    @if (site.desktop()) {
      <div class="wn-head"><h1 class="h1" tabindex="-1">{{ 'whatsnew.whatsNew' | transloco }}</h1><p class="sub">{{ today }}. {{ 'whatsnew.toKnow' | transloco: { n: ('whatsnew.num' + cards().length | transloco) } }}</p></div>
      <div class="wn-grid" [style.grid-template-columns]="'repeat(' + cards().length + ',1fr)'">@for (c of cards(); track c.k) {<ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: c }" />}</div>
      @if (video(); as v) {
        <div class="ev wn-also"><a class="wn-v" [href]="v.href" target="_blank" rel="noopener"><span class="lead thumb vid">@if (v.img) {<img [src]="v.img" alt="">}<span class="pl"><span><nm-icon name="play" /></span></span></span><span><span class="t">{{ 'whatsnew.alsoNew' | transloco: { name: v.t } }} <nm-lang-tag [of]="v.of" /></span><span class="x">{{ 'whatsnew.onSite' | transloco: { site: v.on } }}</span></span></a><a class="link" style="font-size:16px" routerLink="/videos">{{ 'whatsnew.allVideos' | transloco }}</a></div>
      }
    } @else {
      <div class="eyebrow wn-head" style="align-items:flex-end"><h1 class="h1" tabindex="-1">{{ 'whatsnew.whatsNew' | transloco }}</h1><span>{{ 'whatsnew.nOfN' | transloco: { i: i() + 1, n: cards().length } }}</span></div>
      <nav class="tbs" [attr.aria-label]="'whatsnew.theCards' | transloco: { n: cards().length }">@for (c of cards(); track c.k; let k = $index) {<button class="tb" [attr.aria-current]="k === i() ? 'true' : null" (click)="go(k)"><span class="tbi">@if (c.k === 'year') {<span class="dk"><nm-icon name="news" /></span>} @else {<img [src]="c.pics[0]" alt="" [style.object-position]="c.k === 'swamy' ? 'top' : null">}</span><span class="tbl">{{ c.strip }}</span></button>}</nav>
      <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: cards()[i()] }" />
      <div class="pgr wn-nav"><button class="btn sec" [disabled]="i() === 0" (click)="go(i() - 1)"><nm-icon name="back" />{{ 'whatsnew.back' | transloco }}</button><button class="btn sec" [disabled]="i() === cards().length - 1" (click)="go(i() + 1)">{{ i() < cards().length - 1 ? ('whatsnew.nextCard' | transloco: { name: cards()[i() + 1].next }) : ('whatsnew.next' | transloco) }}<nm-icon name="fwd" /></button></div>
    }`,
})
export class WhatsNewPage {
  site = inject(SiteService);
  lang = inject(LanguageService).lang;
  pick = pick;
  private i18n = inject(TranslocoService);
  private tsKeys = translateObjectSignal('ts');
  /** A string built here; reading tsKeys() redoes it when the translations load or the language changes. */
  private t(key: string, params?: Record<string, unknown>): string {
    return Object.keys(this.tsKeys()).length ? this.i18n.translate<string>('whatsnew.ts.' + key, params) : '';
  }
  private router = inject(Router);
  private gallery = inject(GalleryStore);
  private events = inject(EventsStore);
  private sched = inject(ScheduleStore);
  private videos = inject(VideosStore);
  /** The card shown on the phone. */
  c = input(0, { transform: num });
  today = shortDay(new Date());

  /** 1000th year (pinned), the latest album, the next utsavam, Swamy's next stay. A card whose store has nothing is left out. */
  cards = computed(() => {
    const out: Card[] = [{ k: 'year', strip: this.t('year1000th'), next: this.t('the1000thYear'), tag: '', tagCls: '', h: '', sub: '', pics: [], link: '/1000-years', btn: '' }];

    const g = this.gallery.status(), a = this.gallery.albums()[0];
    if (g !== 'ok' || a) out.push({
      k: 'photos', strip: this.t('photos'), next: this.t('thePhotos'), tag: a ? this.t('latestPhotos') + (a.month ? ' · ' + monthLabel(a.month) : a.year ? ' · ' + a.year : '') : this.t('photos'), tagCls: '',
      h: a ? pick(a.name, this.lang()).text : this.t('photos'), of: a?.name, sub: a ? this.t(a.images.length === 1 ? 'photoOne' : 'photoMany', { n: a.images.length }) : this.t(g === 'loading' ? 'loadingPhotos' : 'photosError'),
      pics: a ? a.images.slice(0, 3).map(thumb) : [IMG + 'perumal_08.jpg'], link: a ? '/photos/0' : '/photos', btn: this.t('seePhotos'),
    });

    const es = this.events.status(), up = this.events.upcoming()[0], e = up || this.events.past()[0];
    if (es !== 'ok' || e) {
      let tag = this.t('nextUtsavam'), sub = this.t(es === 'loading' ? 'loadingUtsavams' : 'utsavamsError');
      if (e) {
        const date = `${e.dy} ${e.dd} ${e.mon}`;
        const days = Math.round((Date.parse(e.startYmd!) - Date.parse(todayYmd())) / 864e5);
        tag = up ? this.t('nextUtsavam') + ' · ' + (days <= 0 ? this.t('onNow') : this.t(days === 1 ? 'inDay' : 'inDays', { date, n: days })) : this.t('latestUtsavam') + ' · ' + date + ' ' + e.startYmd!.slice(0, 4);
        sub = pick(e.place, this.lang()).text;
      }
      out.push({ k: 'event', strip: this.t(up || !e ? 'nextUtsavam' : 'latestUtsavam'), next: this.t(up || !e ? 'theNextUtsavam' : 'theLatestUtsavam'), tag, tagCls: e ? 't-' + e.type : '', h: e ? pick(e.name, this.lang()).text : this.t('utsavams'), of: e?.name, sub, pics: [IMG + 'perumal_03.jpg'], link: e ? '/utsavams/' + e.id : '/utsavams', btn: this.t('details') });
    }

    const ss = this.sched.status(), now = this.sched.now(), nx = this.sched.next()[0], last = this.sched.past()[0];
    if (ss !== 'ok' || now || nx || last) {
      let tag = this.t('travels'), h = this.t('whereIsSwamy'), sub = this.t(ss === 'loading' ? 'loadingTravels' : 'travelsError');
      const text = (v: LocalizedText) => pick(v, this.lang()).text;
      let of: LocalizedText | undefined;
      if (nx) { tag = this.t('nextStay'); of = nx.place; h = text(of); sub = nx.short + (now ? ' · ' + this.t('nowAt', { place: text(now.place) }) : ''); }
      else if (now) { tag = this.t('whereNow'); of = now.place; h = text(of); sub = this.t('tillNoFurther', { till: now.till }); }
      else if (last) { tag = this.t('lastStay'); of = last.place; h = text(of); sub = last.when + ' · ' + this.t('noTravelPlanned'); }
      out.push({ k: 'swamy', strip: this.t('swamy'), next: this.t('swamy'), tag, tagCls: 't-s', h, of, sub, pics: [IMG + 'aachariyan.jpg'], link: '/swamy', btn: this.t('whereIsSwamy') });
    }
    return out;
  });
  i = computed(() => Math.min(Math.max(this.c(), 0), this.cards().length - 1));

  /** Also new (desktop): the first video in the list, as the Videos page shows it. */
  video = computed(() => {
    const v = this.videos.all()[0], link = (v?.youtubeLink || '').trim();
    if (!v || !link) return null;
    const embed = videoEmbedUrl(link);
    const yt = embed.match(/youtube\.com\/embed\/([\w-]{11})/)?.[1];
    const on = yt ? 'YouTube' : /instagram/.test(embed) ? 'Instagram' : /facebook/.test(embed) ? 'Facebook' : /vimeo/.test(embed) ? 'Vimeo' : /drive\.google/.test(embed) ? 'Google Drive' : this.t('theWeb');
    return { t: pick(v.eventName, this.lang()).text.trim() || this.t('aNew'), of: v.eventName, on, href: /^https?:\/\//i.test(link) ? link : 'https://' + link, img: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '' };
  });

  go(k: number) {
    this.router.navigate([], { queryParams: { c: k || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
