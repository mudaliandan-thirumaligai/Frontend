import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { IMG, PICS, num } from '../../data/site';
import { GalleryStore, thumb } from '../../data/media.store';
import { LocalizedPipe, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** photos() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-photos-page',
  imports: [RouterLink, SegTabsComponent, PagerComponent, LocalizedPipe, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('photos')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'photos.title' | transloco }}</h1>
    <!-- Old photos are hidden until the backend has them (sample pictures only). -->
      @if (store.status() === 'loading') {<p class="sub">{{ 'photos.loading' | transloco }}</p>}
      @if (store.status() === 'error') {<p class="sub">{{ 'photos.error' | transloco }}</p>}
      <div [class]="site.desktop() ? '' : 'g2'" [attr.style]="site.desktop() ? 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px' : ''">@for (k of list(); track k) {<a class="card" style="padding:0;overflow:hidden;text-align:left" [routerLink]="['/photos', k]"><span class="thumb" style="display:block" [style.height.px]="site.desktop() ? (site.taShort() ? 120 : 150) : 92"><img [src]="thumb(store.albums()[k].images[0])" alt=""></span><span style="display:block;padding:6px 10px"><b style="font-weight:600;font-size:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden" [attr.lang]="pick(store.albums()[k].name, lang()).lang">{{ store.albums()[k].name | localized }}</b><nm-lang-tag [of]="store.albums()[k].name" /><span style="display:block;font-size:15px;color:var(--soft)">{{ 'photos.count' | transloco: { n: store.albums()[k].images.length } }}@if (store.albums()[k].year) { · {{ store.albums()[k].year }}}</span></span></a>}</div>
      <nm-pager [total]="store.albums().length" [per]="per()" [page]="page()" />`,
})
export class PhotosPage {
  site = inject(SiteService);
  lang = inject(LanguageService).lang;
  pick = pick;
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  store = inject(GalleryStore);
  IMG = IMG; thumb = thumb;
  OLD = PICS.slice(0, 9);
  per = computed(() => (this.site.desktop() ? 6 : 4));
  list = computed(() => pageOf(this.store.albums().map((_, k) => k), this.per(), this.page()));
}
