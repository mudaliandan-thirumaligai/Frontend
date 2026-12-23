import { Component, computed, inject, input } from '@angular/core';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { num } from '../../data/site';
import { VideosStore } from '../../data/media.store';
import { videoEmbedUrl } from '../../../pages/User/Videos/video-embed';
import { LocalizedPipe, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** videos() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-videos-page',
  imports: [IconComponent, PagerComponent, LocalizedPipe, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('videos')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'videos.title' | transloco }}</h1><p class="sub">{{ 'videos.intro' | transloco }}</p>
    @if (store.status() === 'loading') {<p class="sub">{{ 'videos.loading' | transloco }}</p>}
    @if (store.status() === 'error') {<p class="sub">{{ 'videos.error' | transloco }}</p>}
    <div class="list">@for (v of list(); track $index) {<button class="ev" (click)="open(v.link)"><span class="thumb vid" [style.width.px]="site.desktop() ? 120 : 88" [style.height.px]="site.desktop() ? 68 : 50">@if (v.img) {<img [src]="v.img" alt="">}<span class="pl"><span><nm-icon name="play" /></span></span></span><span><span class="t"><span [attr.lang]="v.name ? pick(v.name, lang()).lang : null">{{ (v.name | localized) || ('videos.video' | transloco) }}</span> <nm-lang-tag [of]="v.name" /></span><span class="x">{{ 'videos.on' | transloco: { site: v.on || ('videos.web' | transloco) } }}@if (v.d | localized) { · <span [attr.lang]="pick(v.d, lang()).lang">{{ v.d | localized }}</span>}</span></span></button>}</div>
    <nm-pager [total]="V().length" [per]="per()" [page]="page()" />`,
})
export class VideosPage {
  site = inject(SiteService);
  lang = inject(LanguageService).lang;
  pick = pick;
  store = inject(VideosStore);
  page = input(0, { transform: num });
  /** Each video with the old Videos page's embed logic: a YouTube picture when it is on YouTube, and where it opens. */
  V = computed(() => this.store.all().map(v => {
    const link = (v.youtubeLink || '').trim(), embed = videoEmbedUrl(link);
    const yt = embed.match(/youtube\.com\/embed\/([\w-]{11})/)?.[1];
    const on = yt ? 'YouTube' : /instagram/.test(embed) ? 'Instagram' : /facebook/.test(embed) ? 'Facebook' : /vimeo/.test(embed) ? 'Vimeo' : /drive\.google/.test(embed) ? 'Google Drive' : '';
    return { name: v.eventName, d: v.description, link, on, img: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '' };
  }));
  /** Real titles wrap to two lines, so the shortest phones get 4 rows. */
  per = computed(() => (this.site.desktop() ? 6 : this.site.height() < 660 ? 4 : 5));
  list = computed(() => pageOf(this.V(), this.per(), this.page()));
  open(link: string) { if (link) window.open(/^https?:\/\//i.test(link) ? link : 'https://' + link, '_blank', 'noopener'); }
}
