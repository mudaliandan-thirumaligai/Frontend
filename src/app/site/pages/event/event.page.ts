import { Component, DestroyRef, ElementRef, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, TH, TYPE } from '../../data/content';
import { MUD_PT } from '../../data/site';
import { EventsStore, homeAt, todayYmd } from '../../data/events.store';
import { IconComponent } from '../../ui/icon.component';
import { NotfoundPage } from '../notfound/notfound.page';

/** event() in docs/prototypes/review.html, with the event from the backend. Timings and agenda are one "Details" row (the description). */
@Component({
  selector: 'nm-event-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent, NotfoundPage],
  host: { style: 'display:contents' },
  template: `
    @if (store.status() === 'loading') {
      <h1 class="h1" tabindex="-1">Utsavam</h1><p class="sub">Loading the utsavam…</p>
    } @else if (store.status() === 'error') {
      <h1 class="h1" tabindex="-1">Utsavam</h1><p class="sub">The utsavam could not be loaded. Please try again later.</p>
    } @else if (e(); as e) {
      <ng-template #info>
        <dl class="kv"><div><dt>When</dt><dd>{{ e.when }}</dd></div><div><dt>Where</dt><dd>@if (home() >= 0) {<a class="link" [routerLink]="'/thirumaligais/' + home()">{{ e.place }}</a>} @else {{{ e.place || 'To be announced' }}}</dd></div>@if (calls().length) {<div><dt>Call</dt><dd>@for (c of calls(); track c.tel; let l = $last) {<a class="link" [href]="'tel:' + c.tel">{{ c.show }}</a>@if (!l) { · }}</dd></div>}@if (e.details) {<div><dt>Details</dt><dd><div #dtext class="clamp" [style.-webkit-line-clamp]="site.desktop() ? 6 : 2">{{ e.details }}</div>@if (clamped()) {<button class="link more" (click)="openDetails()">Read all details</button>}</dd></div>}</dl>
        <dialog #sheet class="sheet" aria-labelledby="dtitle" (click)="$event.target === sheet && sheet.close()"><div class="sh"><h2 id="dtitle">Details</h2><button class="btn sec" (click)="sheet.close()">Close</button></div><div class="sb" tabindex="0">{{ e.details }}</div></dialog>
        @if (e.invite || e.maps) {
          <!-- Only some utsavams have an invitation; the button shows only then. -->
          <div class="g2" [style.grid-template-columns]="e.invite && e.maps ? null : '1fr'">
            @if (e.invite) {<a class="btn pri" [href]="e.invite" target="_blank" rel="noopener">Invitation</a>}
            @if (e.maps) {<a class="btn sec" [href]="e.maps" target="_blank" rel="noopener"><nm-icon name="pin" />Directions</a>}
          </div>
        }
      </ng-template>
      <ng-template #th>
        @if (e.th === 'mud') {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ over() ? 'His thaniyan' : 'Learn before you go' }}</span></div><h2 style="font-size:18px">Sri Mudaliandan's thaniyan</h2><a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">Recite his thaniyan</a></div>
        } @else if (e.th) {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ over() ? 'His thaniyan' : 'Learn before you go' }}</span></div><h2 style="font-size:18px">{{ TH[e.th].n }}'s thaniyan</h2><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: DAILY.indexOf(e.th) || null }">Recite his thaniyan</a></div>
        }
      </ng-template>
      <ng-template #after>
        <div class="card"><div class="eyebrow"><span>After the utsavam</span></div>
          @if (e.photos) {<p class="sub">Photos and videos of this utsavam. <a class="link" [href]="e.photos" target="_blank" rel="noopener">See the photos</a></p>}
          @else {<p class="sub">Photos and videos are added here. <a class="link" routerLink="/photos">Past photos</a></p>}
        </div>
      </ng-template>

      <div><span class="tag" [class]="'t-' + e.type">{{ TYPE[e.type] }}</span><h1 class="h1" tabindex="-1">{{ e.name }}</h1></div>
      @if (site.desktop()) {
        <div class="cols"><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="info" /></div><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="th" /><ng-container [ngTemplateOutlet]="after" /></div></div>
      } @else {
        <ng-container [ngTemplateOutlet]="info" />
        <div class="g2">
          @if (e.th === 'mud') {<a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">Recite his thaniyan</a>} @else if (e.th) {<a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: DAILY.indexOf(e.th) || null }">Recite his thaniyan</a>}
          @if (e.photos) {<a class="btn sec" [href]="e.photos" target="_blank" rel="noopener">See the photos</a>} @else {<a class="btn sec" routerLink="/photos">Past photos</a>}
        </div>
      }
    } @else {
      <nm-notfound-page />
    }`,
})
export class EventPage {
  site = inject(SiteService);
  store = inject(EventsStore);
  ev = input('');
  e = computed(() => this.store.byId(this.ev()));
  home = computed(() => homeAt(this.e()?.place || ''));
  /** The utsavam has ended, so "before you go" no longer fits. */
  over = computed(() => (this.e()?.endYmd || '9') < todayYmd());
  /** Indian mobile numbers written in the description, to tap and call (not digits inside a longer number, like a bank account). */
  calls = computed(() => [...new Set(((this.e()?.details || '').match(/(?<![\d\w])(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g) || []).map(x => x.replace(/\D/g, '').slice(-10)))]
    .map(d => ({ tel: '+91' + d, show: d.slice(0, 5) + ' ' + d.slice(5) })));
  private dtext = viewChild<ElementRef<HTMLElement>>('dtext');
  private sheet = viewChild<ElementRef<HTMLDialogElement>>('sheet');
  /** True when the description is longer than the lines shown, so "Read all details" is needed. */
  clamped = signal(false);
  private ro = new ResizeObserver(() => this.check());

  constructor() {
    effect(() => { const el = this.dtext()?.nativeElement; this.site.desktop(); untracked(() => { this.ro.disconnect(); if (el) { this.ro.observe(el); requestAnimationFrame(() => this.check()); } }); });
    inject(DestroyRef).onDestroy(() => this.ro.disconnect());
  }

  private check() { const el = this.dtext()?.nativeElement; this.clamped.set(!!el && el.scrollHeight > el.clientHeight + 1); }
  openDetails() { this.sheet()?.nativeElement.showModal(); }
  TH = TH;
  TYPE = TYPE;
  DAILY = DAILY;
  MUD_PT = MUD_PT;
}
