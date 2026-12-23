import { Component, computed, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { num } from '../../data/site';
import { ScheduleStore } from '../../data/schedule.store';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { LocalizedPipe, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';

/** travels() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-travels-page',
  imports: [PagerComponent, LocalizedPipe, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('travels')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'travels.title' | transloco }}</h1><p class="sub">{{ 'travels.intro' | transloco }}</p>
    @if (sched.status() === 'loading') {<p class="sub">{{ 'travels.loading' | transloco }}</p>}
    @if (sched.status() === 'error') {<p class="sub">{{ 'travels.loadError' | transloco }}</p>}
    @if (sched.status() === 'ok') {
      <div class="list">
        @for (s of shown(); track s.id) {
          <div class="ev"><span class="date"><b style="font-size:17px">{{ s.mon }}</b><small>{{ s.year }}</small></span><span><span class="t"><span [attr.lang]="pick(s.place, lang()).lang">{{ s.place | localized }}</span> <nm-lang-tag [of]="s.place" /></span><span class="x">{{ s.when }}</span></span></div>
        } @empty {<p class="sub">{{ 'travels.none' | transloco }}</p>}
      </div>
      <nm-pager [total]="sched.past().length" [per]="5" [page]="page()" [prev]="'travels.newer' | transloco" [next]="'travels.older' | transloco" />
    }`,
})
export class TravelsPage {
  sched = inject(ScheduleStore);
  lang = inject(LanguageService).lang;
  pick = pick;
  page = input(0, { transform: num });
  shown = computed(() => pageOf(this.sched.past(), 5, this.page()));
}
