import { Component, computed, inject, input } from '@angular/core';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PnavComponent } from '../../ui/pnav.component';
import { IMG, PICS, num } from '../../data/site';
import { GalleryStore } from '../../data/media.store';

/** photo() in docs/prototypes/review.html. alb 'old' is the prototype's -1 (old photos). */
@Component({
  selector: 'nm-photo-page',
  imports: [IconComponent, PnavComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="vh" tabindex="-1">Photo {{ i() + 1 }} of {{ P().length }}</h1>
    <div class="eyebrow"><span>{{ old() ? 'Old photos' : name() }}</span><span>{{ i() + 1 }} of {{ P().length }}</span></div>
    @if (!old() && store.status() !== 'ok') {<p class="sub">{{ store.status() === 'loading' ? 'Loading the photos…' : 'The photos could not be loaded. Please try again later.' }}</p>}
    <div class="thumb" style="flex:1;min-height:0;background:#0b2533">@if (P().length) {<img [src]="(old() ? IMG : '') + P()[i()]" [alt]="'Photo ' + (i() + 1) + (old() ? '' : ' from ' + name())" style="object-fit:contain">}</div>
    @if (old() || !P().length) {<button class="btn pri" (click)="site.say('The photo downloads to your phone')"><nm-icon name="down" />Download this photo</button>}
    @else {<a class="btn pri" [href]="dl()" download><nm-icon name="down" />Download this photo</a>}
    <nm-pnav [base]="'/photos/' + (old() ? 'old' : a()) + '/'" [i]="i()" [n]="P().length" />`,
})
export class PhotoPage {
  site = inject(SiteService);
  alb = input('0');
  ph = input(0, { transform: num });
  store = inject(GalleryStore);
  IMG = IMG;
  old = computed(() => this.alb() === 'old');
  a = computed(() => Math.max(0, num(this.alb())));
  name = computed(() => this.store.albums()[this.a()]?.name ?? 'Photos');
  P = computed(() => (this.old() ? PICS.slice(0, 9) : this.store.albums()[this.a()]?.images ?? []));
  i = computed(() => Math.min(Math.max(0, this.ph()), this.P().length - 1));
  /** The shown photo; a Cloudinary link gets fl_attachment so it saves instead of opening. */
  dl = computed(() => (this.P()[this.i()] ?? '').replace('/upload/', '/upload/fl_attachment/'));
}
