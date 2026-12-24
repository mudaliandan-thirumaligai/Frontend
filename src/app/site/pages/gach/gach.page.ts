import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { CONTENT_EN } from '../../data/content.en';
import { ContentService } from '../../data/content.service';
import { StoryRef } from '../../data/story-progress';
import { IMG, MUD_GA, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { VerseComponent } from '../../ui/verse.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** The temples whose history belongs to an Acharya's story. */
const TEMPLES: Record<string, string> = { 'ac-mudaliandan': 'temple-pachai', 'ac-annavilappan': 'temple-singaperumal' };
/** Acharyas whose thaniyan is in our house's list, not the Pothu Thaniyans: their number there. */
const HOUSE: Record<string, string> = { 'ac-kandadai-aandan': '2', 'ac-kandadai-thozhappar': '3', 'ac-annavilappan': '10' };

/** gach() in docs/prototypes/review.html. /aacharyas/:ga?tab=0..2; ?temple=1 shows his temple's history in place of his story. */
@Component({
  selector: 'nm-gach-page',
  imports: [NgTemplateOutlet, RouterLink, PnavComponent, SegTabsComponent, VerseComponent, TranslocoPipe],
  providers: [provideTranslocoScope('gach')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #about><div class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 64" [style.height.px]="site.desktop() ? 150 : 80"><img [src]="IMG + 'lin/' + a().key + '.jpg'" [alt]="a().name"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>{{ 'gach.lived' | transloco }}</dt><dd>{{ a().lived }}</dd></div>@if (a().place) {<div><dt>{{ 'gach.bornIn' | transloco }}</dt><dd>{{ a().place }}</dd></div>}@if (a().star) {<div><dt>{{ 'gach.star' | transloco }}</dt><dd>{{ a().star }}</dd></div>}</dl></div></ng-template>
    <ng-template #bridge>@if (mud()) {<div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ 'gach.houseBegins' | transloco }}</span></div><p style="font-size:16px">{{ 'gach.firstAcharya' | transloco }}</p><a class="btn kum" style="margin-top:6px" routerLink="/acharyas-of-our-house">{{ 'gach.houseAcharyas' | transloco }}</a></div>}</ng-template>
    <ng-template #story><nm-verse [prose]="true" vs="17px" [lines]="lines()" [remember]="ref()" [label]="title() | transloco"><h2 [class.vh]="!site.desktop() && title() === 'gach.story'">{{ title() | transloco }}</h2></nm-verse></ng-template>
    <ng-template #place>@if (templeKey()) {<a class="btn sec" routerLink="." [queryParams]="{ tab: 1, temple: temple() ? null : 1 }" replaceUrl>{{ (temple() ? 'gach.backToStory' : 'gach.' + templeKey()) | transloco }}</a>}</ng-template>
    <ng-template #pr><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:18px">{{ 'gach.hisPrayers' | transloco }}</h2><div class="row">@if (pi() >= 0) {<a class="btn pri" [routerLink]="['/prayers/p', pi()]">{{ 'gach.thaniyan' | transloco }}</a>} @else if (hi() >= 0) {<a class="btn pri" [routerLink]="['/prayers/h', hi()]">{{ 'gach.thaniyan' | transloco }}</a>}@if (vi() >= 0) {<a class="btn sec" [routerLink]="['/prayers/v', vi()]">{{ 'gach.vaazhi' | transloco }}</a>}</div>@if (pi() < 0 && vi() < 0 && hi() < 0) {<p class="sub">{{ 'gach.noPrayers' | transloco }}</p>}</div></ng-template>
    <div><div class="eyebrow"><span>{{ 'gach.parampara' | transloco }}</span><span>{{ 'gach.count' | transloco: { i: i() + 1, n: c.ga().length } }}</span></div><h1 class="h1" tabindex="-1">{{ a().name }}</h1></div>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1.1fr 1.3fr"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="about" /><ng-container *ngTemplateOutlet="bridge" /><ng-container *ngTemplateOutlet="pr" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="story" /><ng-container *ngTemplateOutlet="place" /></div></div>
    } @else {
      <nm-tabs [names]="[('gach.about' | transloco), ('gach.story' | transloco), ('gach.prayers' | transloco)]" [sel]="tab()" />
      @switch (tab()) {
        @case (1) { <ng-container *ngTemplateOutlet="story" /><ng-container *ngTemplateOutlet="place" /> }
        @case (2) { <ng-container *ngTemplateOutlet="pr" /> }
        @default { <ng-container *ngTemplateOutlet="about" /><ng-container *ngTemplateOutlet="bridge" /> }
      }
    }
    <nm-pnav base="/aacharyas/" [i]="i()" [n]="c.ga().length" [q]="{ tab: tab() || null }" />`,
})
export class GachPage {
  site = inject(SiteService);
  ga = input(0, { transform: num });
  tab = input(0, { transform: num });
  temple = input<string>();
  c = inject(ContentService);
  IMG = IMG;
  i = computed(() => Math.max(0, Math.min(this.ga(), this.c.ga().length - 1)));
  a = computed(() => this.c.ga()[this.i()]);
  templeKey = computed(() => TEMPLES[this.a().key]);
  private shown = computed(() => (this.temple() && this.templeKey()) || this.a().key);
  title = computed(() => (this.shown() === this.a().key ? 'gach.story' : 'gach.' + this.shown()));
  lines = computed(() => this.c.stories()[this.shown()] ?? [this.a().about]);
  mud = computed(() => this.i() === MUD_GA);
  /** So the story opens where it was left (only the full story, once it has loaded). */
  ref = computed((): StoryRef | null => this.c.stories()[this.shown()]
    ? { key: this.shown(), name: this.a().name, link: '/aacharyas/' + this.i(), q: this.temple() ? { tab: 1, temple: 1 } : { tab: 1 }, img: IMG + 'lin/' + this.a().key + '.jpg' }
    : null);
  constructor() { this.c.loadStories(); }

  /** His prayers, matched by the last word of his English name, so it works in every language. */
  private k = computed(() => CONTENT_EN.GA[this.i()].name.replace(/\(.*\)/, '').trim().split(' ').pop()!.toLowerCase());
  pi = computed(() => CONTENT_EN.PT.findIndex(x => (x.name + ' ' + x.alias).toLowerCase().includes(this.k())));
  hi = computed(() => this.c.ha().findIndex(x => x.no === HOUSE[this.a().key]));
  vi = computed(() => CONTENT_EN.VT.findIndex(x => (x.name + ' ' + x.alias).toLowerCase().includes(this.k())));
}
