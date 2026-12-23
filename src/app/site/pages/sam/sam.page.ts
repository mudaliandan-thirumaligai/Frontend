import { Component, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { num } from '../../data/site';

/** sam() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-sam-page',
  imports: [SegTabsComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #what><div class="card"><h2 style="font-size:19px">What is Samashrayanam?</h2><p class="sub" style="margin-top:4px">Samashrayanam means "to approach the Acharya with all sincerity". The Acharya initiates a person, irrespective of caste, creed or sex, as his sishya. Pancha Samskaram, the five purifications, is performed, and the person becomes a Sri Vaishnava.</p><p class="serif" style="font-size:17px;margin-top:8px;color:var(--deep)">thApa: pundra: tathA nAma: mantrO yAgas cha panchama:</p></div></ng-template>
    <ng-template #five><div style="display:flex;flex-direction:column;gap:6px">@for (x of FIVE; track $index) {<div class="ev" style="cursor:default"><span class="date"><b>{{ $index + 1 }}</b></span><span class="t" style="font-weight:500">{{ x }}</span></div>}</div></ng-template>
    <ng-template #ask><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">Ask for Samashrayanam</h2><p class="sub">Tell us who you are. The Thirumaligai will call you about the date and place.</p><div class="field"><label for="sn">Your name</label><input id="sn" autocomplete="name"></div><div class="field"><label for="sp">Mobile number</label><input id="sp" type="tel" autocomplete="tel"></div><div class="field"><label for="sc">Your town</label><input id="sc"></div><button class="btn kum" (click)="site.say('Request sent. The Thirumaligai will call you.')">Send request</button><p class="sub" style="font-size:14px">Or email sridasarathy&#64;gmail.com. Please come on an empty stomach on the day.</p></div></ng-template>
    <h1 class="h1" tabindex="-1">Samashrayanam</h1>
    @if (site.desktop()) {
      <div class="cols3"><div style="display:flex;flex-direction:column;gap:10px"><ng-container *ngTemplateOutlet="what" /></div><div style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:20px">The five samskarams</h2><ng-container *ngTemplateOutlet="five" /></div><ng-container *ngTemplateOutlet="ask" /></div>
    } @else {
      <nm-tabs [names]="['What it is', 'Five samskarams', 'Ask for it']" [sel]="tab()" />
      @switch (tab()) {
        @case (1) { <ng-container *ngTemplateOutlet="five" /> }
        @case (2) { <ng-container *ngTemplateOutlet="ask" /> }
        @default { <ng-container *ngTemplateOutlet="what" /> }
      }
    }`,
})
export class SamPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  FIVE = ['Thapam: the Sankha and Chakra on the arms', 'Pundram: the Thiruman on twelve places', 'Namam: a dasya name is given', 'Mantram: the three rahasya mantrams', 'Ijyai: how to worship at home'];
}
