import { Component, computed, inject, input } from '@angular/core';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PnavComponent } from '../../ui/pnav.component';
import { ALB, IMG, PICS, albPics, num } from '../../data/site';

/** photo() in docs/prototypes/review.html. alb 'old' is the prototype's -1 (old photos). */
@Component({
  selector: 'nm-photo-page',
  imports: [IconComponent, PnavComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="vh" tabindex="-1">Photo {{ i() + 1 }} of {{ P().length }}</h1>
    <div class="eyebrow"><span>{{ old() ? 'Old photos' : ALB[a()] }}</span><span>{{ i() + 1 }} of {{ P().length }}</span></div>
    <div class="thumb" style="flex:1;min-height:0;background:#0b2533"><img [src]="IMG + P()[i()]" [alt]="'Photo ' + (i() + 1) + (old() ? '' : ' from ' + ALB[a()])" style="object-fit:contain"></div>
    <button class="btn pri" (click)="site.say('The photo downloads to your phone')"><nm-icon name="down" />Download this photo</button>
    <nm-pnav [base]="'/photos/' + (old() ? 'old' : a()) + '/'" [i]="i()" [n]="P().length" />`,
})
export class PhotoPage {
  site = inject(SiteService);
  alb = input('0');
  ph = input(0, { transform: num });
  IMG = IMG; ALB = ALB;
  old = computed(() => this.alb() === 'old');
  a = computed(() => Math.min(Math.max(0, num(this.alb())), ALB.length - 1));
  P = computed(() => (this.old() ? PICS.slice(0, 9) : albPics(this.a())));
  i = computed(() => Math.min(Math.max(0, this.ph()), this.P().length - 1));
}
