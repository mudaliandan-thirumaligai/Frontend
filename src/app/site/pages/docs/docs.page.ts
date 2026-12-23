import { Component, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { IconComponent } from '../../ui/icon.component';
import { EV } from '../../data/content';
import { num } from '../../data/site';

/** One document row: title and line, either of which may be a placeholder; ex adds the "example" tag. */
interface Row { t: string; tph?: boolean; x: string; xph?: boolean; ex?: boolean; b: string }

/** docs() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-docs-page',
  imports: [SegTabsComponent, IconComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #rows let-g>
      <p class="sub">{{ g.sub }}</p>
      @for (r of g.rows; track $index) {
        <div class="ev"><span style="flex:1"><span class="t">@if (r.tph) {<span class="ph">‹{{ r.t }}›</span>} @else {{{ r.t }}}</span><span class="x">@if (r.xph) {<span class="ph">‹{{ r.x }}›</span>} @else {{{ r.x }}}@if (r.ex) {<span class="ex">example</span>}</span></span><button class="copy" (click)="site.say(r.b)">Open</button><button class="copy" (click)="site.say('It downloads to your phone')"><nm-icon name="down" label="Download" /></button></div>
      }
    </ng-template>
    <h1 class="h1" tabindex="-1">Documents</h1>
    @if (site.desktop()) {
      <div class="cols3">
        @for (g of G; track $index) {
          <div style="display:flex;flex-direction:column;gap:8px;min-height:0"><h2 style="font-size:20px">{{ g.h }}</h2><ng-container *ngTemplateOutlet="rows; context: { $implicit: g }" /></div>
        }
      </div>
    } @else {
      <nm-tabs [names]="['Invitations', 'Books', 'Old papers']" [sel]="tab()" />
      <ng-container *ngTemplateOutlet="rows; context: { $implicit: G[tab() === 1 || tab() === 2 ? tab() : 0] }" />
    }`,
})
export class DocsPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  G: { h: string; sub: string; rows: Row[] }[] = [
    { h: 'Invitations', sub: 'An invitation is added with each utsavam.', rows: EV.filter(e => !e.ex).slice(0, 4).map(e => ({ t: e.name, x: `${e.dy} ${e.dd} Jan 2027 · invitation `, ex: true, b: 'The invitation opens here' })) },
    { h: 'Books', sub: 'Books to read at any time. In Google Drive today.', rows: [1, 2, 3].map(() => ({ t: 'book title', tph: true, x: 'a line about it', xph: true, b: 'The book opens here' })) },
    { h: 'Old papers', sub: 'Old papers from the About Thirumaligai page. In Google Drive today.', rows: ['Old photos of the Acharyas', 'Yatiraja Paduka', 'Sadabhisheka Vaibhava Patrikai', 'Mudaliandan Vaibhavam'].map(t => ({ t, x: 'what it is, year', xph: true, b: 'This opens here, not in Drive' })) },
  ];
}
