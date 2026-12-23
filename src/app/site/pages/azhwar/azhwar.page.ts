import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { AZ } from '../../data/content';
import { IMG, lines, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';

/** azhwar() in docs/prototypes/review.html. /azhwars/:az?tab=0..2 */
@Component({
  selector: 'nm-azhwar-page',
  imports: [NgTemplateOutlet, PnavComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #about><div class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 88" [style.height.px]="site.desktop() ? 170 : 108"><img [src]="IMG + 'lin/az-' + a()[2] + '.jpg'" [alt]="a()[0]"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>Born in</dt><dd>{{ a()[3] }}</dd></div><div><dt>Star</dt><dd>{{ a()[4] }}</dd></div><div><dt>Amsam</dt><dd>{{ a()[5] }}</dd></div></dl></div></ng-template>
    <ng-template #story><div class="card"><h2 style="font-size:18px">His story</h2><p class="sub">{{ a()[6] }}</p><p class="sub" style="font-size:14px;margin-top:6px">The full story from today's site goes here.</p></div></ng-template>
    <ng-template #th><div class="verse" tabindex="0" role="region" aria-label="Thaniyan text"><div class="m">Thaniyan</div>@for (l of lines(a()[7]); track $index) {{{ l }}<br>}</div></ng-template>
    <div><h1 class="h1" tabindex="-1">{{ a()[0] }}</h1><p class="serif" lang="ta" style="color:var(--deep);font-size:17px">{{ a()[1] }}</p></div>
    @if (site.desktop()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="about" /><ng-container *ngTemplateOutlet="story" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="th" /></div></div>
    } @else {
      <nm-tabs [names]="['About', 'His story', 'Thaniyan']" [sel]="tab()" /><ng-container *ngTemplateOutlet="[about, story, th][tab()] || about" />
    }
    <nm-pnav base="/azhwars/" [i]="i()" [n]="AZ.length" [q]="{ tab: tab() || null }" />`,
})
export class AzhwarPage {
  site = inject(SiteService);
  az = input(0, { transform: num });
  tab = input(0, { transform: num });
  AZ = AZ;
  IMG = IMG;
  lines = lines;
  i = computed(() => Math.max(0, Math.min(this.az(), AZ.length - 1)));
  a = computed(() => AZ[this.i()]);
}
