import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { StoryRef } from '../../data/story-progress';
import { IMG, lines, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { VerseComponent } from '../../ui/verse.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** azhwar() in docs/prototypes/review.html. /azhwars/:az?tab=0..2 */
@Component({
  selector: 'nm-azhwar-page',
  imports: [NgTemplateOutlet, PnavComponent, SegTabsComponent, VerseComponent, TranslocoPipe],
  providers: [provideTranslocoScope('azhwar')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #about><div class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 88" [style.height.px]="site.desktop() ? 170 : 108"><img [src]="IMG + 'lin/az-' + a().key + '.jpg'" [alt]="a().name"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>{{ 'azhwar.bornIn' | transloco }}</dt><dd>{{ a().place }}</dd></div><div><dt>{{ 'azhwar.star' | transloco }}</dt><dd>{{ a().star }}</dd></div><div><dt>{{ 'azhwar.amsam' | transloco }}</dt><dd>{{ a().amsam }}</dd></div></dl></div></ng-template>
    <ng-template #story><nm-verse [prose]="true" vs="17px" [lines]="text()" [remember]="ref()" [label]="'azhwar.story' | transloco"><h2 [class.vh]="!site.desktop()">{{ 'azhwar.story' | transloco }}</h2></nm-verse></ng-template>
    <ng-template #th><nm-verse [lines]="lines(a().thaniyan)" [meta]="'azhwar.thaniyan' | transloco" [label]="'azhwar.thaniyanText' | transloco" /></ng-template>
    <div><h1 class="h1" tabindex="-1">{{ a().name }}</h1><p class="serif" lang="ta" style="color:var(--deep);font-size:17px">{{ a().tamilName }}</p></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="about" /><ng-container *ngTemplateOutlet="th" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="story" /></div></div>
    } @else {
      <nm-tabs [names]="[('azhwar.about' | transloco), ('azhwar.story' | transloco), ('azhwar.thaniyan' | transloco)]" [sel]="tab()" /><ng-container *ngTemplateOutlet="[about, story, th][tab()] || about" />
    }
    <nm-pnav base="/azhwars/" [i]="i()" [n]="c.az().length" [q]="{ tab: tab() || null }" />`,
})
export class AzhwarPage {
  site = inject(SiteService);
  az = input(0, { transform: num });
  tab = input(0, { transform: num });
  c = inject(ContentService);
  IMG = IMG;
  lines = lines;
  i = computed(() => Math.max(0, Math.min(this.az(), this.c.az().length - 1)));
  a = computed(() => this.c.az()[this.i()]);
  text = computed(() => this.c.stories()['az-' + this.a().key] ?? [this.a().about]);
  /** So the story opens where it was left (only the full story, once it has loaded). */
  ref = computed((): StoryRef | null => this.c.stories()['az-' + this.a().key]
    ? { key: 'az-' + this.a().key, name: this.a().name, link: '/azhwars/' + this.i(), q: { tab: 1 }, img: IMG + 'lin/az-' + this.a().key + '.jpg' }
    : null);

  constructor() { this.c.loadStories(); }
}
