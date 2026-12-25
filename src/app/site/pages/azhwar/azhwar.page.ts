import { Component, computed, inject, input } from '@angular/core';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { StoryRef } from '../../data/story-progress';
import { IMG, lines, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { PersonComponent, PersonText } from '../../ui/person.component';
import { TranslocoPipe, provideTranslocoScope, translateSignal } from '@jsverse/transloco';

/** One Azhwar: his facts and thaniyan; ?tab=1 (Read more) opens his story below. /azhwars/:az */
@Component({
  selector: 'nm-azhwar-page',
  imports: [PnavComponent, PersonComponent, TranslocoPipe],
  providers: [provideTranslocoScope('azhwar')],
  host: { style: 'display:contents' },
  template: `
    <div><h1 class="h1" tabindex="-1">{{ a().name }}</h1><p class="serif" lang="ta" style="color:var(--deep);font-size:17px">{{ a().tamilName }}</p></div>
    <nm-person [verse]="lines(a().thaniyan)" [meta]="'azhwar.thaniyan' | transloco" [label]="'azhwar.thaniyanText' | transloco" [texts]="texts()" [more]="tab() === 1" [ref]="ref()"><div facts class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 88" [style.height.px]="site.desktop() ? 170 : 108"><img [src]="IMG + 'lin/az-' + a().key + '.jpg'" [alt]="a().name"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>{{ 'azhwar.bornIn' | transloco }}</dt><dd>{{ a().place }}</dd></div><div><dt>{{ 'azhwar.star' | transloco }}</dt><dd>{{ a().star }}</dd></div><div><dt>{{ 'azhwar.amsam' | transloco }}</dt><dd>{{ a().amsam }}</dd></div></dl></div></nm-person>
    <nm-pnav base="/azhwars/" [i]="i()" [n]="c.az().length" />`,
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
  private title = translateSignal('story');
  texts = computed((): PersonText[] => [{ title: this.title(), lines: this.c.stories()['az-' + this.a().key] ?? [this.a().about], prose: true }]);
  /** So the story opens where it was left (only the full story, once it has loaded). */
  ref = computed((): StoryRef | null => this.c.stories()['az-' + this.a().key]
    ? { key: 'az-' + this.a().key, name: this.a().name, link: '/azhwars/' + this.i(), q: { tab: 1 }, img: IMG + 'lin/az-' + this.a().key + '.jpg' }
    : null);

  constructor() { this.c.loadStories(); }
}
