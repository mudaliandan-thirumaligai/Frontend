import { Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { SiteService } from '../site.service';
import { EventsStore, todayYmd } from '../data/events.store';
import { DocumentsStore, GalleryStore, VideosStore, thumb } from '../data/media.store';
import { AlertStore } from '../data/alert.store';
import { ScheduleStore } from '../data/schedule.store';
import { TodayStore } from '../data/today.store';
import { IconComponent } from './icon.component';
import { LocalizedText, pick } from '../../shared/i18n/localized';
import { LanguageService } from '../../shared/services/language.service';

/** day: the last day the card was shown. at: when the newest thing this device has been told about was added. msg: the last admin message it was shown. */
interface Seen { day?: string; at?: number; msg?: string }
const SEEN = 'nms_seen';
function readSeen(): Seen {
  try { const v = JSON.parse(localStorage.getItem(SEEN) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}

/** When a record was added: the first 8 digits of a MongoDB _id are its time in seconds. */
const added = (id?: string) => (id && /^[0-9a-f]{24}$/i.test(id) ? parseInt(id.slice(0, 8), 16) * 1000 : 0);

interface News { key: string; name: LocalizedText; n?: number; link: string; img?: string; at: number }

/** The card on opening Home (mock-up 1B, docs/prototypes/notify): whose star day it is with a line from his story, and what was added since this device last looked. Once a day; a new message from the admin comes once more, alone. */
@Component({
  selector: 'nm-opening',
  imports: [NgTemplateOutlet, RouterLink, TranslocoPipe, IconComponent],
  template: `
    <dialog #box class="sheet opening" aria-labelledby="op-h" (click)="outside($event) && box.close()">
      <ng-template #msg>@if (alert(); as a) {<a class="opa" [routerLink]="a.link" (click)="box.close()">@if (star() || news().length) {<b>{{ 'home.open.alert' | transloco }}</b>}<span [attr.lang]="t(a.text).lang">{{ t(a.text).text }}</span></a>}</ng-template>
      @if (star() || news().length) {<ng-container *ngTemplateOutlet="msg" />}
      @if (star(); as s) {
        <div class="oph">@if (s.img) {<img [src]="s.img" alt="">}<div><p class="sub">{{ (s.yearly ? 'home.open.yearly' : 'home.open.monthly') | transloco }}</p><h2 id="op-h" tabindex="-1" autofocus [attr.lang]="t(s.name).lang">{{ t(s.name).text }}</h2></div><button class="ib" (click)="box.close()" [attr.aria-label]="'home.open.close' | transloco"><nm-icon name="x" /></button></div>
        @if (s.thought; as th) {<blockquote [attr.lang]="t(th.text).lang">{{ t(th.text).text }}</blockquote>@if (th.by; as by) {<p class="sub">{{ t(by).text }}</p>}}
        <div class="row"><a class="btn kum" [routerLink]="s.thaniyan" [queryParams]="s.tq">{{ 'home.open.recite' | transloco }}</a>@if (s.story) {<a class="btn sec" [routerLink]="s.story" [queryParams]="s.sq">{{ 'home.open.story' | transloco }}</a>}</div>
      } @else {
        <div class="oph">@if (news()[0]?.img; as i) {<img [src]="i" alt="">}<div><h2 id="op-h" tabindex="-1" autofocus>{{ (news().length ? 'home.open.new' : 'home.open.alert') | transloco }}</h2></div><button class="ib" (click)="box.close()" [attr.aria-label]="'home.open.close' | transloco"><nm-icon name="x" /></button></div>
        @if (!news().length) {<ng-container *ngTemplateOutlet="msg" />}
      }
      @if (news().length) {
        <div class="opn">@if (star()) {<b>{{ 'home.open.also' | transloco }}</b>}
          @for (x of news().slice(0, 2); track $index) {<a [routerLink]="x.link"><span>{{ 'home.open.' + x.key | transloco: { n: x.n } }}</span><span [attr.lang]="t(x.name).lang">{{ t(x.name).text }}</span></a>}
          @if (news().length > 2) {<a routerLink="/whats-new"><b>{{ 'home.open.more' | transloco }}</b></a>}
        </div>
      }
    </dialog>`,
})
export class OpeningComponent {
  private lang = inject(LanguageService).lang;
  private site = inject(SiteService);
  private today = inject(TodayStore);
  private alerts = inject(AlertStore);
  private box = viewChild.required<ElementRef<HTMLDialogElement>>('box');
  private seen = readSeen();
  /** What is new, or null once today's card was shown: then only an admin message can come, and photos, videos and documents need not load. */
  private added = this.seen.day === todayYmd() ? null : { gallery: inject(GalleryStore), videos: inject(VideosStore), events: inject(EventsStore), docs: inject(DocumentsStore), travels: inject(ScheduleStore) };
  private decided = false;
  private settled = signal(false);
  t = (v: LocalizedText) => pick(v, this.lang());

  star = computed(() => (this.added ? this.today.main() : undefined));
  private fresh = computed(() => [this.alerts, ...(this.added ? [this.today, ...Object.values(this.added)] : [])].every(s => s.fresh()));
  /** Everything with the time it was added, newest first. Past utsavams and travels are not news. */
  private items = computed((): News[] => {
    const from = this.added, now = todayYmd(), since = this.seen.at ?? Infinity;
    if (!from) return [];
    return [
      ...from.gallery.albums().map((a, k) => {
        const at = (a.ids ?? []).map(added);
        return { key: 'photos', name: a.name, n: at.filter(x => x > since).length, link: '/photos/' + k, img: thumb(a.images[0]), at: Math.max(0, ...at) };
      }),
      ...from.videos.all().map(v => ({ key: 'video', name: v.eventName ?? {}, link: '/videos', at: added(v._id) })),
      ...from.events.all().filter(e => e.endYmd! >= now).map(e => ({ key: 'event', name: e.name, link: '/utsavams/' + e.id, at: added(e.key) })),
      ...from.docs.all().map(d => ({ key: 'doc', name: d.title, link: '/documents', at: added(d._id) })),
      ...from.travels.all().filter(s => s.endYmd >= now).map(s => ({ key: 'travel', name: s.place, link: '/swamy/travels', at: added(s.id) })),
    ].sort((a, b) => b.at - a.at);
  });
  /** The admin's message, until this device has been shown it; also on a first visit. */
  alert = computed(() => { const a = this.alerts.latest(); return a && a._id !== this.seen.msg ? a : null; });
  news = computed(() => this.items().filter(x => x.at > (this.seen.at ?? Infinity)));

  constructor() {
    this.alerts.load();
    // Home shows first; the card comes once everything has answered, or after 6 s with what there is.
    let soon: ReturnType<typeof setTimeout>, late: ReturnType<typeof setTimeout>;
    afterNextRender(() => {
      soon = setTimeout(() => this.settled.set(true), 1200);
      late = setTimeout(() => this.decide(), 6000);
    });
    effect(() => { if (this.settled() && this.fresh()) untracked(() => this.decide()); });
    inject(DestroyRef).onDestroy(() => { clearTimeout(soon); clearTimeout(late); });
  }

  /** A click on the dimmed page, not on the card's own edge. */
  outside(e: MouseEvent) {
    const r = this.box().nativeElement.getBoundingClientRect();
    return e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  }

  private decide() {
    if (this.decided) return;
    this.decided = true;
    // Never over the first-visit language question or the menu; it comes the next time Home opens.
    const free = !document.querySelector('dialog[open]') && !this.site.menu();
    const show = free && !!(this.star() || this.news().length || this.alert());
    // Without every answer nothing is marked as seen, so what is missing now is still new next time.
    if (this.added && this.fresh() && (free || this.seen.at === undefined)) this.save({ at: Math.max(this.seen.at ?? 0, ...this.items().map(x => x.at)) });
    if (show) {
      this.save({ day: todayYmd(), ...(this.alert() && { msg: this.alert()!._id }) });
      this.box().nativeElement.showModal();
    }
  }
  private save(s: Seen) {
    try { localStorage.setItem(SEEN, JSON.stringify({ ...readSeen(), ...s })); } catch { /* storage full or blocked */ }
  }
}
