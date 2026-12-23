import { Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';

/** wedding() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-wedding-page',
  imports: [NgTemplateOutlet, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #pics><div class="pics">@for (p of six; track $index) {<span class="ph" style="display:flex;align-items:center;justify-content:center">photo</span>}</div></ng-template>
    <ng-template #words><div class="card"><h2 style="font-size:18px">A few words</h2><p class="sub"><span class="ph">‹a few lines from the family›</span></p></div></ng-template>
    <ng-template #acts><div class="g2"><button class="btn pri" (click)="site.say('All the wedding photos open here')">See all photos</button><button class="btn sec" (click)="site.say('The photos download as one file')"><nm-icon name="down" />Download</button></div></ng-template>
    <div><div class="eyebrow"><span>Swamy</span></div><h1 class="h1" tabindex="-1">Swamy's wedding</h1><p class="sub"><span class="ph">‹date›</span> · <span class="ph">‹place›</span></p></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="pics" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="words" /><ng-container [ngTemplateOutlet]="acts" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="pics" /><ng-container [ngTemplateOutlet]="words" /><ng-container [ngTemplateOutlet]="acts" />
    }`,
})
export class WeddingPage {
  site = inject(SiteService);
  six = Array(6);
}
