import { Component, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { LIBN, Lib, hname, libOf, lines, num } from '../../data/site';
import { IconComponent } from '../../ui/icon.component';
import { PnavComponent } from '../../ui/pnav.component';
import { VerseComponent } from '../../ui/verse.component';

/** reader() in docs/prototypes/review.html. /prayers/:lib/:idx, lib h|p|v. */
@Component({
  selector: 'nm-reader-page',
  imports: [IconComponent, PnavComponent, VerseComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <div class="eyebrow" style="align-items:center"><span><span style="display:block">{{ LIBN[k()] }} · {{ i() + 1 }} of {{ A().length }}</span></span><span class="sz row" role="group" aria-label="Text size" style="gap:2px">@for (a of sizes; track $index) {<button [attr.aria-pressed]="site.size() === $index" (click)="site.size.set($index)">{{ a }}<span class="vh"> text size</span></button>}</span></div>
    <ng-template #head><h1 class="h1" tabindex="-1" [style.font-size.px]="site.desktop() ? 26 : 20">@if (k() !== 'h') {{{ x()[0] }}} @else if (hname(x()); as n) {{{ n }}} @else {<span class="ph">‹name of Acharya {{ x()[0] }}›</span>}</h1></ng-template>
    @if (x()[3]) {<nm-verse [lines]="lines(x()[3])" [meta]="meta()" [vs]="vs()" label="Prayer text"><ng-container *ngTemplateOutlet="head" /></nm-verse>} @else {<div class="verse" tabindex="0" role="region" aria-label="Prayer text" [style.--vs]="vs()"><ng-container *ngTemplateOutlet="head" />@if (meta()) {<div class="m">{{ meta() }}</div>}<p class="sub">This thaniyan is not with us yet. If you have it, please share it with the Thirumaligai.</p></div>}
    <div class="play"><button class="c" [attr.aria-label]="(site.playing() ? 'Pause' : 'Play') + ' recording'" (click)="play()"><nm-icon [name]="site.playing() ? 'pause' : 'play'" /></button><span class="bar"><i id="pbar" [style.width]="bar() ? '62%' : null"></i></span><span><span class="ph">‹recording›</span></span></div>
    <nm-pnav [base]="'/prayers/' + k() + '/'" [i]="i()" [n]="A().length" [prevPart]="!!verse()?.hasPrev()" [nextPart]="!!verse()?.hasNext()" (part)="$event > 0 ? verse()?.next() : verse()?.prev()" />`,
})
export class ReaderPage {
  site = inject(SiteService);
  lib = input<string>('h');
  idx = input(0, { transform: num });
  LIBN = LIBN;
  hname = hname;
  lines = lines;
  sizes = ['A', 'A+', 'A++'];
  k = computed<Lib>(() => (['h', 'p', 'v'].includes(this.lib()) ? this.lib() : 'h') as Lib);
  A = computed(() => libOf(this.k()));
  i = computed(() => Math.max(0, Math.min(this.idx(), this.A().length - 1)));
  x = computed(() => this.A()[this.i()]);
  meta = computed(() => [this.k() === 'h' ? 'Acharya ' + this.x()[0] : this.x()[1], this.x()[2]].filter(Boolean).join(' · '));
  vs = computed(() => [19, 22, 25][this.site.size()] + 'px');
  /** The verse card; Previous and Next move through its parts first. */
  verse = viewChild(VerseComponent);
  /** The recording bar fills one frame after playing starts, so the width transitions. */
  bar = signal(false);

  constructor() {
    // Previous / Next stop the player, as data-set did.
    effect(() => { this.k(); this.i(); untracked(() => this.site.playing.set(false)); });
    effect(() => {
      if (this.site.playing()) requestAnimationFrame(() => this.bar.set(true));
      else this.bar.set(false);
    });
  }

  play() {
    this.site.playing.set(!this.site.playing());
    if (this.site.playing()) this.site.say('Playing. The real recordings come from you');
  }
}
