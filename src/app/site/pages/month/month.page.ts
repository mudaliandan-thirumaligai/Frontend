import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { EventType, TYPE } from '../../data/content';
import { ALB, IMG, albPics, num } from '../../data/site';

/** month() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-month-page',
  imports: [RouterLink, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #evs>
      @for (t of types; track t) {
        <a class="ev" [routerLink]="'/photos/' + a()"><span class="date"><b><span class="ph">‹d›</span></b></span><span><span class="tag" [class]="'t-' + t">{{ TYPE[t] }}</span><span class="t"><span class="ph">‹utsavam name›</span></span><span class="x"><span class="ph">‹place›</span> · photos</span></span></a>
      }
    </ng-template>
    <ng-template #strip>
      <div class="pics" [style.grid-template-columns]="'repeat(' + (d() ? 6 : 4) + ',1fr)'">@for (f of pics(); track $index) {<a [routerLink]="'/photos/' + a() + '/' + $index" [attr.aria-label]="'Photo ' + ($index + 1)"><img [src]="IMG + f" alt=""></a>}</div>
    </ng-template>

    <div><div class="eyebrow"><span>Round-up</span></div><h1 class="h1" tabindex="-1">{{ m() }}</h1></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">@for (x of stats; track x) {<div class="stat"><b><span class="ph">‹n›</span></b><span>{{ x }}</span></div>}</div>
    @if (d()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:8px;min-height:0"><ng-container [ngTemplateOutlet]="evs" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="strip" /><a class="btn sec" [routerLink]="'/photos/' + a()">All photos of {{ m() }}</a></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="evs" /><ng-container [ngTemplateOutlet]="strip" />
    }`,
})
export class MonthPage {
  site = inject(SiteService);
  alb = input(0, { transform: num });
  d = this.site.desktop;
  a = computed(() => this.alb());
  m = computed(() => ALB[this.a()]);
  pics = computed(() => albPics(this.a()).slice(0, this.d() ? 6 : 4));
  IMG = IMG;
  TYPE = TYPE;
  types: EventType[] = ['t', 'u', 'm'];
  stats = ['utsavams', 'photos', 'videos'];
}
