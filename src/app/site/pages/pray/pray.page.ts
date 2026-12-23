import { Component, ElementRef, OnInit, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, HT, PT, TH, VT } from '../../data/content';
import { lines, num } from '../../data/site';
import { IconComponent } from '../../ui/icon.component';
import { VerseComponent } from '../../ui/verse.component';

/** pray() in docs/prototypes/review.html. ?step=0..DAILY.length (the last is the "done" screen); ?play=1 starts playing. */
@Component({
  selector: 'nm-pray-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent, VerseComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #head><div class="eyebrow" style="align-items:center"><span><h1 class="h1" tabindex="-1" [style.font-size.px]="site.desktop() ? 30 : 22">Today's prayers</h1><span>{{ last() ? 'Done' : (s() + 1) + ' of ' + n }} · the last 4 Acharyas of our house@if (!site.desktop()) { · <a class="link" style="display:inline-block" routerLink="/prayers">All prayers</a>}</span></span><span class="sz row" role="group" aria-label="Text size" style="gap:2px">@for (a of sizes; track $index) {<button [attr.aria-pressed]="site.size() === $index" (click)="site.size.set($index)">{{ a }}<span class="vh"> text size</span></button>}</span></div></ng-template>
    <ng-template #steps><div class="steps" aria-hidden="true">@for (i of dots; track i) {<i [class]="i <= s() ? 'd' : ''"></i>}</div></ng-template>
    <ng-template #body>
      @if (last()) {
        <div class="verse" style="display:flex;flex-direction:column;justify-content:center;gap:10px"><h2>Today's thaniyans are done</h2><p class="sub">Have a little more time? Continue with the Pothu Thaniyans ({{ PT.length }}) and the Vaazhi Thirunaamam.</p><div class="row"><a class="btn pri" routerLink="/prayers/p/0">Continue with Pothu Thaniyans</a><a class="btn sec" routerLink="/">Back home</a></div></div>
      } @else {
        <nm-verse [lines]="lines(t().t)" [meta]="'Thaniyan · ' + t().s" [vs]="vs()" label="Thaniyan text"><h2>{{ t().n }}</h2></nm-verse>
        <div class="play"><button class="c" data-act="play" [attr.aria-label]="(site.playing() ? 'Pause' : 'Play') + ' recording'" (click)="play()"><nm-icon [name]="site.playing() ? 'pause' : 'play'" /></button><span class="bar"><i id="pbar" [style.width]="bar() ? '62%' : null"></i></span><span><span class="ph">‹recording›</span></span></div>
      }
    </ng-template>
    <ng-template #nav><div class="g2"><button class="btn sec" data-act="prev" [disabled]="s() === 0 && !verse()?.hasPrev()" [style.opacity]="s() === 0 && !verse()?.hasPrev() ? '.45' : null" (click)="to(s() - 1, 'prev')"><nm-icon name="back" />Previous</button><button class="btn pri" data-act="next" [disabled]="last()" [style.opacity]="last() ? '.45' : null" (click)="to(s() + 1, 'next')">Next</button></div></ng-template>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 360px"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="head" /><ng-container *ngTemplateOutlet="steps" /><ng-container *ngTemplateOutlet="body" /><ng-container *ngTemplateOutlet="nav" /></div><div class="card" style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:20px">All prayers</h2>@for (r of lib; track $index) {<a class="ev" routerLink="/prayers" [queryParams]="{ tab: $index || null }"><span><span class="t">{{ r[0] }}</span><span class="x">{{ r[1] }}</span></span></a>}<p class="sub" style="margin-top:4px">Tamil script and a recording for every prayer are coming.</p></div></div>
    } @else {
      <ng-container *ngTemplateOutlet="head" /><ng-container *ngTemplateOutlet="steps" /><ng-container *ngTemplateOutlet="body" /><ng-container *ngTemplateOutlet="nav" />
    }`,
})
export class PrayPage implements OnInit {
  site = inject(SiteService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);
  step = input(0, { transform: num });
  playQ = input(0, { alias: 'play', transform: num });

  n = DAILY.length;
  PT = PT;
  lines = lines;
  sizes = ['A', 'A+', 'A++'];
  dots = Array.from({ length: DAILY.length + 1 }, (_, i) => i);
  lib = [['Thaniyans of our house', HT.length + ' thaniyans, from Mudaliandan'], ['Pothu Thaniyans', PT.length + ', the guru parampara'], ['Vaazhi Thirunaamam', VT.length + ', the guru parampara']];
  s = computed(() => Math.min(Math.max(0, this.step()), this.n));
  last = computed(() => this.s() >= this.n);
  t = computed(() => TH[DAILY[this.s()]]);
  vs = computed(() => [19, 22, 25][this.site.size()] + 'px');
  /** The verse card; Next and Previous move through its parts first. */
  verse = viewChild(VerseComponent);
  /** The recording bar fills one frame after playing starts, so the width transitions. */
  bar = signal(false);

  constructor() {
    effect(() => {
      if (this.site.playing()) requestAnimationFrame(() => this.bar.set(true));
      else this.bar.set(false);
    });
  }

  ngOnInit() {
    // After the site has settled the new page (it stops the player on page change).
    if (this.playQ() === 1) setTimeout(() => this.play());
  }

  play() {
    this.site.playing.set(!this.site.playing());
    if (this.site.playing()) this.site.say('Playing. The real recordings come from you');
  }

  /** Previous / Next: through the parts of a long thaniyan first, then change ?step in place and stop playing; keep focus on the pressed button, or its pair once it is disabled. */
  to(k: number, act: 'prev' | 'next') {
    const v = this.verse();
    if (v && !this.last() && (act === 'next' ? v.hasNext() : v.hasPrev())) { if (act === 'next') v.next(); else v.prev(); return; }
    this.site.playing.set(false);
    const step = Math.min(Math.max(k, 0), this.n);
    this.router.navigate([], { queryParams: { step: step || null, play: null }, queryParamsHandling: 'merge', replaceUrl: true }).then(() => setTimeout(() => {
      const q = (a: string) => this.host.nativeElement.querySelector(`[data-act="${a}"]`) as HTMLButtonElement | null;
      const b = q(act);
      if (b?.disabled) q(act === 'prev' ? 'next' : 'prev')?.focus();
    }));
  }
}
