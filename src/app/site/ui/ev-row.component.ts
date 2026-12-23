import { Component, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { LocalizedPipe, pick } from '../../shared/i18n/localized';
import { LanguageService } from '../../shared/services/language.service';
import { StoreEvent } from '../data/events.store';
import { LangTagComponent } from './lang-tag.component';
import { ContentService } from '../data/content.service';

/** The prototype's evRow: one event as a row that opens the event. Real events show the month under the day; long names and places are clipped. */
@Component({
  selector: 'nm-ev-row',
  imports: [RouterLink, LocalizedPipe, LangTagComponent, TranslocoPipe],
  viewProviders: [provideTranslocoScope('ui')],
  host: { style: 'display:contents' },
  template: `
    <a class="ev" [routerLink]="['/utsavams', e().id]">
      <span class="date"><b>{{ dd() }}</b><small>{{ e().mon || e().dy }}</small></span>
      <span><span class="tag" [class]="'t-' + e().type">{{ c.type()[e().type] }}</span> <nm-lang-tag [of]="e().name" /><span class="t" [attr.lang]="pick(e().name, lang()).lang" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ e().name | localized }}@if (e().ex) {<span class="ex">{{ 'ui.example' | transloco }}</span>}</span><span class="x" [attr.lang]="pick(e().place, lang()).lang" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ e().place | localized }}</span></span>
    </a>`,
})
export class EvRowComponent {
  e = input.required<StoreEvent>();
  lang = inject(LanguageService).lang;
  pick = pick;
  c = inject(ContentService);
  dd() { return String(this.e().dd).padStart(2, '0'); }
}
