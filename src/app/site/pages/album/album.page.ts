import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { num } from '../../data/site';
import { GalleryStore, thumb, whenWhere } from '../../data/media.store';
import { LocalizedPipe, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope, TranslocoService } from '@jsverse/transloco';

/** album() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-album-page',
  imports: [RouterLink, IconComponent, PagerComponent, LocalizedPipe, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('album')],
  host: { style: 'display:contents' },
  template: `
    @if (A(); as A) {
      <div><div class="eyebrow"><span>{{ 'album.title' | transloco }}</span><span>{{ 'album.count' | transloco: { n: A.images.length } }}@if (A.year) { · {{ A.year }}}</span></div><h1 class="h1" tabindex="-1" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden" [attr.lang]="pick(A.name, lang()).lang">{{ A.name | localized }}</h1><nm-lang-tag [of]="A.name" />@if (when(); as w) {<p class="sub">{{ w }}</p>}</div>
      <div class="pics">@for (f of P(); track $index) {<a [routerLink]="['/photos', a(), first() + $index]" [attr.aria-label]="'album.photoN' | transloco: { n: first() + $index + 1 }"><img [src]="thumb(f)" alt=""></a>}</div>
      <nm-pager [total]="A.images.length" [per]="per()" [page]="page()" />
      <div class="g2"><button class="btn pri" (click)="say('album.downloadNote')"><nm-icon name="down" />{{ 'album.downloadAll' | transloco }}</button>@if (A.month) {<a class="btn sec" [routerLink]="['/utsavams/month', A.month]">{{ 'album.monthUtsavams' | transloco }}</a>}</div>
    } @else {
      <h1 class="h1" tabindex="-1">{{ 'album.title' | transloco }}</h1>
      @if (store.status() === 'loading') {<p class="sub">{{ 'album.loading' | transloco }}</p>}
      @if (store.status() === 'error') {<p class="sub">{{ 'album.error' | transloco }}</p>}
      @if (store.status() === 'ok') {<p class="sub">{{ 'album.gone' | transloco }}</p>}
    }`,
})
export class AlbumPage {
  site = inject(SiteService);
  private i18n = inject(TranslocoService);
  lang = inject(LanguageService).lang;
  pick = pick;
  store = inject(GalleryStore);
  alb = input(0, { transform: num });
  page = input(0, { transform: num });
  thumb = thumb;
  a = computed(() => Math.max(0, this.alb()));
  A = computed(() => this.store.albums()[this.a()]);
  /** The day and place, when all its photos share them. */
  when = computed(() => {
    const all = (this.A()?.info ?? []).map(x => whenWhere(x, null, this.lang()));
    return all.every(x => x === all[0]) ? all[0] : '';
  });
  /** 9 fit on a phone with a short name and no pager; 6 leave room for a two-line name and the pager. */
  per = computed(() => (this.site.desktop() ? 12 : (this.A()?.images.length ?? 0) > 9 ? 6 : 9));
  /** Index of the first photo on this page, so each photo links to its place in the album. */
  first = computed(() => { const n = this.A()?.images.length ?? 0; return Math.min(Math.max(0, this.page()), Math.max(0, Math.ceil(n / this.per()) - 1)) * this.per(); });
  P = computed(() => pageOf(this.A()?.images ?? [], this.per(), this.page()));
  say(key: string) { this.site.say(this.i18n.translate(key)); }
}
