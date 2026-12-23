import { Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';

/** thirumaligai() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-thirumaligai-page',
  imports: [NgTemplateOutlet, RouterLink],
  host: { style: 'display:contents' },
  template: `
    <ng-template #what><div class="card"><h2 style="font-size:19px">What is a Thirumaligai?</h2><p class="sub" style="margin-top:4px">Thirumaligai means home. It is the house where Swamy lives, the place where his ancestors lived. This is the house of Mudaliandan, and the line of Acharyas who followed him.</p></div></ng-template>
    <ng-template #line><div class="dark"><div class="eyebrow"><span>Our house begins with him</span><span>Acharya 1</span></div><h2>Sri Mudaliandan</h2><p>Known as Yathiraja Paduka. Every Acharya of our house, up to Swamy today, follows from him.</p><div class="row" style="margin-top:8px"><a class="btn wht" routerLink="/acharyas-of-our-house">Acharyas of our house</a><a class="btn out" routerLink="/aacharyas/4">About Mudaliandan</a></div></div></ng-template>
    <ng-template #doors><div class="doors" style="grid-template-columns:1fr 1fr"><a class="door" routerLink="/thirumaligais"><span class="t">Our seven Thirumaligais</span><span class="x">Where each one is, and its story</span></a><a class="door" routerLink="/documents" [queryParams]="{ tab: 2 }"><span class="t">From the old papers</span><span class="x">Old photos, Yatiraja Paduka and more</span></a></div></ng-template>
    <h1 class="h1" tabindex="-1">The Thirumaligai</h1>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="what" /><ng-container [ngTemplateOutlet]="doors" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="line" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="what" /><ng-container [ngTemplateOutlet]="line" /><ng-container [ngTemplateOutlet]="doors" />
    }`,
})
export class ThirumaligaiPage {
  site = inject(SiteService);
}
