import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService, provideTranslocoScope, translateObjectSignal } from '@jsverse/transloco';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { StoryRef } from '../../data/story-progress';
import { DOOR_PICS, IMG, KRAMAM_PDF, PORTRAITS, num } from '../../data/site';
import { VerseComponent } from '../../ui/verse.component';

/**
 * A long text from the first site, read in parts: Samashrayanam in full (/samashrayanam/in-full)
 * and the lives of the Acharyas of our house (/swamy/life, /acharyas-of-our-house/:ha/life).
 * The text is the story `story` (route data), or 'acharya-' + his number when `ha` is given.
 */
@Component({
  selector: 'nm-read-page',
  imports: [NgTemplateOutlet, RouterLink, VerseComponent, TranslocoPipe],
  providers: [provideTranslocoScope('read')],
  host: { style: 'display:contents' },
  template: `
    <div><div class="eyebrow"><span>{{ eyebrow() }}</span></div><h1 class="h1" tabindex="-1">{{ title() }}</h1></div>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 1.8fr"><div style="display:flex;flex-direction:column;gap:10px;min-height:0">
        <div class="thumb" style="height:260px"><img [src]="img()" [alt]="title()"></div>
        <ng-container [ngTemplateOutlet]="links" />
      </div><div style="display:flex;flex-direction:column;min-height:0"><ng-container [ngTemplateOutlet]="text" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="text" />
    }
    <ng-template #text>@if (lines(); as l) {<nm-verse [prose]="true" vs="17px" [lines]="l" [remember]="ref()" [label]="title()"><h2 class="vh">{{ title() }}</h2></nm-verse>} @else {<p class="sub" role="status">{{ 'read.loading' | transloco }}</p>}</ng-template>
    <ng-template #links><div class="row">
      @if (key() === 'samashrayanam') {<a class="btn pri" routerLink="/samashrayanam" [queryParams]="{ tab: 2 }">{{ 'read.ask' | transloco }}</a><a class="btn sec" [href]="KRAMAM_PDF" target="_blank" rel="noopener">{{ 'read.kramam' | transloco }}</a>}
      @else if (no() && x()?.text) {<a class="btn pri" [routerLink]="['/prayers/h', hi()]">{{ 'read.recite' | transloco }}</a>}
    </div></ng-template>`,
})
export class ReadPage {
  site = inject(SiteService);
  c = inject(ContentService);
  KRAMAM_PDF = KRAMAM_PDF;
  /** Route data: the story to show. */
  story = input('');
  /** Route param: an Acharya of our house, by his place in HA. */
  ha = input<unknown>(undefined);
  /** The Acharya of our house, when this is his life: from ha, or from the story 'acharya-<no>'. */
  x = computed(() => {
    const ha = this.c.ha();
    if (this.ha() != null) return ha[Math.max(0, Math.min(num(this.ha()), ha.length - 1))];
    const no = this.story().startsWith('acharya-') ? this.story().slice(8) : '';
    return no ? ha.find(a => a.no === no) : undefined;
  });
  no = computed(() => this.x()?.no ?? '');
  /** His place in HA, for his thaniyan in Prayers. */
  hi = computed(() => this.c.ha().indexOf(this.x()!));
  key = computed(() => (this.no() ? 'acharya-' + this.no() : this.story()));
  lines = computed(() => this.c.stories()[this.key()]);
  title = computed(() => this.x()?.name || this.tr('read.title_' + this.key()));
  eyebrow = computed(() => (this.no() ? this.tr('read.acharya', { no: this.no() }) : this.tr('read.eyebrow_' + this.key())));
  img = computed(() => IMG + (this.no() ? PORTRAITS.find(p => p.no === this.no())?.img ?? 'aachariyan.jpg' : DOOR_PICS.samashrayanam));
  /** So it opens where it was left, and Home offers to continue it. */
  ref = computed((): StoryRef | null => (this.lines() ? { key: this.key(), name: this.title(), link: this.router.url.split('?')[0], img: this.img() } : null));
  constructor() { this.c.loadStories(); }
  private router = inject(Router);
  private i18n = inject(TranslocoService);
  private tsKeys = translateObjectSignal('ts');
  /** A string built here; reading tsKeys() redoes it when the translations load or the language changes. */
  private tr(key: string, params?: Record<string, unknown>): string {
    return Object.keys(this.tsKeys()).length ? this.i18n.translate<string>(key.replace('read.', 'read.ts.'), params) : '';
  }
}
