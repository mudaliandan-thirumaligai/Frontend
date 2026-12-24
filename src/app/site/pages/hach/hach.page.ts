import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { IMG, PORTRAITS, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** hach() in docs/prototypes/review.html. */
/** The first sentences of a paragraph, up to about 180 letters, so the card fits the screen. */
function lead(p?: string): string | undefined {
  if (!p || p.length <= 180) return p;
  const k = p.lastIndexOf('. ', 180);
  return k > 40 ? p.slice(0, k + 1) : p.slice(0, 180).replace(/\s+\S*$/, '') + '…';
}

@Component({
  selector: 'nm-hach-page',
  imports: [NgTemplateOutlet, RouterLink, PnavComponent, TranslocoPipe],
  providers: [provideTranslocoScope('hach')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #name>@if (x().name; as n) {{{ n }}} @else {<span class="ph">{{ 'hach.namePlaceholder' | transloco: { no: x().no } }}</span>}</ng-template>
    <ng-template #facts><div class="card" style="display:flex;gap:12px;align-items:center">@if (i() === 0) {<span class="thumb" style="width:84px;height:104px"><img [src]="IMG + 'lin/ac-mudaliandan.jpg'" [alt]="'hach.mudaliandanAlt' | transloco"></span>} @else if (pic(); as p) {<span class="thumb" style="width:84px;height:104px"><img [src]="IMG + p" [alt]="x().name"></span>} @else {<span class="ph" style="width:84px;height:104px;display:flex;align-items:center;justify-content:center;flex:none">{{ 'hach.photo' | transloco }}</span>}<dl class="kv w" style="flex:1;border:0;padding:0"><div><dt>{{ 'hach.star' | transloco }}</dt><dd>@if (x().star) {{{ x().star }}} @else {<span class="ph">{{ 'hach.toAdd' | transloco }}</span>}</dd></div><div><dt>{{ 'hach.thaniyan' | transloco }}</dt><dd>@if (x().text) {<a class="link" [routerLink]="['/prayers/h', i()]">{{ 'hach.recite' | transloco }}</a>} @else {{{ 'hach.notYet' | transloco }}}</dd></div></dl></div></ng-template>
    <ng-template #life><div class="card"><h2 style="font-size:18px">{{ 'hach.life' | transloco }}</h2><p class="sub">@if (i() === 0) {{{ c.ga()[4].about }} <a class="link" routerLink="/aacharyas/4" [queryParams]="{ tab: 1 }">{{ 'hach.readMore' | transloco }}</a>} @else if (lifeLead(); as l) {{{ l }} <a class="link" [routerLink]="['/acharyas-of-our-house', i(), 'life']">{{ 'hach.readMore' | transloco }}</a>} @else {<span class="ph">{{ 'hach.lifePlaceholder' | transloco }}</span>}</p></div></ng-template>
    <ng-template #ask>@if (!x().text) {<p class="sub">{{ 'hach.share' | transloco }}</p>}</ng-template>
    <div><div class="eyebrow"><span>{{ 'hach.acharyaOfHouse' | transloco: { no: x().no } }}</span><span>{{ 'hach.count' | transloco: { i: i() + 1, n: c.ha().length } }}</span></div><h1 class="h1" tabindex="-1"><ng-container [ngTemplateOutlet]="name" /></h1></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="facts" /><ng-container [ngTemplateOutlet]="ask" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="life" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="facts" /><ng-container [ngTemplateOutlet]="life" /><ng-container [ngTemplateOutlet]="ask" />
    }
    <nm-pnav base="/acharyas-of-our-house/" [i]="i()" [n]="c.ha().length" [labels]="[('hach.earlier' | transloco), ('hach.later' | transloco)]" />`,
})
export class HachPage {
  site = inject(SiteService);
  ha = input(0, { transform: num });
  c = inject(ContentService);
  IMG = IMG;
  i = computed(() => Math.max(0, Math.min(this.ha(), this.c.ha().length - 1)));
  x = computed(() => this.c.ha()[this.i()]);
  /** The first lines of his life, when the first site had it (story 'acharya-<no>'). */
  lifeLead = computed(() => lead(this.c.stories()['acharya-' + this.x().no]?.[0]));
  constructor() { this.c.loadStories(); }
  /** The portraits from the Thirumaligai's banner (B27). */
  pic = computed(() => (this.i() === 0 ? undefined : PORTRAITS.find(p => p.no === this.x().no)?.img));
}
