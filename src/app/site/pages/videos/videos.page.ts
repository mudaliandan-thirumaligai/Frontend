import { Component, computed, inject, input } from '@angular/core';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { IMG, num } from '../../data/site';

/** videos() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-videos-page',
  imports: [IconComponent, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Videos</h1><p class="sub">Videos are on YouTube today. Adding them here directly comes later.</p>
    <div class="list">@for (v of list(); track v[0]) {<button class="ev" (click)="site.say('This video opens on YouTube')"><span class="thumb vid" [style.width.px]="site.desktop() ? 120 : 88" [style.height.px]="site.desktop() ? 68 : 50"><img [src]="IMG + v[1]" alt=""><span class="pl"><span><nm-icon name="play" /></span></span></span><span><span class="t">{{ v[0] }}<span class="ex">example</span></span><span class="x">On YouTube · <span class="ph">‹date›</span></span></span></button>}</div>
    <nm-pager [total]="V.length" [per]="per()" [page]="page()" />`,
})
export class VideosPage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  IMG = IMG;
  V = [['Vaikunta Ekadasi', 'perumal_08.jpg'], ['Thai Pongal purappadu', 'perumal_10.jpg'], ['Monthly Samashrayanam', 'perumal_12.jpg'], ["Mudaliandan's thirunakshatram", 'perumal_15.jpg'], ['Brahmotsavam', 'perumal_18.jpg'], ['Garuda sevai', 'perumal_04.jpg']];
  per = computed(() => (this.site.desktop() ? 6 : 5));
  list = computed(() => pageOf(this.V, this.per(), this.page()));
}
