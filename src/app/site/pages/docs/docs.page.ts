import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { num } from '../../data/site';
import { EventsStore } from '../../data/events.store';
import { DocumentsStore, downloadUrl } from '../../data/media.store';
import { LocalizedText, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope, TranslocoService } from '@jsverse/transloco';

/** One document row: title and line, either of which may be a placeholder; ex adds the "example" tag; url is the real file (else b is said). */
interface Row { t: string; of?: LocalizedText; tph?: boolean; x: string; xph?: boolean; ex?: boolean; inv?: boolean; b: string; url?: string }

/** docs() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-docs-page',
  imports: [SegTabsComponent, IconComponent, NgTemplateOutlet, PagerComponent, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('docs')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #rows let-g>
      <p class="sub">{{ 'docs.' + g.key + 'Sub' | transloco }}</p>
      @if (g.status === 'loading') {<p class="sub">{{ 'docs.loading' | transloco }}</p>}
      @if (g.status === 'error') {<p class="sub">{{ 'docs.error' | transloco }}</p>}
      @for (r of g.page; track $index) {
        <div class="ev"><span style="flex:1"><span class="t">@if (r.tph) {<span class="ph">‹{{ r.t }}›</span>} @else {<span [attr.lang]="r.of ? pick(r.of, lang()).lang : null">{{ r.t }}</span> <nm-lang-tag [of]="r.of" />}</span><span class="x">@if (r.xph) {<span class="ph">‹{{ r.x }}›</span>} @else {{{ r.x || ('docs.book' | transloco) }}}@if (r.inv) { · {{ 'docs.invitation' | transloco }}}@if (r.ex) {<span class="ex">{{ 'docs.example' | transloco }}</span>}</span></span><button class="copy" (click)="r.url ? go(r.url) : site.say(r.b)">{{ 'docs.open' | transloco }}</button><button class="copy" (click)="r.url ? go(dl(r.url)) : say('docs.downloadNote')"><nm-icon name="down" [label]="'docs.download' | transloco" /></button></div>
      }
      @if (g.param) {<nm-pager [total]="g.rows.length" [per]="PER" [page]="g.p" [param]="g.param" />}
    </ng-template>
    <h1 class="h1" tabindex="-1">{{ 'docs.title' | transloco }}</h1>
    @if (site.desktop()) {
      <div class="cols">
        @for (g of G(); track $index) {
          <div style="display:flex;flex-direction:column;gap:8px;min-height:0"><h2 style="font-size:20px">{{ 'docs.' + g.key | transloco }}</h2><ng-container *ngTemplateOutlet="rows; context: { $implicit: g }" /></div>
        }
      </div>
    } @else {
      <nm-tabs [names]="[('docs.invitations' | transloco), ('docs.books' | transloco)]" [sel]="tab()" />
      <ng-container *ngTemplateOutlet="rows; context: { $implicit: G()[tab() === 1 ? 1 : 0] }" />
    }`,
})
export class DocsPage {
  site = inject(SiteService);
  private i18n = inject(TranslocoService);
  lang = inject(LanguageService).lang;
  pick = pick;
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
    const inv: Row[] = [...this.events.upcoming(), ...this.events.past()].filter(e => e.invite).map(e => ({ t: pick(e.name, this.lang()).text, of: e.name, x: `${e.dy} ${e.dd} ${e.mon} ${e.startYmd!.slice(0, 4)}`, inv: true, url: e.invite, b: '' }));
    const books: Row[] = this.docs.all().map(d => ({ t: pick(d.title, this.lang()).text.trim(), of: d.title, x: d.language ? d.language[0].toUpperCase() + d.language.slice(1) : '', url: d.url, b: '' }));
    const group = (key: string, rows: Row[], status?: string, param?: string, p = 0) => ({ key, rows, status, param, p, page: param ? pageOf(rows, this.PER, p) : rows });
    return [
      group('invitations', inv, this.events.status(), 'ip', this.ip()),
      group('books', books, this.docs.status(), 'bp', this.bp()),
      // Old papers are hidden until the backend has a list of them.
    ];
  });
  go(url: string) { window.open(url, '_blank', 'noopener'); }
  say(key: string) { this.site.say(this.i18n.translate(key)); }
}
