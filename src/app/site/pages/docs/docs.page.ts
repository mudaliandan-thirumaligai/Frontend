import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { num } from '../../data/site';
import { EventsStore } from '../../data/events.store';
import { DocumentsStore, downloadUrl } from '../../data/media.store';

/** One document row: title and line, either of which may be a placeholder; ex adds the "example" tag; url is the real file (else b is said). */
interface Row { t: string; tph?: boolean; x: string; xph?: boolean; ex?: boolean; b: string; url?: string }

/** docs() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-docs-page',
  imports: [SegTabsComponent, IconComponent, NgTemplateOutlet, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #rows let-g>
      <p class="sub">{{ g.sub }}</p>
      @if (g.status === 'loading') {<p class="sub">Loading…</p>}
      @if (g.status === 'error') {<p class="sub">These could not be loaded. Please try again later.</p>}
      @for (r of g.page; track $index) {
        <div class="ev"><span style="flex:1"><span class="t">@if (r.tph) {<span class="ph">‹{{ r.t }}›</span>} @else {{{ r.t }}}</span><span class="x">@if (r.xph) {<span class="ph">‹{{ r.x }}›</span>} @else {{{ r.x }}}@if (r.ex) {<span class="ex">example</span>}</span></span><button class="copy" (click)="r.url ? go(r.url) : site.say(r.b)">Open</button><button class="copy" (click)="r.url ? go(dl(r.url)) : site.say('It downloads to your phone')"><nm-icon name="down" label="Download" /></button></div>
      }
      @if (g.param) {<nm-pager [total]="g.rows.length" [per]="PER" [page]="g.p" [param]="g.param" />}
    </ng-template>
    <h1 class="h1" tabindex="-1">Documents</h1>
    @if (site.desktop()) {
      <div class="cols3">
        @for (g of G(); track $index) {
          <div style="display:flex;flex-direction:column;gap:8px;min-height:0"><h2 style="font-size:20px">{{ g.h }}</h2><ng-container *ngTemplateOutlet="rows; context: { $implicit: g }" /></div>
        }
      </div>
    } @else {
      <nm-tabs [names]="['Invitations', 'Books', 'Old papers']" [sel]="tab()" />
      <ng-container *ngTemplateOutlet="rows; context: { $implicit: G()[tab() === 1 || tab() === 2 ? tab() : 0] }" />
    }`,
})
export class DocsPage {
  site = inject(SiteService);
  events = inject(EventsStore);
  docs = inject(DocumentsStore);
  tab = input(0, { transform: num });
  /** Pages of the Invitations and Books lists (two pagers can share the desktop screen). */
  ip = input(0, { transform: num });
  bp = input(0, { transform: num });
  PER = 4;
  dl = downloadUrl;
  /** Invitations are the events' invitations (upcoming first, then the latest past ones); books are GET /documents. Old papers have no backend list yet. */
  G = computed(() => {
    const inv: Row[] = [...this.events.upcoming(), ...this.events.past()].filter(e => e.invite).map(e => ({ t: e.name, x: `${e.dy} ${e.dd} ${e.mon} ${e.startYmd!.slice(0, 4)} · invitation`, url: e.invite, b: '' }));
    const books: Row[] = this.docs.all().map(d => ({ t: d.title.trim(), x: d.language ? d.language[0].toUpperCase() + d.language.slice(1) : 'Book', url: d.url, b: '' }));
    const old: Row[] = ['Old photos of the Acharyas', 'Yatiraja Paduka', 'Sadabhisheka Vaibhava Patrikai', 'Mudaliandan Vaibhavam'].map(t => ({ t, x: 'what it is, year', xph: true, b: 'This opens here, not in Drive' }));
    const group = (h: string, sub: string, rows: Row[], status?: string, param?: string, p = 0) => ({ h, sub, rows, status, param, p, page: param ? pageOf(rows, this.PER, p) : rows });
    return [
      group('Invitations', 'An invitation is added with each utsavam.', inv, this.events.status(), 'ip', this.ip()),
      group('Books', 'Books to read at any time. In Google Drive today.', books, this.docs.status(), 'bp', this.bp()),
      group('Old papers', 'Old papers from the About Thirumaligai page. In Google Drive today.', old),
    ];
  });
  go(url: string) { window.open(url, '_blank', 'noopener'); }
}
