import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { GA, PT, VT } from '../../data/content';
import { IMG, gkey, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';

/** gach() in docs/prototypes/review.html. /aacharyas/:ga?tab=0..2 */
@Component({
  selector: 'nm-gach-page',
  imports: [NgTemplateOutlet, RouterLink, PnavComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #about><div class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 84" [style.height.px]="site.desktop() ? 170 : 104"><img [src]="IMG + 'lin/' + a()[6] + '.jpg'" [alt]="a()[0]"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>Lived</dt><dd>{{ a()[1] }}</dd></div>@if (a()[2]) {<div><dt>Born in</dt><dd>{{ a()[2] }}</dd></div>}@if (a()[3]) {<div><dt>Star</dt><dd>{{ a()[3] }}</dd></div>}</dl></div></ng-template>
    <ng-template #bridge>@if (mud()) {<div class="today hi"><div class="eyebrow"><span class="tag t-t">Our house begins with him</span></div><p style="font-size:16px">Acharya 1 of our house. Swamy is from his line.</p><a class="btn kum" style="margin-top:6px" routerLink="/acharyas-of-our-house">Acharyas of our house</a></div>}</ng-template>
    <ng-template #story><div class="card"><h2 style="font-size:18px">His story</h2><p class="sub">@if (a()[5]) {{{ a()[5] }}} @else {<span class="ph">‹a few lines about him›</span>}</p><p class="sub" style="font-size:14px;margin-top:6px">The full story and his writings from today's site go here.</p></div></ng-template>
    <ng-template #pr><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:18px">His prayers</h2>@if (pi() >= 0) {<a class="btn pri" [routerLink]="['/prayers/p', pi()]">His thaniyan</a>}@if (vi() >= 0) {<a class="btn sec" [routerLink]="['/prayers/v', vi()]">His Vaazhi Thirunaamam</a>}@if (pi() < 0 && vi() < 0) {<p class="sub">Not in the prayer pages yet.</p>}</div></ng-template>
    <div><div class="eyebrow"><span>The great guru parampara</span><span>{{ i() + 1 }} of {{ GA.length }}</span></div><h1 class="h1" tabindex="-1">{{ a()[0] }}</h1></div>
    @if (site.desktop()) {
      <div class="cols3"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="about" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="bridge" /><ng-container *ngTemplateOutlet="story" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="pr" /></div></div>
    } @else {
      <nm-tabs [names]="['About', 'His story', 'Prayers']" [sel]="tab()" />
      @switch (tab()) {
        @case (1) { <ng-container *ngTemplateOutlet="story" /> }
        @case (2) { <ng-container *ngTemplateOutlet="pr" /> }
        @default { <ng-container *ngTemplateOutlet="about" /><ng-container *ngTemplateOutlet="bridge" /> }
      }
    }
    <nm-pnav base="/aacharyas/" [i]="i()" [n]="GA.length" [q]="{ tab: tab() || null }" />`,
})
export class GachPage {
  site = inject(SiteService);
  ga = input(0, { transform: num });
  tab = input(0, { transform: num });
  GA = GA;
  IMG = IMG;
  i = computed(() => Math.max(0, Math.min(this.ga(), GA.length - 1)));
  a = computed(() => GA[this.i()]);
  mud = computed(() => /Mudaliandan/.test(this.a()[0]));
  private k = computed(() => gkey(this.a()));
  pi = computed(() => PT.findIndex(x => (x[0] + ' ' + x[1]).toLowerCase().includes(this.k())));
  vi = computed(() => VT.findIndex(x => (x[0] + ' ' + x[1]).toLowerCase().includes(this.k())));
}
