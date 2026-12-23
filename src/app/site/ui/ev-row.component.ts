import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteEvent, TYPE } from '../data/content';

/** The prototype's evRow: one event as a row that opens the event. Real events show the month under the day; long names and places are clipped. */
@Component({
  selector: 'nm-ev-row',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <a class="ev" [routerLink]="['/utsavams', e().id]">
      <span class="date"><b>{{ dd() }}</b><small>{{ e().mon || e().dy }}</small></span>
      <span><span class="tag" [class]="'t-' + e().type">{{ TYPE[e().type] }}</span><span class="t" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ e().name }}@if (e().ex) {<span class="ex">example</span>}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ e().place }}</span></span>
    </a>`,
})
export class EvRowComponent {
  e = input.required<SiteEvent>();
  TYPE = TYPE;
  dd() { return String(this.e().dd).padStart(2, '0'); }
}
