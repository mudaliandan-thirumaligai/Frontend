import { Component, inject } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';

/** wedding() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-wedding-page',
  imports: [NgTemplateOutlet, IconComponent, TranslocoPipe],
  providers: [provideTranslocoScope('wedding')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #pics><div class="pics">@for (p of six; track $index) {<span class="ph" style="display:flex;align-items:center;justify-content:center">{{ 'wedding.photo' | transloco }}</span>}</div></ng-template>
    <ng-template #words><div class="card"><h2 style="font-size:18px">{{ 'wedding.words' | transloco }}</h2><p class="sub"><span class="ph">{{ 'wedding.phWords' | transloco }}</span></p></div></ng-template>
    <ng-template #acts><div class="g2"><button class="btn pri" (click)="say('wedding.photosToast')">{{ 'wedding.seeAll' | transloco }}</button><button class="btn sec" (click)="say('wedding.downloadToast')"><nm-icon name="down" />{{ 'wedding.download' | transloco }}</button></div></ng-template>
    <div><div class="eyebrow"><span>{{ 'wedding.swamy' | transloco }}</span></div><h1 class="h1" tabindex="-1">{{ 'wedding.title' | transloco }}</h1><p class="sub"><span class="ph">{{ 'wedding.phDate' | transloco }}</span> · <span class="ph">{{ 'wedding.phPlace' | transloco }}</span></p></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="pics" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="words" /><ng-container [ngTemplateOutlet]="acts" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="pics" /><ng-container [ngTemplateOutlet]="words" /><ng-container [ngTemplateOutlet]="acts" />
    }`,
})
export class WeddingPage {
  site = inject(SiteService);
  private tr = inject(TranslocoService);
  say(key: string) { this.site.say(this.tr.translate(key)); }
  six = Array(6);
}
