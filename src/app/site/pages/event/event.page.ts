import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, EV, TH, TYPE } from '../../data/content';
import { IconComponent } from '../../ui/icon.component';

/** event() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-event-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #info>
      <dl class="kv"><div><dt>When</dt><dd>{{ e().dy }} {{ e().dd }} January 2027{{ e().star ? ' · ' + e().star : '' }}</dd></div><div><dt>Where</dt><dd><a class="link" routerLink="/thirumaligais/0">{{ e().place }}</a></dd></div><div><dt>Timings</dt><dd><span class="ph">‹approx. times›</span></dd></div><div><dt>Agenda</dt><dd><span class="ph">‹item›</span><br><span class="ph">‹item›</span></dd></div></dl>
      <div class="g2"><button class="btn pri" (click)="site.say('The invitation opens here')">Invitation</button><button class="btn sec" (click)="site.say('Opens directions in Maps')"><nm-icon name="pin" />Directions</button></div>
    </ng-template>
    <ng-template #th>
      @if (e().th; as k) {
        <div class="today hi"><div class="eyebrow"><span class="tag t-t">Learn before you go</span></div><h2 style="font-size:18px">{{ TH[k].n }}'s thaniyan</h2><a class="btn kum" routerLink="/prayers/today" [queryParams]="{ step: DAILY.indexOf(k) || null }">Recite his thaniyan</a></div>
      }
    </ng-template>
    <ng-template #after>
      <div class="card"><div class="eyebrow"><span>After the utsavam</span></div><p class="sub">Photos and videos are added here. <a class="link" routerLink="/photos">Past photos</a></p></div>
    </ng-template>

    <div><span class="tag" [class]="'t-' + e().type">{{ TYPE[e().type] }}</span><h1 class="h1" tabindex="-1">{{ e().name }}</h1></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="info" /></div><div style="display:flex;flex-direction:column;gap:10px"><ng-container [ngTemplateOutlet]="th" /><ng-container [ngTemplateOutlet]="after" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="info" /><ng-container [ngTemplateOutlet]="th" /><ng-container [ngTemplateOutlet]="after" />
    }`,
})
export class EventPage {
  site = inject(SiteService);
  ev = input('');
  e = computed(() => EV.find(v => v.id === this.ev()) || EV[0]);
  TH = TH;
  TYPE = TYPE;
  DAILY = DAILY;
}
