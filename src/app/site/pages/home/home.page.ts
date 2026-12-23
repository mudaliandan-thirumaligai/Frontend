import { Component, computed, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, EV, TH } from '../../data/content';
import { IMG, MUD_PT, MUD_VT } from '../../data/site';
import { EvRowComponent } from '../../ui/ev-row.component';

/** home() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-home-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #swamy><a class="who" routerLink="/swamy" [queryParams]="{ tab: 1 }"><img [src]="IMG + 'aachariyan.jpg'" alt=""><span><span class="n"><span class="ph">‹Swamy's name›</span></span><span class="s" style="display:block">Our Acharya · <span class="ph">‹his place in the line›</span></span></span></a></ng-template>
    <ng-template #ribbon><a class="ribbon" routerLink="/1000-years"><b>1000th year</b><span>of Mudaliandan · Chithirai Punarpusam 2027</span><span class="go">See →</span></a></ng-template>
    <ng-template #today>
      @switch (day()) {
        @case ('star') {
          <div class="today hi"><div class="eyebrow"><span class="tag t-t">Thirunakshatram today</span><span>Sat 2 Jan · {{ star.s }}</span></div><h2>{{ star.n }}</h2><p class="sub" style="margin-bottom:8px">An Acharya of our house. Recite his thaniyan today.</p><div class="row"><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: starStep || null }">Recite his thaniyan</a><a class="btn sec" routerLink="/swamy" [queryParams]="{ tab: 2 }">Who was he?</a></div></div>
        }
        @case ('big') {
          <div class="dark"><div class="eyebrow"><span>Chithirai Punarpusam 2027</span><span>1000th year</span></div><h2>Mudaliandan's 1000th Thirunakshatram</h2><p><span class="ph">‹date›</span> · Singaperumal Koil · <span class="ph">‹time›</span></p><div class="row" style="margin-top:8px"><a class="btn wht" routerLink="/1000-years">The 1000 years</a><button class="btn out" (click)="site.say('The agenda and invitation appear here once they are ready')">Agenda, invitation</button></div></div>
          <div class="today"><div class="eyebrow"><span class="tag t-t">Learn before you go</span></div><h2>His thaniyan and Vaazhi Thirunaamam</h2><div class="row"><a class="btn pri" [routerLink]="'/prayers/p/' + MUD_PT">Thaniyan</a><a class="btn sec" [routerLink]="'/prayers/v/' + MUD_VT">Vaazhi Thirunaamam</a></div></div>
        }
        @default {
          <div class="today"><div class="eyebrow"><span>Wed 23 Dec · Margazhi</span><span>About 3 min</span></div><h2>Today's prayers</h2><div class="row"><a class="btn pri" routerLink="/prayers/today">Recite now</a><a class="btn sec" routerLink="/prayers/today" [queryParams]="{ play: 1 }">Listen</a></div></div>
        }
      }
    </ng-template>
    <ng-template #doors>
      <a class="door" routerLink="/utsavams"><span class="t">Next utsavam</span><span class="x">{{ day() === 'big' ? 'All utsavams this year' : day() === 'star' ? 'Vaikunta Ekadasi · Sat 9 Jan' : 'Sat 2 Jan · in 10 days' }}</span></a>
      <a class="door" routerLink="/swamy"><span class="t">Where is Swamy</span><span class="x">@if (day() === 'big') {At the utsavam today} @else {Singaperumal Koil · till 15 Jan <span class="ex">example</span>}</span></a>
      <a class="door" routerLink="/prayers/today"><span class="t">Prayers</span><span class="x">Thaniyans, Vaazhi Thirunaamam</span></a>
      <a class="door" routerLink="/samashrayanam"><span class="t">Samashrayanam</span><span class="x">What it is, and how to ask</span></a>
      @if (day() !== 'big') {
        <a class="door" routerLink="/photos"><span class="t">Photos and videos</span><span class="x">December 2026 · <span class="ph">‹n›</span> photos</span></a>
        <a class="door" routerLink="/stay-in-touch"><span class="t">Stay in touch</span><span class="x">Join the group, write to Swamy</span></a>
      }
    </ng-template>
    <ng-template #isNew><a class="new" routerLink="/swamy" [queryParams]="{ tab: 1 }"><span>New here?</span><b>Start with Swamy →</b></a></ng-template>

    @if (site.desktop()) {
      <div class="hgrid"><div style="display:flex;flex-direction:column;gap:14px"><ng-container [ngTemplateOutlet]="swamy" /><ng-container [ngTemplateOutlet]="ribbon" /><ng-container [ngTemplateOutlet]="today" /><ng-container [ngTemplateOutlet]="isNew" /></div><div style="display:flex;flex-direction:column;gap:12px"><h1 class="h1" tabindex="-1">What would you like to do?</h1><div class="doors"><ng-container [ngTemplateOutlet]="doors" /><a class="door" routerLink="/give"><span class="t">Give</span><span class="x">Sambhavanai</span></a><a class="door" routerLink="/thirumaligais"><span class="t">Our Thirumaligais</span><span class="x">Seven, with their stories</span></a><a class="door" routerLink="/1000-years"><span class="t">The 1000 years</span><span class="x">Mudaliandan's year, month by month</span></a></div><h2 style="font-size:20px;margin-top:4px">Coming up</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">@for (e of coming; track e.id) {<nm-ev-row [e]="e" />}</div></div></div>
    } @else {
      <h1 class="vh" tabindex="-1">Home</h1>
      <ng-container [ngTemplateOutlet]="swamy" />
      @if (day() !== 'big') {<ng-container [ngTemplateOutlet]="ribbon" />}
      <ng-container [ngTemplateOutlet]="today" />
      <div class="doors"><ng-container [ngTemplateOutlet]="doors" /></div>
      @if (day() === 'norm') {
        <div class="row" style="font-size:15px;gap:4px 16px"><a class="link" routerLink="/give">Give</a><a class="link" routerLink="/thirumaligais">Our Thirumaligais</a><a class="link" routerLink="/documents">Documents</a></div>
        <ng-container [ngTemplateOutlet]="isNew" />
      }
    }`,
})
export class HomePage {
  site = inject(SiteService);
  day = computed(() => this.site.day());
  IMG = IMG;
  MUD_PT = MUD_PT;
  MUD_VT = MUD_VT;
  star = TH['24'];
  starStep = DAILY.indexOf('24');
  coming = EV.slice(0, 3);
}
