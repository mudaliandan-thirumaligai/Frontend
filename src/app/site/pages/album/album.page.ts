import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { ALB, IMG, albPics, num } from '../../data/site';
import { labelKey } from '../../data/events.store';

/** album() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-album-page',
  imports: [RouterLink, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <div><div class="eyebrow"><span>Photos</span><span><span class="ph">‹n›</span> photos</span></div><h1 class="h1" tabindex="-1">{{ ALB[a()] }}</h1></div>
    <div class="pics">@for (f of P(); track $index) {<a [routerLink]="['/photos', a(), $index]" [attr.aria-label]="'Photo ' + ($index + 1)"><img [src]="IMG + f" alt=""></a>}</div>
    <div class="g2"><button class="btn pri" (click)="site.say('All photos of this month download as one file')"><nm-icon name="down" />Download all</button><a class="btn sec" [routerLink]="['/utsavams/month', key()]">This month's utsavams</a></div>`,
})
export class AlbumPage {
  site = inject(SiteService);
  alb = input(0, { transform: num });
  IMG = IMG; ALB = ALB;
  a = computed(() => Math.min(Math.max(0, this.alb()), ALB.length - 1));
  key = computed(() => labelKey(ALB[this.a()]));
  P = computed(() => albPics(this.a()));
}
