import { Component, ElementRef, OnInit, computed, effect, inject, input, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY } from '../../data/content';
import { ContentService } from '../../data/content.service';
import { lines, num } from '../../data/site';
import { TodayStore } from '../../data/today.store';
import { IconComponent } from '../../ui/icon.component';
import { VerseComponent } from '../../ui/verse.component';
import { RemindComponent } from '../../ui/remind.component';
import { VisitCounter } from '../../../shared/services/visit-counter.service';
import { PhoneService } from '../../phone.service';
import { TranslocoPipe, provideTranslocoScope, TranslocoService } from '@jsverse/transloco';

/** pray() in docs/prototypes/review.html. ?step=0..DAILY.length (the last is the "done" screen); ?play=1 starts playing. */
@Component({
  selector: 'nm-pray-page',
  imports: [RouterLink, NgTemplateOutlet, IconComponent, VerseComponent, RemindComponent, TranslocoPipe],
  providers: [provideTranslocoScope('pray')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #head><div class="eyebrow" style="align-items:center"><span><h1 class="h1" tabindex="-1" [style.font-size.px]="site.desktop() ? 30 : 22">{{ 'pray.title' | transloco }}</h1><span>{{ last() ? ('pray.done' | transloco) : ('pray.count' | transloco: { i: s() + 1, n: n }) }} · {{ 'pray.lastFour' | transloco }}@if (!site.desktop()) { · <a class="link" style="display:inline-block" routerLink="/prayers">{{ 'pray.allPrayers' | transloco }}</a>}</span></span><span class="sz row" role="group" [attr.aria-label]="'pray.textSize' | transloco" style="gap:2px">@for (a of sizes; track $index) {<button [attr.aria-pressed]="site.size() === $index" (click)="site.size.set($index)">{{ a }}<span class="vh"> {{ 'pray.textSizeSuffix' | transloco }}</span></button>}</span></div></ng-template>
    <ng-template #steps><div class="steps" aria-hidden="true">@for (i of dots; track i) {<i [class]="i <= s() ? 'd' : ''"></i>}</div></ng-template>
    <ng-template #body>
      @if (last() && phone.askNow()) {
        <nm-remind [ask]="true" />
      } @else if (last()) {
        <div class="verse" style="display:flex;flex-direction:column;justify-content:center;gap:10px"><h2>{{ 'pray.doneTitle' | transloco }}</h2><p class="sub">{{ 'pray.doneMore' | transloco: { n: c.pt().length } }}</p><div class="row"><a class="btn pri" routerLink="/prayers/p/0">{{ 'pray.continuePothu' | transloco }}</a><a class="btn sec" routerLink="/">{{ 'pray.backHome' | transloco }}</a></div></div>
      } @else {
        <nm-verse [lines]="lines(t().text)" [meta]="'pray.thaniyanMeta' | transloco: { star: t().star }" [vs]="vs()" [label]="'pray.thaniyanText' | transloco"><h2>{{ t().name }}</h2></nm-verse>
        <div class="play"><button class="c" data-act="play" [attr.aria-label]="(site.playing() ? 'pray.pause' : 'pray.play') | transloco" (click)="play()"><nm-icon [name]="site.playing() ? 'pause' : 'play'" /></button><span class="bar"><i id="pbar" [style.width]="bar() ? '62%' : null"></i></span><span><span class="ph">{{ 'pray.recording' | transloco }}</span></span></div>
      }
    </ng-template>
    <ng-template #nav><div class="g2"><button class="btn sec" data-act="prev" [disabled]="s() === 0 && !verse()?.hasPrev()" [style.opacity]="s() === 0 && !verse()?.hasPrev() ? '.45' : null" (click)="to(s() - 1, 'prev')"><nm-icon name="back" />{{ 'pray.previous' | transloco }}</button><button class="btn pri" data-act="next" [disabled]="last()" [style.opacity]="last() ? '.45' : null" (click)="to(s() + 1, 'next')">{{ 'pray.next' | transloco }}</button></div></ng-template>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 360px"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="head" /><ng-container *ngTemplateOutlet="steps" /><ng-container *ngTemplateOutlet="body" /><ng-container *ngTemplateOutlet="nav" /></div><div class="card" style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:20px">{{ 'pray.allPrayers' | transloco }}</h2>@for (r of lib(); track $index) {<a class="ev" routerLink="/prayers" [queryParams]="{ tab: $index || null }"><span><span class="t">{{ 'pray.' + r.key | transloco }}</span><span class="x">{{ 'pray.' + r.key + 'Sub' | transloco: { n: r.n } }}</span></span></a>}<p class="sub" style="margin-top:4px">{{ 'pray.comingSoon' | transloco }}</p></div></div>
    } @else {
      <ng-container *ngTemplateOutlet="head" /><ng-container *ngTemplateOutlet="steps" /><ng-container *ngTemplateOutlet="body" /><ng-container *ngTemplateOutlet="nav" />
    }`,
})
export class PrayPage implements OnInit {
  site = inject(SiteService);
  private router = inject(Router);
  private i18n = inject(TranslocoService);
  private host = inject(ElementRef<HTMLElement>);
  step = input(0, { transform: num });
  playQ = input(0, { alias: 'play', transform: num });

  phone = inject(PhoneService);
  n = DAILY.length;
  c = inject(ContentService);
  lines = lines;
  sizes = ['A', 'A+', 'A++'];
  dots = Array.from({ length: DAILY.length + 1 }, (_, i) => i);
  lib = computed(() => [{ key: 'house', n: this.c.ht().length }, { key: 'pothu', n: this.c.pt().length }, { key: 'vaazhi', n: this.c.vt().length }]);
  s = computed(() => Math.min(Math.max(0, this.step()), this.n));
  last = computed(() => this.s() >= this.n);
  t = computed(() => this.c.th()[DAILY[this.s()]]);
  vs = computed(() => [19, 22, 25][this.site.size()] + 'px');
  /** The verse card; Next and Previous move through its parts first. */
  verse = viewChild(VerseComponent);
  /** The recording bar fills one frame after playing starts, so the width transitions. */
  bar = signal(false);

  constructor() {
    const today = inject(TodayStore), visits = inject(VisitCounter);
    effect(() => { if (this.last()) untracked(() => visits.prayed()); });
    // DAILY says 22A where the list of our house says 22(A)
    effect(() => { if (!this.last()) { const i = this.c.ha().findIndex(a => a.no!.replace(/[()]/g, '') === DAILY[this.s()]); untracked(() => today.recite(i)); } });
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
    if (this.site.playing()) this.site.say(this.i18n.translate('pray.playing'));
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
