import { Component, computed, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { CONTENT_EN } from '../../data/content.en';
import { ContentService } from '../../data/content.service';
import { EventsStore, enText, homeAt } from '../../data/events.store';
import { ScheduleStore } from '../../data/schedule.store';
import { IMG } from '../../data/site';
import { IconComponent } from '../../ui/icon.component';
import { EvRowComponent } from '../../ui/ev-row.component';

/** A home index, or an old name link like "srirangam"; 0 when nothing matches. */
function homeOf(v: unknown): number {
  const s = String(v ?? '').trim().toLowerCase();
  if (/^\d+$/.test(s)) return Math.min(Number(s), CONTENT_EN.HOMES.length - 1);
  const slug = CONTENT_EN.HOMES.map(h => h.name.toLowerCase().replace(/\s+/g, '-'));
  let k = slug.indexOf(s);
  if (k < 0 && s) k = slug.findIndex(n => n.includes(s) || s.includes(n));
  return k < 0 ? 0 : k;
}

/** home1() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-home1-page',
  imports: [NgTemplateOutlet, IconComponent, EvRowComponent, TranslocoPipe],
  providers: [provideTranslocoScope('home1')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #top><div class="thumb" [attr.style]="site.desktop() ? 'height:260px' : 'height:120px'"><img [src]="IMG + h().img" [alt]="h().name"></div></ng-template>
    <ng-template #now><div class="today"><div class="eyebrow"><span class="tag t-s">{{ 'home1.swamy' | transloco }}</span></div><p style="font-size:16px">@if (sched.status() === 'loading') {{{ 'home1.loading' | transloco }}} @else if (sched.status() === 'error') {{{ 'home1.loadError' | transloco }}} @else if (here(); as s) {{{ 'home1.hereTill' | transloco: { till: s.till } }}} @else if (comes(); as s) {{{ 'home1.comes' | transloco: { when: s.short } }}} @else {{{ 'home1.noVisit' | transloco }}}</p></div></ng-template>
    <ng-template #story><div class="card"><h2 style="font-size:18px">{{ 'home1.story' | transloco }}</h2><p class="sub">{{ h().about }} <span class="ph">{{ 'home1.phStory' | transloco }}</span></p></div></ng-template>
    <ng-template #evs>@if (ev().length) {<div class="eyebrow"><span>{{ 'home1.utsavamsHere' | transloco }}</span></div>@for (e of ev(); track e.id) {<nm-ev-row [e]="e" />}}</ng-template>
    <ng-template #addr><div class="card" style="display:flex;gap:10px;align-items:center;justify-content:space-between"><span class="sub" style="font-size:15px">{{ h().address }}</span><a class="btn sec" [href]="maps()" target="_blank" rel="noopener"><nm-icon name="pin" />{{ 'home1.directions' | transloco }}</a></div></ng-template>
    <h1 class="h1" tabindex="-1">{{ 'home1.title' | transloco: { name: h().name } }}</h1>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="top" /><ng-container [ngTemplateOutlet]="addr" /></div><div style="display:flex;flex-direction:column;gap:8px"><ng-container [ngTemplateOutlet]="now" /><ng-container [ngTemplateOutlet]="story" /><ng-container [ngTemplateOutlet]="evs" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="top" /><ng-container [ngTemplateOutlet]="now" />
      @if (ev().length) {<ng-container [ngTemplateOutlet]="evs" />} @else {<ng-container [ngTemplateOutlet]="story" />}
      <ng-container [ngTemplateOutlet]="addr" />
    }`,
})
export class Home1Page {
  site = inject(SiteService);
  h_ = input<unknown>(0, { alias: 'h' });
  IMG = IMG;
  k = computed(() => homeOf(this.h_()));
  c = inject(ContentService);
  h = computed(() => this.c.homes()[this.k()]);
  store = inject(EventsStore);
  /** Coming utsavams held at this Thirumaligai. */
  ev = computed(() => this.store.upcoming().filter(e => homeAt(enText(e.place)) === this.k()).slice(0, this.site.desktop() ? 3 : 2));
  sched = inject(ScheduleStore);
  /** His stay today, when it is at this Thirumaligai. */
  here = computed(() => { const s = this.sched.now(); return s?.home === this.k() ? s : undefined; });
  /** His next planned stay at this Thirumaligai. */
  comes = computed(() => this.sched.next().find(s => s.home === this.k()));
  maps = computed(() => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CONTENT_EN.HOMES[this.k()].address));
}
