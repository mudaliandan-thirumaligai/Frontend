import { Component, computed, effect, inject, input, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { StoryRef } from '../../data/story-progress';
import { TodayStore } from '../../data/today.store';
import { HOUSE_STORIES, IMG, PORTRAITS, lines, num } from '../../data/site';
import { PersonComponent, PersonText } from '../../ui/person.component';
import { PnavComponent } from '../../ui/pnav.component';
import { TranslocoPipe, provideTranslocoScope, translateSignal } from '@jsverse/transloco';

/** One Acharya of our house: his facts and thaniyan; ?tab=1 (Read more) opens his life below. /acharyas-of-our-house/:ha */
@Component({
  selector: 'nm-hach-page',
  imports: [NgTemplateOutlet, PnavComponent, PersonComponent, TranslocoPipe],
  providers: [provideTranslocoScope('hach')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #name>@if (x().name; as n) {{{ n }}} @else {<span class="ph">{{ 'hach.namePlaceholder' | transloco: { no: x().no } }}</span>}</ng-template>
    <div><div class="eyebrow"><span>{{ 'hach.acharyaOfHouse' | transloco: { no: x().no } }}</span><span>{{ 'hach.count' | transloco: { i: i() + 1, n: c.ha().length } }}</span></div><h1 class="h1" tabindex="-1"><ng-container [ngTemplateOutlet]="name" /></h1></div>
    <nm-person [verse]="x().text ? lines(x().text) : []" [meta]="'hach.thaniyan' | transloco" [label]="'hach.thaniyan' | transloco" [texts]="texts()" [more]="tab() === 1" [ref]="ref()">
      <div facts class="card" style="display:flex;gap:12px;align-items:center">@if (pic(); as p) {<span class="thumb" style="width:84px;height:104px"><img [src]="p" [alt]="x().name"></span>} @else {<span class="ph" style="width:84px;height:104px;display:flex;align-items:center;justify-content:center;flex:none">{{ 'hach.photo' | transloco }}</span>}<dl class="kv w" style="flex:1;border:0;padding:0"><div><dt>{{ 'hach.star' | transloco }}</dt><dd>@if (x().star) {{{ x().star }}} @else {<span class="ph">{{ 'hach.toAdd' | transloco }}</span>}</dd></div>@if (!x().text) {<div><dt>{{ 'hach.thaniyan' | transloco }}</dt><dd>{{ 'hach.notYet' | transloco }}</dd></div>}</dl></div>
    </nm-person>
    @if (!x().text) {<p class="sub">{{ 'hach.share' | transloco }}</p>}
    <nm-pnav base="/acharyas-of-our-house/" [i]="i()" [n]="c.ha().length" [labels]="[('hach.earlier' | transloco), ('hach.later' | transloco)]" />`,
})
export class HachPage {
  site = inject(SiteService);
  ha = input(0, { transform: num });
  tab = input(0, { transform: num });
  c = inject(ContentService);
  lines = lines;
  i = computed(() => Math.max(0, Math.min(this.ha(), this.c.ha().length - 1)));
  x = computed(() => this.c.ha()[this.i()]);
  /** His story: with the guru parampara's, or the one kept for our house ('acharya-<no>'). */
  private key = computed(() => HOUSE_STORIES[this.x().no!] ?? 'acharya-' + this.x().no);
  private title = translateSignal('life');
  texts = computed((): PersonText[] => { const l = this.c.stories()[this.key()]; return l ? [{ title: this.title(), lines: l, prose: true }] : []; });
  ref = computed((): StoryRef | null => (this.texts().length ? { key: this.key(), name: this.x().name, link: '/acharyas-of-our-house/' + this.i(), q: { tab: 1 }, img: this.pic() } : null));
  /** The portraits from the Thirumaligai's banner (B27), or his picture in the guru parampara. */
  pic = computed(() => {
    const k = HOUSE_STORIES[this.x().no!], p = k ? 'lin/' + k + '.jpg' : PORTRAITS.find(a => a.no === this.x().no)?.img;
    return p && IMG + p;
  });
  constructor() {
    this.c.loadStories();
    // His thaniyan is on this page, so on his day the Azhwars may follow on Home.
    const today = inject(TodayStore);
    effect(() => { const i = this.i(); untracked(() => today.recite(i)); });
  }
}
