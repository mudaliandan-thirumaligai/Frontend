import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PnavComponent } from '../../ui/pnav.component';
import { IMG, PICS, num } from '../../data/site';
import { GalleryStore, whenWhere } from '../../data/media.store';
import { LocalizedText, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope, TranslocoService } from '@jsverse/transloco';

/** photo() in docs/prototypes/review.html. alb 'old' is the prototype's -1 (old photos). */
@Component({
  selector: 'nm-photo-page',
  imports: [RouterLink, IconComponent, PnavComponent, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('photo')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="vh" tabindex="-1">{{ 'photo.heading' | transloco: { i: i() + 1, n: P().length } }}</h1>
    <div class="eyebrow"><span>{{ old() ? ('photo.old' | transloco) : name() || ('photo.photos' | transloco) }} @if (!old()) {<nm-lang-tag [of]="album()" />}</span><span>{{ 'photo.count' | transloco: { i: i() + 1, n: P().length } }}</span></div>
    @if (!old() && store.status() !== 'ok') {<p class="sub">{{ (store.status() === 'loading' ? 'photo.loading' : 'photo.error') | transloco }}</p>}
    <div class="thumb" style="flex:1;min-height:200px;background:#0b2533">@if (P().length) {<img [src]="(old() ? IMG : '') + P()[i()]" [alt]="(old() ? 'photo.alt' : 'photo.altFrom') | transloco: { i: i() + 1, name: name() || ('photo.photos' | transloco) }" style="object-fit:contain">}</div>
    @if (!old() && (about() || when())) {<div class="card" style="flex:none;padding:10px 14px">@if (about(); as t) {<p [attr.lang]="pick(t, lang()).lang">{{ pick(t, lang()).text }}</p><nm-lang-tag [of]="t" />}@if (when(); as w) {<p class="sub">{{ w }}</p>}@if (A().no; as no) {<a class="link more" [routerLink]="['/utsavams', no]">{{ 'photo.aboutUtsavam' | transloco }}</a>}</div>}
    @if (old() || !P().length) {<button class="btn pri" (click)="say('photo.downloadNote')"><nm-icon name="down" />{{ 'photo.download' | transloco }}</button>}
    @else {<a class="btn pri" [href]="dl()" download><nm-icon name="down" />{{ 'photo.download' | transloco }}</a>}
    <nm-pnav [base]="'/photos/' + (old() ? 'old' : a()) + '/'" [i]="i()" [n]="P().length" />`,
})
export class PhotoPage {
  site = inject(SiteService);
  private i18n = inject(TranslocoService);
  alb = input('0');
  ph = input(0, { transform: num });
  store = inject(GalleryStore);
  IMG = IMG;
  old = computed(() => this.alb() === 'old');
  a = computed(() => Math.max(0, num(this.alb())));
  lang = inject(LanguageService).lang;
  pick = pick;
  A = computed(() => this.store.albums()[this.a()]);
  album = computed<LocalizedText | undefined>(() => this.A()?.name);
  private info = computed(() => this.A()?.info?.[this.i()]);
  /** What the photo shows, and when and where it was taken; only what is known. */
  about = computed(() => { const t = this.info()?.about; return t?.en || t?.ta ? t : undefined; });
  when = computed(() => whenWhere(this.info(), this.A()?.year ?? null, this.lang()));
  name = computed(() => pick(this.album(), this.lang()).text);
  say(key: string) { this.site.say(this.i18n.translate(key)); }
  P = computed(() => (this.old() ? PICS.slice(0, 9) : this.store.albums()[this.a()]?.images ?? []));
  i = computed(() => Math.min(Math.max(0, this.ph()), this.P().length - 1));
  /** The shown photo; a Cloudinary link gets fl_attachment so it saves instead of opening. */
  dl = computed(() => (this.P()[this.i()] ?? '').replace('/upload/', '/upload/fl_attachment/'));
}
