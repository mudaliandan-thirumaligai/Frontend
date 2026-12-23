import { Component, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { EV, TYPE } from '../../data/content';
import { IMG, num } from '../../data/site';
import { EvRowComponent } from '../../ui/ev-row.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';

/** utsavams() in docs/prototypes/review.html (page key 'cal'; 'past' is tab 2). */
@Component({
  selector: 'nm-cal-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #list>
      <div class="eyebrow"><span>Next 30 days</span><span>{{ EV.length }} events</span></div>
      @for (e of EV; track e.id) {<nm-ev-row [e]="e" />}
    </ng-template>
    <ng-template #grid>
      <div class="card" style="padding:10px"><div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:13px;color:var(--soft)">@for (x of wk; track x) {<span>{{ x }}</span>}</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:4px">@for (c of days; track $index) {@if (!c.x) {<span></span>} @else if (c.e) {<a [routerLink]="['/utsavams', c.e.id]" [attr.aria-label]="c.x + ' January, ' + c.e.name" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;background:var(--s1);font-weight:600" [style.height.px]="site.desktop() ? 54 : 42">{{ c.x }}<span class="tag" [class]="'t-' + c.e.type" style="font-size:0;gap:0"></span></a>} @else {<button tabindex="-1" aria-hidden="true" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;" [style.height.px]="site.desktop() ? 54 : 42">{{ c.x }}</button>}}</div></div>
      <div class="row" style="gap:4px 14px">@for (k of types; track k) {<span class="tag" [class]="'t-' + k">{{ TYPE[k] }}</span>}</div>
    </ng-template>
    <ng-template #past>
      <p class="sub">Each month's utsavams with their photos. Tap a month.</p><div class="g2">@for (p of pastMonths; track $index) {<a class="card" style="padding:0;overflow:hidden;text-align:left" [routerLink]="'/utsavams/month/' + $index"><span class="thumb" style="display:block" [style.height.px]="site.desktop() ? 150 : 96"><img [src]="IMG + p[1]" alt=""></span><span style="display:block;padding:6px 10px"><b style="font-weight:600;font-size:15px">{{ p[0] }}</b><span class="x" style="display:block;font-size:13px;color:var(--soft)"><span class="ph">‹n›</span> utsavams · <span class="ph">‹n›</span> photos</span></span></a>}</div>
    </ng-template>

    <h1 class="h1" tabindex="-1">Utsavams</h1>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 1fr"><div style="display:flex;flex-direction:column;gap:8px;min-height:0"><h2 style="font-size:20px">Coming up</h2><ng-container [ngTemplateOutlet]="list" /></div><div style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:20px">January 2027</h2><ng-container [ngTemplateOutlet]="grid" /><a class="new" routerLink="/utsavams" [queryParams]="{ tab: 2 }"><span>Past utsavams, with photos</span><b>Month by month →</b></a></div></div>
    } @else {
      <nm-tabs [names]="['Coming up', 'January', 'Past']" [sel]="tab()" />
      <ng-container [ngTemplateOutlet]="tab() === 1 ? grid : tab() === 2 ? past : list" />
    }`,
})
export class UtsavamsPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  EV = EV;
  TYPE = TYPE;
  IMG = IMG;
  types = Object.keys(TYPE) as (keyof typeof TYPE)[];
  wk = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  days = [...Array(5).fill(0), ...Array.from({ length: 31 }, (_, i) => i + 1)].map(x => ({ x, e: EV.find(v => v.dd === x) }));
  pastMonths = [['December 2026', 'perumal_08.jpg'], ['November 2026', 'perumal_10.jpg'], ['October 2026', 'perumal_12.jpg'], ['September 2026', 'perumal_15.jpg']];
}
