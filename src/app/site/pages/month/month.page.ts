import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { ALB, IMG, albPics, num } from '../../data/site';
import { EventsStore, monthLabel, todayYmd } from '../../data/events.store';
import { EvRowComponent } from '../../ui/ev-row.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** month() in docs/prototypes/review.html: one month's round-up. Events are real; photos are still the example albums. */
@Component({
  selector: 'nm-month-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #evs>
      @if (store.status() === 'loading') {<p class="sub">Loading the utsavams…</p>}
      @else if (store.status() === 'error') {<p class="sub">The utsavams could not be loaded. Please try again later.</p>}
      @else if (!events().length) {<p class="sub">No utsavams this month.</p>}
      @for (e of evPage(); track e.id) {<nm-ev-row [e]="e" />}
      <nm-pager [total]="events().length" [per]="per()" [page]="page()" />
    </ng-template>
    <ng-template #strip>
      <div class="pics" [style.grid-template-columns]="'repeat(' + (d() ? 6 : 4) + ',1fr)'">@for (f of pics(); track $index) {<a [routerLink]="'/photos/' + a() + '/' + $index" [attr.aria-label]="'Photo ' + ($index + 1)"><img [src]="IMG + f" alt=""></a>}</div>
    </ng-template>

    <div><div class="eyebrow"><span>Round-up</span></div><h1 class="h1" tabindex="-1">{{ m() }}</h1></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      <div class="stat"><b>{{ store.status() === 'ok' ? events().length : '…' }}</b><span>utsavams</span></div>
      <div class="stat"><b><span class="ph">‹n›</span></b><span>photos</span></div>
      <div class="stat"><b><span class="ph">‹n›</span></b><span>videos</span></div>
    </div>
    @if (d()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:8px;min-height:0"><ng-container [ngTemplateOutlet]="evs" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="strip" /><a class="btn sec" [routerLink]="'/photos/' + a()">All photos of {{ m() }}</a></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="evs" /><ng-container [ngTemplateOutlet]="strip" />
    }`,
})
export class MonthPage {
  site = inject(SiteService);
  store = inject(EventsStore);
  /** The month, 'YYYY-MM' (old links with an album number fall back to this month). */
  alb = input<string>('');
  page = input(0, { transform: num });
  d = this.site.desktop;
  key = computed(() => (/^\d{4}-\d{2}$/.test(this.alb()) ? this.alb() : todayYmd().slice(0, 7)));
  m = computed(() => monthLabel(this.key()));
  events = computed(() => this.store.inMonth(this.key()));
  per = computed(() => (this.d() ? 3 : 2));
  evPage = computed(() => pageOf(this.events(), this.per(), this.page()));
  /** The example album for this month, when there is one; photos come from the backend in the photos step. */
  a = computed(() => Math.max(0, ALB.indexOf(this.m())));
  pics = computed(() => albPics(this.a()).slice(0, this.d() ? 6 : 4));
  IMG = IMG;
}
