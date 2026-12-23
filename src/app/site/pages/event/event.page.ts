import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, TH, TYPE } from '../../data/content';
import { MUD_PT } from '../../data/site';
import { EventsStore, homeAt } from '../../data/events.store';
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
        <dl class="kv"><div><dt>When</dt><dd>{{ e.when }}</dd></div><div><dt>Where</dt><dd>@if (home() >= 0) {<a class="link" [routerLink]="'/thirumaligais/' + home()">{{ e.place }}</a>} @else {{{ e.place || 'To be announced' }}}</dd></div>@if (e.details) {<div><dt>Details</dt><dd><div style="white-space:pre-line;overflow:auto" [style.max-height]="site.desktop() ? '12em' : '6.5em'" tabindex="0" role="region" aria-label="Details">{{ e.details }}</div></dd></div>}</dl>
        <div class="g2">
          @if (e.invite) {<a class="btn pri" [href]="e.invite" target="_blank" rel="noopener">Invitation</a>} @else {<button class="btn pri" (click)="site.say('The invitation is added here when it is ready')">Invitation</button>}
          @if (e.maps) {<a class="btn sec" [href]="e.maps" target="_blank" rel="noopener"><nm-icon name="pin" />Directions</a>}
        </div>
      </ng-template>
      <ng-template #th>
        @if (e.th === 'mud') {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">Learn before you go</span></div><h2 style="font-size:18px">Sri Mudaliandan's thaniyan</h2><a class="btn kum" [routerLink]="'/prayers/p/' + MUD_PT">Recite his thaniyan</a></div>
        } @else if (e.th) {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">Learn before you go</span></div><h2 style="font-size:18px">{{ TH[e.th].n }}'s thaniyan</h2><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: DAILY.indexOf(e.th) || null }">Recite his thaniyan</a></div>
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
        <ng-container [ngTemplateOutlet]="info" /><ng-container [ngTemplateOutlet]="th" /><ng-container [ngTemplateOutlet]="after" />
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
  TH = TH;
  TYPE = TYPE;
  DAILY = DAILY;
  MUD_PT = MUD_PT;
}
