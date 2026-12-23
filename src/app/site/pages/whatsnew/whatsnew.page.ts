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

/** One card: what the strip, the card and Back/Next need. */
interface Card { k: 'year' | 'photos' | 'event' | 'swamy'; strip: string; next: string; tag: string; tagCls: string; h: string; sub: string; pics: string[]; link: string; btn: string }

const ONE = ['', 'one', 'two', 'three', 'four'];
const dayF = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' });
const shortDay = (d: Date) => { const p = Object.fromEntries(dayF.formatToParts(d).map(x => [x.type, x.value])); return `${p['weekday']} ${p['day']} ${p['month']}`; };

/** What's new: option B2 in docs/prototypes/highlights/index.html (1000th year first). The cards fill themselves from the stores. */
@Component({
  selector: 'nm-whatsnew-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #card let-c>
      @if (c.k === 'year') {
        <div class="bigc dark wn-year"><div class="eyebrow"><span>Announcement</span></div><h2>Mudaliandan's 1000th Thirunakshatram</h2><p>Chithirai Punarpusam 2027 · Singaperumal Koil<br><span class="ph">‹date›</span> · <span class="ph">‹time›</span></p><div class="row" style="margin-top:auto"><a class="btn wht" routerLink="/1000-years">The 1000 years</a></div></div>
      } @else {
        <div class="bigc">
          @if (c.pics.length > 1) {<div class="im">@for (p of c.pics; track $index) {<img [src]="p" alt="">}</div>}
          @else {<span class="thumb wn-im"><img [src]="c.pics[0]" alt="" [style.object-position]="c.k === 'swamy' ? 'top' : null"></span>}
          <div class="bd"><span class="tag" [class]="c.tagCls">{{ c.tag }}</span><h2>{{ c.h }}</h2>@if (c.sub) {<p class="sub">{{ c.sub }}</p>}
            <a class="btn" [class]="c.k === 'photos' ? 'pri' : 'sec'" style="margin-top:4px" [routerLink]="c.link">@if (c.k === 'photos') {<nm-icon name="image" />}{{ c.btn }}</a></div>
        </div>
      }
    </ng-template>

    @if (site.desktop()) {
      <div class="wn-head"><h1 class="h1" tabindex="-1">What's new</h1><p class="sub">{{ today }}. The {{ ONE[cards().length] }} things to know.</p></div>
      <div class="wn-grid" [style.grid-template-columns]="'repeat(' + cards().length + ',1fr)'">@for (c of cards(); track c.k) {<ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: c }" />}</div>
      @if (video(); as v) {
        <div class="ev wn-also"><a class="wn-v" [href]="v.href" target="_blank" rel="noopener"><span class="lead thumb vid">@if (v.img) {<img [src]="v.img" alt="">}<span class="pl"><span><nm-icon name="play" /></span></span></span><span><span class="t">Also new: {{ v.t }} video</span><span class="x">On {{ v.on }}</span></span></a><a class="link" style="font-size:16px" routerLink="/videos">All videos</a></div>
      }
    } @else {
      <div class="eyebrow wn-head" style="align-items:flex-end"><h1 class="h1" tabindex="-1">What's new</h1><span>{{ i() + 1 }} of {{ cards().length }}</span></div>
      <nav class="tbs" [attr.aria-label]="'The ' + cards().length + ' cards'">@for (c of cards(); track c.k; let k = $index) {<button class="tb" [attr.aria-current]="k === i() ? 'true' : null" (click)="go(k)"><span class="tbi">@if (c.k === 'year') {<span class="dk"><nm-icon name="news" /></span>} @else {<img [src]="c.pics[0]" alt="" [style.object-position]="c.k === 'swamy' ? 'top' : null">}</span><span class="tbl">{{ c.strip }}</span></button>}</nav>
      <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: cards()[i()] }" />
      <div class="pgr wn-nav"><button class="btn sec" [disabled]="i() === 0" (click)="go(i() - 1)"><nm-icon name="back" />Back</button><button class="btn sec" [disabled]="i() === cards().length - 1" (click)="go(i() + 1)">{{ i() < cards().length - 1 ? 'Next: ' + cards()[i() + 1].next : 'Next' }}<nm-icon name="fwd" /></button></div>
    }`,
})
export class WhatsNewPage {
  site = inject(SiteService);
  private router = inject(Router);
  private gallery = inject(GalleryStore);
  private events = inject(EventsStore);
  private sched = inject(ScheduleStore);
  private videos = inject(VideosStore);
  /** The card shown on the phone. */
  c = input(0, { transform: num });
  ONE = ONE;
  today = shortDay(new Date());

  /** 1000th year (pinned), the latest album, the next utsavam, Swamy's next stay. A card whose store has nothing is left out. */
  cards = computed(() => {
    const out: Card[] = [{ k: 'year', strip: '1000th year', next: 'the 1000th year', tag: '', tagCls: '', h: '', sub: '', pics: [], link: '/1000-years', btn: '' }];

    const g = this.gallery.status(), a = this.gallery.albums()[0];
    if (g !== 'ok' || a) out.push({
      k: 'photos', strip: 'Photos', next: 'the photos', tag: a ? 'Latest photos' + (a.month ? ' · ' + monthLabel(a.month) : a.year ? ' · ' + a.year : '') : 'Photos', tagCls: '',
      h: a ? a.name : 'Photos', sub: a ? a.images.length + (a.images.length === 1 ? ' photo' : ' photos') : g === 'loading' ? 'Loading the photos…' : 'The photos could not be loaded. Please try again later.',
      pics: a ? a.images.slice(0, 3).map(thumb) : [IMG + 'perumal_08.jpg'], link: a ? '/photos/0' : '/photos', btn: 'See the photos',
    });

    const es = this.events.status(), up = this.events.upcoming()[0], e = up || this.events.past()[0];
    if (es !== 'ok' || e) {
      let tag = 'Next utsavam', sub = es === 'loading' ? 'Loading the utsavams…' : 'The utsavams could not be loaded. Please try again later.';
      if (e) {
        const date = `${e.dy} ${e.dd} ${e.mon}`;
        const days = Math.round((Date.parse(e.startYmd!) - Date.parse(todayYmd())) / 864e5);
        tag = up ? 'Next utsavam · ' + (days <= 0 ? 'on now' : date + ' · in ' + days + (days === 1 ? ' day' : ' days')) : 'Latest utsavam · ' + date + ' ' + e.startYmd!.slice(0, 4);
        sub = e.place;
      }
      out.push({ k: 'event', strip: up || !e ? 'Next utsavam' : 'Latest utsavam', next: up || !e ? 'the next utsavam' : 'the latest utsavam', tag, tagCls: e ? 't-' + e.type : '', h: e ? e.name : 'Utsavams', sub, pics: [IMG + 'perumal_03.jpg'], link: e ? '/utsavams/' + e.id : '/utsavams', btn: 'Details' });
    }

    const ss = this.sched.status(), now = this.sched.now(), nx = this.sched.next()[0], last = this.sched.past()[0];
    if (ss !== 'ok' || now || nx || last) {
      let tag = "Swamy's travels", h = 'Where is Swamy', sub = ss === 'loading' ? "Loading Swamy's travels…" : "Swamy's travels could not be loaded. Please try again later.";
      if (nx) { tag = "Swamy's next stay"; h = nx.place; sub = nx.short + (now ? ' · now at ' + now.place : ''); }
      else if (now) { tag = 'Where Swamy is now'; h = now.place; sub = 'till ' + now.till + ' · no further travel planned yet'; }
      else if (last) { tag = "Swamy's last stay"; h = last.place; sub = last.when + ' · no travel planned yet'; }
      out.push({ k: 'swamy', strip: 'Swamy', next: 'Swamy', tag, tagCls: 't-s', h, sub, pics: [IMG + 'aachariyan.jpg'], link: '/swamy', btn: 'Where is Swamy' });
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
    const on = yt ? 'YouTube' : /instagram/.test(embed) ? 'Instagram' : /facebook/.test(embed) ? 'Facebook' : /vimeo/.test(embed) ? 'Vimeo' : /drive\.google/.test(embed) ? 'Google Drive' : 'the web';
    return { t: (v.eventName || 'A new').trim(), on, href: /^https?:\/\//i.test(link) ? link : 'https://' + link, img: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '' };
  });

  go(k: number) {
    this.router.navigate([], { queryParams: { c: k || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
