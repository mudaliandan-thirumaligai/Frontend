import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { GA, HA } from '../../data/content';
import { IMG, hname, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';

/** hach() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-hach-page',
  imports: [NgTemplateOutlet, RouterLink, PnavComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #name>@if (hname(x()); as n) {{{ n }}} @else {<span class="ph">‹name of Acharya {{ x()[0] }}›</span>}</ng-template>
    <ng-template #facts><div class="card" style="display:flex;gap:12px;align-items:center">@if (i() === 0) {<span class="thumb" style="width:84px;height:104px"><img [src]="IMG + 'lin/ac-mudaliandan.jpg'" alt="Sri Mudaliandan"></span>} @else {<span class="ph" style="width:84px;height:104px;display:flex;align-items:center;justify-content:center;flex:none">photo</span>}<dl class="kv w" style="flex:1;border:0;padding:0"><div><dt>Thirunakshatram</dt><dd>@if (x()[2]) {{{ x()[2] }}} @else {<span class="ph">‹to add›</span>}</dd></div><div><dt>Thaniyan</dt><dd>@if (x()[3]) {<a class="link" [routerLink]="['/prayers/h', i()]">Recite his thaniyan</a>} @else {Not with us yet}</dd></div></dl></div></ng-template>
    <ng-template #life><div class="card"><h2 style="font-size:18px">His life</h2><p class="sub">@if (i() === 0) {{{ GA[4][5] }} <a class="link" routerLink="/aacharyas/4">Read more</a>} @else {<span class="ph">‹a few lines from the family records›</span>}</p></div></ng-template>
    <ng-template #ask>@if (!x()[3]) {<p class="sub" style="font-size:14px">If you have his thaniyan, please share it with the Thirumaligai.</p>}</ng-template>
    <div><div class="eyebrow"><span>Acharya {{ x()[0] }} of our house</span><span>{{ i() + 1 }} of {{ HA.length }}</span></div><h1 class="h1" tabindex="-1"><ng-container [ngTemplateOutlet]="name" /></h1></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="facts" /><ng-container [ngTemplateOutlet]="ask" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="life" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="facts" /><ng-container [ngTemplateOutlet]="life" /><ng-container [ngTemplateOutlet]="ask" />
    }
    <nm-pnav base="/acharyas-of-our-house/" [i]="i()" [n]="HA.length" [labels]="['Earlier', 'Later']" />`,
})
export class HachPage {
  site = inject(SiteService);
  ha = input(0, { transform: num });
  HA = HA;
  GA = GA;
  IMG = IMG;
  hname = hname;
  i = computed(() => Math.max(0, Math.min(this.ha(), HA.length - 1)));
  x = computed(() => HA[this.i()]);
}
