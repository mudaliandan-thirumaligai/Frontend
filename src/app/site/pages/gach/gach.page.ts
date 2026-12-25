import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { CONTENT_EN } from '../../data/content.en';
import { ContentService } from '../../data/content.service';
import { StoryRef } from '../../data/story-progress';
import { GA_PT, HOUSE_STORIES, IMG, MUD_GA, lastWord, lines, num } from '../../data/site';
import { PnavComponent } from '../../ui/pnav.component';
import { PersonComponent, PersonText } from '../../ui/person.component';
import { TranslocoPipe, provideTranslocoScope, translateSignal } from '@jsverse/transloco';

/** The temples whose history belongs to an Acharya's story. */
const TEMPLES: Record<string, string> = { 'ac-mudaliandan': 'temple-pachai', 'ac-annavilappan': 'temple-singaperumal' };
/** One Acharya of the guru parampara: his facts and thaniyan; ?tab=1 (Read more) opens his story, his temple's history and his Vaazhi Thirunaamam below. /aacharyas/:ga */
@Component({
  selector: 'nm-gach-page',
  imports: [RouterLink, PnavComponent, PersonComponent, TranslocoPipe],
  providers: [provideTranslocoScope('gach')],
  host: { style: 'display:contents' },
  template: `
    <div><div class="eyebrow"><span>{{ 'gach.parampara' | transloco }}</span><span>{{ 'gach.count' | transloco: { i: i() + 1, n: c.ga().length } }}</span></div><h1 class="h1" tabindex="-1">{{ a().name }}</h1></div>
    <nm-person [verse]="verse()" [meta]="'gach.thaniyan' | transloco" [label]="'gach.thaniyan' | transloco" [texts]="texts()" [more]="tab() === 1" [ref]="ref()">
      <div facts class="card" style="display:flex;gap:12px;align-items:center"><span class="thumb" [style.width.px]="site.desktop() ? 140 : 64" [style.height.px]="site.desktop() ? 150 : 80"><img [src]="IMG + 'lin/' + a().key + '.jpg'" [alt]="a().name"></span><dl class="kv" style="flex:1;border:0;padding:0"><div><dt>{{ 'gach.lived' | transloco }}</dt><dd>{{ a().lived }}</dd></div>@if (a().place) {<div><dt>{{ 'gach.bornIn' | transloco }}</dt><dd>{{ a().place }}</dd></div>}@if (a().star) {<div><dt>{{ 'gach.star' | transloco }}</dt><dd>{{ a().star }}</dd></div>}</dl></div>
      <ng-container end>@if (mud()) {<div class="today hi" style="flex:none"><div class="eyebrow"><span class="tag t-t">{{ 'gach.houseBegins' | transloco }}</span></div><p style="font-size:16px">{{ 'gach.firstAcharya' | transloco }}</p><a class="btn kum" style="margin-top:6px" routerLink="/acharyas-of-our-house">{{ 'gach.houseAcharyas' | transloco }}</a></div>}</ng-container>
    </nm-person>
    <nm-pnav base="/aacharyas/" [i]="i()" [n]="c.ga().length" />`,
})
export class GachPage {
  site = inject(SiteService);
  ga = input(0, { transform: num });
  tab = input(0, { transform: num });
  c = inject(ContentService);
  IMG = IMG;
  i = computed(() => Math.max(0, Math.min(this.ga(), this.c.ga().length - 1)));
  a = computed(() => this.c.ga()[this.i()]);
  private words = translateSignal(['story', 'vaazhi', 'temple-pachai', 'temple-singaperumal']);
  /** Everything under Read more: his story, his temple's history, his Vaazhi Thirunaamam. */
  texts = computed((): PersonText[] => {
    const [story, vaazhi, pachai, singaperumal] = this.words(), st = this.c.stories(), temple = TEMPLES[this.a().key], v = this.c.vt()[this.vi()];
    return [
      { title: story, lines: st[this.a().key] ?? [this.a().about], prose: true },
      ...(temple && st[temple] ? [{ title: temple === 'temple-pachai' ? pachai : singaperumal, lines: st[temple], prose: true }] : []),
      ...(v?.text ? [{ title: vaazhi, lines: lines(v.text), prose: false }] : []),
    ];
  });
  mud = computed(() => this.i() === MUD_GA);
  /** So the story opens where it was left (only the full story, once it has loaded). */
  ref = computed((): StoryRef | null => this.c.stories()[this.a().key]
    ? { key: this.a().key, name: this.a().name, link: '/aacharyas/' + this.i(), q: { tab: 1 }, img: IMG + 'lin/' + this.a().key + '.jpg' }
    : null);
  constructor() { this.c.loadStories(); }

  /** His prayers, matched by the last word of his English name, so it works in every language. */
  private k = computed(() => lastWord(CONTENT_EN.GA[this.i()].name));
  pi = computed(() => GA_PT[this.i()]);
  hi = computed(() => this.c.ha().findIndex(x => HOUSE_STORIES[x.no!] === this.a().key));
  /** His thaniyan, from the Pothu Thaniyans or our house's list. */
  verse = computed(() => { const t = (this.c.pt()[this.pi()] ?? this.c.ha()[this.hi()])?.text; return t ? lines(t) : []; });
  vi = computed(() => CONTENT_EN.VT.findIndex(x => (x.name + ' ' + x.alias).toLowerCase().includes(this.k())));
}
