import { Component, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { Lib, lines, num } from '../../data/site';
import { TodayStore } from '../../data/today.store';
import { IconComponent } from '../../ui/icon.component';
import { PnavComponent } from '../../ui/pnav.component';
import { VerseComponent } from '../../ui/verse.component';
import { TranslocoPipe, provideTranslocoScope, TranslocoService } from '@jsverse/transloco';

/** reader() in docs/prototypes/review.html. /prayers/:lib/:idx, lib h|p|v. */
@Component({
  selector: 'nm-reader-page',
  imports: [IconComponent, PnavComponent, VerseComponent, NgTemplateOutlet, TranslocoPipe],
  providers: [provideTranslocoScope('reader')],
  host: { style: 'display:contents' },
  template: `
    <div class="eyebrow" style="align-items:center"><span><span style="display:block">{{ 'reader.lib_' + k() | transloco }} · {{ 'reader.count' | transloco: { i: i() + 1, n: A().length } }}</span></span><span class="sz row" role="group" [attr.aria-label]="'reader.textSize' | transloco" style="gap:2px">@for (a of sizes; track $index) {<button [attr.aria-pressed]="site.size() === $index" (click)="site.size.set($index)">{{ a }}<span class="vh"> {{ 'reader.textSizeSuffix' | transloco }}</span></button>}</span></div>
    <ng-template #head><h1 class="h1" tabindex="-1" [style.font-size.px]="site.desktop() ? 26 : 20">@if (k() !== 'h') {{{ x().name }}} @else if (x().name; as n) {{{ n }}} @else {<span class="ph">{{ 'reader.namePlaceholder' | transloco: { no: x().no } }}</span>}</h1></ng-template>
    @let m = meta(k() === 'h' ? ('reader.acharya' | transloco: { no: x().no }) : x().alias);
    @if (x().text) {<nm-verse [lines]="lines(x().text)" [meta]="m" [vs]="vs()" [label]="'reader.prayerText' | transloco"><ng-container *ngTemplateOutlet="head" /></nm-verse>} @else {<div class="verse" tabindex="0" role="region" [attr.aria-label]="'reader.prayerText' | transloco" [style.--vs]="vs()"><ng-container *ngTemplateOutlet="head" />@if (m) {<div class="m">{{ m }}</div>}<p class="sub">{{ 'reader.missing' | transloco }}</p></div>}
    <div class="play"><button class="c" [attr.aria-label]="(site.playing() ? 'reader.pause' : 'reader.play') | transloco" (click)="play()"><nm-icon [name]="site.playing() ? 'pause' : 'play'" /></button><span class="bar"><i id="pbar" [style.width]="bar() ? '62%' : null"></i></span><span><span class="ph">{{ 'reader.recording' | transloco }}</span></span></div>
    <nm-pnav [base]="'/prayers/' + k() + '/'" [i]="i()" [n]="A().length" [prevPart]="!!verse()?.hasPrev()" [nextPart]="!!verse()?.hasNext()" (part)="$event > 0 ? verse()?.next() : verse()?.prev()" />`,
})
export class ReaderPage {
  site = inject(SiteService);
  private i18n = inject(TranslocoService);
  lib = input<string>('h');
  idx = input(0, { transform: num });
  c = inject(ContentService);
  lines = lines;
  sizes = ['A', 'A+', 'A++'];
  k = computed<Lib>(() => (['h', 'p', 'v'].includes(this.lib()) ? this.lib() : 'h') as Lib);
  A = computed(() => this.c.lib(this.k()));
  i = computed(() => Math.max(0, Math.min(this.idx(), this.A().length - 1)));
  x = computed(() => this.A()[this.i()]);
  meta(first?: string) { return [first, this.x().star].filter(Boolean).join(' · '); }
  vs = computed(() => [19, 22, 25][this.site.size()] + 'px');
  /** The verse card; Previous and Next move through its parts first. */
  verse = viewChild(VerseComponent);
  /** The recording bar fills one frame after playing starts, so the width transitions. */
  bar = signal(false);

  constructor() {
    const today = inject(TodayStore);
    effect(() => { if (this.k() === 'h') { const page = '/prayers/h/' + this.i(); untracked(() => today.recite(page)); } });
    // Previous / Next stop the player, as data-set did.
    effect(() => { this.k(); this.i(); untracked(() => this.site.playing.set(false)); });
    effect(() => {
      if (this.site.playing()) requestAnimationFrame(() => this.bar.set(true));
      else this.bar.set(false);
    });
  }

  play() {
    this.site.playing.set(!this.site.playing());
    if (this.site.playing()) this.site.say(this.i18n.translate('reader.playing'));
  }
}
