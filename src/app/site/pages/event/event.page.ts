import { Component, DestroyRef, ElementRef, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY } from '../../data/content';
import { ContentService } from '../../data/content.service';
import { MUD_PT } from '../../data/site';
import { EventsStore, enText, homeAt, todayYmd } from '../../data/events.store';
import { GalleryStore, VideosStore, thumb } from '../../data/media.store';
import { videoEmbedUrl } from '../../data/video-embed';
import { IconComponent } from '../../ui/icon.component';
import { NotfoundPage } from '../notfound/notfound.page';
import { LocalizedPipe, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** event() in docs/prototypes/review.html, with the event from the backend. Timings and agenda are one "Details" row (the description). */
@Component({
  selector: 'nm-event-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent, NotfoundPage, LocalizedPipe, LangTagComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  providers: [provideTranslocoScope('event')],
  template: `
    @if (store.status() === 'loading') {
      <h1 class="h1" tabindex="-1">{{ 'event.utsavam' | transloco }}</h1><p class="sub">{{ 'event.loading' | transloco }}</p>
    } @else if (store.status() === 'error') {
      <h1 class="h1" tabindex="-1">{{ 'event.utsavam' | transloco }}</h1><p class="sub">{{ 'event.loadError' | transloco }}</p>
    } @else if (e(); as e) {
      <ng-template #info>
        <dl class="kv"><div><dt>{{ 'event.when' | transloco }}</dt><dd>{{ e.when | localized }}</dd></div><div><dt>{{ 'event.where' | transloco }}</dt><dd>@if (home() >= 0) {<a class="link" [routerLink]="'/thirumaligais/' + home()"><span [attr.lang]="pick(e.place, lang()).lang">{{ e.place | localized }}</span></a>} @else {<span [attr.lang]="pick(e.place, lang()).text ? pick(e.place, lang()).lang : null">{{ (e.place | localized) || ('event.toBeAnnounced' | transloco) }}</span>}</dd></div>@if (calls().length) {<div><dt>{{ 'event.call' | transloco }}</dt><dd>@for (c of calls(); track c.tel; let l = $last) {<a class="link" [href]="'tel:' + c.tel">{{ c.show }}</a>@if (!l) { · }}</dd></div>}@if (e.details | localized) {<div><dt>{{ 'event.details' | transloco }}</dt><dd><div #dtext class="clamp" [style.-webkit-line-clamp]="site.desktop() ? 6 : 2" [attr.lang]="pick(e.details, lang()).lang">{{ e.details | localized }}</div>@if (clamped()) {<button class="link more" (click)="openDetails()">{{ 'event.readAll' | transloco }}</button>}</dd></div>}</dl>
        <dialog #sheet class="sheet" aria-labelledby="dtitle" (click)="$event.target === sheet && sheet.close()"><div class="sh"><h2 id="dtitle">{{ 'event.details' | transloco }}</h2><button class="btn sec" (click)="sheet.close()">{{ 'event.close' | transloco }}</button></div><div class="sb" tabindex="0" [attr.lang]="pick(e.details, lang()).lang">{{ e.details | localized }}</div></dialog>
        @if (e.invite || e.maps) {
          <!-- Only some utsavams have an invitation; the button shows only then. -->
          <div class="g2" [style.grid-template-columns]="e.invite && e.maps ? null : '1fr'">
            @if (e.invite) {<a class="btn pri" [href]="e.invite" target="_blank" rel="noopener">{{ 'event.invitation' | transloco }}</a>}
            @if (e.maps) {<a class="btn sec" [href]="e.maps" target="_blank" rel="noopener"><nm-icon name="pin" />{{ 'event.directions' | transloco }}</a>}
          </div>
        }
      </ng-template>
      <ng-template #th>
        @if (e.th === 'mud') {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ (over() ? 'event.hisThaniyan' : 'event.learnBefore') | transloco }}</span></div><h2 style="font-size:18px">{{ 'event.mudThaniyan' | transloco }}</h2><a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">{{ 'event.reciteHis' | transloco }}</a></div>
        } @else if (e.th) {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ (over() ? 'event.hisThaniyan' : 'event.learnBefore') | transloco }}</span></div><h2 style="font-size:18px">{{ 'event.someoneThaniyan' | transloco: { name: c.th()[e.th].name } }}</h2><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: DAILY.indexOf(e.th) || null }">{{ 'event.reciteHis' | transloco }}</a></div>
        }
      </ng-template>
      <ng-template #media>
        @if (vids().length) {
          <div class="card evm"><h2>{{ 'event.videos' | transloco }}</h2>
            @for (v of vids().slice(0, 2); track v.link) {<a class="ev" [href]="v.link" target="_blank" rel="noopener"><span class="thumb vid" style="width:88px;height:50px">@if (v.img) {<img [src]="v.img" alt="">}<span class="pl"><span><nm-icon name="play" /></span></span></span><span style="min-width:0"><span class="t" [attr.lang]="pick(v.name, lang()).lang">{{ v.name | localized }}</span></span></a>}
            @if (vids().length > 2) {<a class="link more" routerLink="/videos">{{ 'event.allVideos' | transloco }}</a>}
          </div>
        }
        @if (album(); as al) {
          <div class="card evm"><h2>{{ 'event.photos' | transloco }}</h2>
            <div class="pics" style="grid-template-columns:repeat(4,1fr)">@for (u of al.a.images.slice(0, 4); track $index) {<a [routerLink]="['/photos', al.k, $index]" [attr.aria-label]="'event.photoN' | transloco: { n: $index + 1 }"><img [src]="thumb(u)" alt=""></a>}</div>
            @if (al.a.images.length > 4) {<a class="link more" [routerLink]="['/photos', al.k]">{{ 'event.allPhotos' | transloco: { n: al.a.images.length } }}</a>}
          </div>
        }
      </ng-template>
      <ng-template #after>
        <div class="card"><div class="eyebrow"><span>{{ 'event.after' | transloco }}</span></div>
          @if (e.photos) {<p class="sub">{{ 'event.photosOfThis' | transloco }} <a class="link" [href]="e.photos" target="_blank" rel="noopener">{{ 'event.seePhotos' | transloco }}</a></p>}
          @else {<p class="sub">{{ 'event.photosAddedHere' | transloco }} <a class="link" routerLink="/photos">{{ 'event.pastPhotos' | transloco }}</a></p>}
        </div>
      </ng-template>

      <div><span class="tag" [class]="'t-' + e.type">{{ c.type()[e.type] }}</span><h1 class="h1" tabindex="-1" [attr.lang]="pick(e.name, lang()).lang">{{ e.name | localized }}</h1><nm-lang-tag [of]="e.name" /></div>
      @if (site.desktop()) {
        <div class="cols"><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="info" /></div><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="th" /><ng-container [ngTemplateOutlet]="media" />@if (e.photos || !(vids().length || album())) {<ng-container [ngTemplateOutlet]="after" />}</div></div>
      } @else {
        <ng-container [ngTemplateOutlet]="info" />
        <ng-container [ngTemplateOutlet]="media" />
        <div class="g2">
          @if (e.th === 'mud') {<a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">{{ 'event.reciteHis' | transloco }}</a>} @else if (e.th) {<a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: DAILY.indexOf(e.th) || null }">{{ 'event.reciteHis' | transloco }}</a>}
          @if (e.photos) {<a class="btn sec" [href]="e.photos" target="_blank" rel="noopener">{{ 'event.seePhotos' | transloco }}</a>} @else if (!album()) {<a class="btn sec" routerLink="/photos">{{ 'event.pastPhotos' | transloco }}</a>}
        </div>
      }
    } @else {
      <nm-notfound-page />
    }`,
})
export class EventPage {
  site = inject(SiteService);
  lang = inject(LanguageService).lang;
  pick = pick;
  store = inject(EventsStore);
  ev = input('');
  e = computed(() => this.store.byId(this.ev()));
  private gallery = inject(GalleryStore);
  private videos = inject(VideosStore);
  thumb = thumb;
  /** The photos and videos linked to this utsavam. */
  album = computed(() => this.gallery.ofEvent(this.e()?.key));
  vids = computed(() => this.videos.ofEvent(this.e()?.key).filter(v => v.youtubeLink).map(v => {
    const link = v.youtubeLink!.trim(), yt = videoEmbedUrl(link).match(/youtube\.com\/embed\/([\w-]{11})/)?.[1];
    return { name: v.eventName, link: /^https?:\/\//i.test(link) ? link : 'https://' + link, img: yt ? `https://i.ytimg.com/vi/${yt}/mqdefault.jpg` : '' };
  }));
  home = computed(() => homeAt(enText(this.e()?.place)));
  /** The utsavam has ended, so "before you go" no longer fits. */
  over = computed(() => (this.e()?.endYmd || '9') < todayYmd());
  /** Indian mobile numbers written in the description, to tap and call (not digits inside a longer number, like a bank account). */
  calls = computed(() => [...new Set((enText(this.e()?.details).match(/(?<![\d\w])(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g) || []).map(x => x.replace(/\D/g, '').slice(-10)))]
    .map(d => ({ tel: '+91' + d, show: d.slice(0, 5) + ' ' + d.slice(5) })));
  private dtext = viewChild<ElementRef<HTMLElement>>('dtext');
  private sheet = viewChild<ElementRef<HTMLDialogElement>>('sheet');
  /** True when the description is longer than the lines shown, so "Read all details" is needed. */
  clamped = signal(false);
  private ro = new ResizeObserver(() => this.check());

  constructor() {
    effect(() => { const el = this.dtext()?.nativeElement; this.site.desktop(); this.lang(); untracked(() => { this.ro.disconnect(); if (el) { this.ro.observe(el); requestAnimationFrame(() => this.check()); } }); });
    inject(DestroyRef).onDestroy(() => this.ro.disconnect());
  }

  private check() { const el = this.dtext()?.nativeElement; this.clamped.set(!!el && el.scrollHeight > el.clientHeight + 1); }
  openDetails() { this.sheet()?.nativeElement.showModal(); }
  c = inject(ContentService);
  DAILY = DAILY;
  MUD_PT = MUD_PT;
}
