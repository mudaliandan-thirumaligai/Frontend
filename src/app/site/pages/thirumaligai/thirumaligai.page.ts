import { Component, inject } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';

/** thirumaligai() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-thirumaligai-page',
  imports: [NgTemplateOutlet, RouterLink, TranslocoPipe],
  providers: [provideTranslocoScope('thirumaligai')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #what><div class="card"><h2 style="font-size:19px">{{ 'thirumaligai.whatTitle' | transloco }}</h2><p class="sub" style="margin-top:4px">{{ 'thirumaligai.whatText' | transloco }}</p></div></ng-template>
    <ng-template #line><div class="dark"><div class="eyebrow"><span>{{ 'thirumaligai.begins' | transloco }}</span><span>{{ 'thirumaligai.acharyaOne' | transloco }}</span></div><h2>{{ 'thirumaligai.mudaliandan' | transloco }}</h2><p>{{ 'thirumaligai.paduka' | transloco }}</p><div class="row" style="margin-top:8px"><a class="btn wht" routerLink="/acharyas-of-our-house">{{ 'thirumaligai.ourHouse' | transloco }}</a><a class="btn out" routerLink="/aacharyas/4">{{ 'thirumaligai.aboutMudaliandan' | transloco }}</a></div></div></ng-template>
    <ng-template #doors><div class="doors" style="grid-template-columns:1fr 1fr"><a class="door" routerLink="/thirumaligais"><span class="t">{{ 'thirumaligai.seven' | transloco }}</span><span class="x">{{ 'thirumaligai.sevenText' | transloco }}</span></a><a class="door" routerLink="/documents" [queryParams]="{ tab: 1 }"><span class="t">{{ 'thirumaligai.books' | transloco }}</span><span class="x">{{ 'thirumaligai.booksText' | transloco }}</span></a></div></ng-template>
    <h1 class="h1" tabindex="-1">{{ 'thirumaligai.title' | transloco }}</h1>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="what" /><ng-container [ngTemplateOutlet]="doors" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="line" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="what" /><ng-container [ngTemplateOutlet]="line" /><ng-container [ngTemplateOutlet]="doors" />
    }`,
})
export class ThirumaligaiPage {
  site = inject(SiteService);
}
