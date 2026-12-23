import { Component, ElementRef, afterRenderEffect, computed, inject, input, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { YEAR } from '../../data/content';
import { IMG, num } from '../../data/site';

/** year() in docs/prototypes/review.html. Without ?month the whole-year timeline shows first; ?month=N opens that month. */
@Component({
  selector: 'nm-year-page',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    @if (i() < 0) {
      <h1 class="h1" tabindex="-1">1000 years of Mudaliandan</h1><p class="sub">A year of utsavams leading to his 1000th thirunakshatram. Tap a month.</p>
      <ol class="yl" aria-label="Months of the 1000th year">
        @for (m of YEAR.slice(0, -1); track $index) {
          <li><a [routerLink]="[]" [queryParams]="{ month: $index }" [attr.aria-current]="$index === NOW ? 'date' : null"><span class="dot"></span><span><b>{{ m }}</b><span class="yw">{{ $index < NOW ? 'See what happened' : $index === NOW ? 'This month' : 'Coming' }}</span></span></a></li>
        }
      </ol>
      <a class="today hi" style="display:block;text-decoration:none" [routerLink]="[]" [queryParams]="{ month: YEAR.length - 1 }"><span class="eyebrow"><span class="tag t-t">Where the year leads</span><span>Chithirai Punarpusam 2027</span></span><span style="display:block;font-family:'Noto Serif Tamil',serif;font-size:18px">Mudaliandan's 1000th Thirunakshatram</span></a>
    } @else {
    <h1 class="h1" tabindex="-1">1000 years of Mudaliandan</h1><p class="sub">{{ YEAR[i()] }} · <a class="link" routerLink="/1000-years">The whole year</a></p>
    <div class="tl" #tl role="group" aria-label="Months of the 1000th year">@for (m of YEAR; track $index) {<button [attr.aria-current]="$index === i()" [class]="$index === YEAR.length - 1 ? 'k' : ''" (click)="go($index)"><span class="dot"></span>{{ m }}</button>}</div>
    @if (last()) {
      <div class="dark" style="display:flex;gap:16px;align-items:center"><div><div class="eyebrow"><span>Chithirai Punarpusam 2027 · <span class="ph">‹date›</span></span></div><h2>Mudaliandan's 1000th Thirunakshatram</h2><p>The day the whole year leads to. Singaperumal Koil.</p><div class="row" style="margin-top:8px"><button class="btn wht" (click)="site.say('Agenda and invitation will appear here')">Agenda and invitation</button></div></div></div>
    } @else {
      <div class="card" [attr.style]="'display:flex;gap:14px;' + (d() ? '' : 'flex-direction:column')"><span class="thumb" [attr.style]="'display:block;' + (d() ? 'width:360px;height:240px' : 'height:150px') + ';flex:none'"><img [src]="IMG + pics[i()]" alt=""></span><span><span class="eyebrow">{{ YEAR[i()] }}</span><h2 style="font-size:20px"><span class="ph">‹utsavam name›</span></h2><p class="sub"><span class="ph">‹a few lines on what happened›</span></p><a class="btn sec" style="margin-top:8px" [routerLink]="'/photos/' + (i() % 6)">See photos</a></span></div>
      <button class="today hi" style="text-align:left" (click)="go(12)"><span class="eyebrow"><span class="tag t-t">Where the year leads</span><span>Chithirai Punarpusam 2027</span></span><span style="display:block;font-family:'Noto Serif Tamil',serif;font-size:18px">Mudaliandan's 1000th Thirunakshatram</span></button>
    }
    }`,
})
export class YearPage {
  site = inject(SiteService);
  private router = inject(Router);
  month = input(-1, { transform: (v: unknown) => (v == null || v === '' ? -1 : num(v)) });
  /** This month in the year: Margazhi (Dec 2026). */
  NOW = 8;
  d = this.site.desktop;
  /** -1: the whole-year timeline. */
  i = computed(() => (this.month() < 0 ? -1 : Math.min(this.month(), YEAR.length - 1)));
  last = computed(() => this.i() === YEAR.length - 1);
  tl = viewChild<ElementRef<HTMLElement>>('tl');
  YEAR = YEAR;
  IMG = IMG;
  pics = ['perumal_01.jpg', 'perumal_02.jpg', 'perumal_04.jpg', 'perumal_05.jpg', 'perumal_06.jpg', 'perumal_07.jpg', 'perumal_08.jpg', 'perumal_10.jpg', 'perumal_12.jpg', 'perumal_15.jpg', 'perumal_18.jpg', 'perumal_03.jpg'];

  constructor() {
    // Keep the current month centred in the timeline, as render() did.
    afterRenderEffect(() => {
      this.i();
      const p = this.tl()?.nativeElement;
      if (!p) return;
      const cur = p.querySelector<HTMLElement>('[aria-current=true]');
      if (cur) p.scrollLeft = cur.offsetLeft - p.clientWidth / 2 + 46;
    });
  }

  /** A month dot: same page, no new history entry; focus stays on that month's dot. */
  go(k: number) {
    this.router.navigate([], { queryParams: { month: k }, replaceUrl: true }).then(() => {
      (this.tl()?.nativeElement.children[k] as HTMLElement | undefined)?.focus();
    });
  }
}
