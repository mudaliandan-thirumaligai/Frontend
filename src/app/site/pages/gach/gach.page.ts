import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { CONTENT_EN } from '../../data/content.en';
import { ContentService } from '../../data/content.service';
import { IMG, MUD_GA, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** gach() in docs/prototypes/review.html. /aacharyas/:ga?tab=0..2 */
@Component({
  selector: 'nm-gach-page',
  imports: [NgTemplateOutlet, RouterLink, PnavComponent, SegTabsComponent, TranslocoPipe],
  providers: [provideTranslocoScope('gach')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #about><div class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 64" [style.height.px]="site.desktop() ? 170 : 80"><img [src]="IMG + 'lin/' + a().key + '.jpg'" [alt]="a().name"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>{{ 'gach.lived' | transloco }}</dt><dd>{{ a().lived }}</dd></div>@if (a().place) {<div><dt>{{ 'gach.bornIn' | transloco }}</dt><dd>{{ a().place }}</dd></div>}@if (a().star) {<div><dt>{{ 'gach.star' | transloco }}</dt><dd>{{ a().star }}</dd></div>}</dl></div></ng-template>
    <ng-template #bridge>@if (mud()) {<div class="today hi"><div class="eyebrow"><span class="tag t-t">{{ 'gach.houseBegins' | transloco }}</span></div><p style="font-size:16px">{{ 'gach.firstAcharya' | transloco }}</p><a class="btn kum" style="margin-top:6px" routerLink="/acharyas-of-our-house">{{ 'gach.houseAcharyas' | transloco }}</a></div>}</ng-template>
    <ng-template #story><div class="card"><h2 style="font-size:18px">{{ 'gach.story' | transloco }}</h2><p class="sub">@if (a().about) {{{ a().about }}} @else {<span class="ph">{{ 'gach.aboutPlaceholder' | transloco }}</span>}</p><p class="sub" style="margin-top:6px">{{ 'gach.fullStory' | transloco }}</p></div></ng-template>
    <ng-template #pr><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:18px">{{ 'gach.hisPrayers' | transloco }}</h2>@if (pi() >= 0) {<a class="btn pri" [routerLink]="['/prayers/p', pi()]">{{ 'gach.thaniyan' | transloco }}</a>}@if (vi() >= 0) {<a class="btn sec" [routerLink]="['/prayers/v', vi()]">{{ 'gach.vaazhi' | transloco }}</a>}@if (pi() < 0 && vi() < 0) {<p class="sub">{{ 'gach.noPrayers' | transloco }}</p>}</div></ng-template>
    <div><div class="eyebrow"><span>{{ 'gach.parampara' | transloco }}</span><span>{{ 'gach.count' | transloco: { i: i() + 1, n: c.ga().length } }}</span></div><h1 class="h1" tabindex="-1">{{ a().name }}</h1></div>
    @if (site.desktop()) {
      <div class="cols3"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="about" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="bridge" /><ng-container *ngTemplateOutlet="story" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="pr" /></div></div>
    } @else {
      <nm-tabs [names]="[('gach.about' | transloco), ('gach.story' | transloco), ('gach.prayers' | transloco)]" [sel]="tab()" />
      @switch (tab()) {
        @case (1) { <ng-container *ngTemplateOutlet="story" /> }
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
  c = inject(ContentService);
  IMG = IMG;
  i = computed(() => Math.max(0, Math.min(this.ga(), this.c.ga().length - 1)));
  a = computed(() => this.c.ga()[this.i()]);
  mud = computed(() => this.i() === MUD_GA);
  /** His prayers, matched by the last word of his English name (as gkey in site.ts), so it works in every language. */
  private k = computed(() => CONTENT_EN.GA[this.i()].name.replace(/\(.*\)/, '').trim().split(' ').pop()!.toLowerCase());
  pi = computed(() => CONTENT_EN.PT.findIndex(x => (x.name + ' ' + x.alias).toLowerCase().includes(this.k())));
  vi = computed(() => CONTENT_EN.VT.findIndex(x => (x.name + ' ' + x.alias).toLowerCase().includes(this.k())));
}
