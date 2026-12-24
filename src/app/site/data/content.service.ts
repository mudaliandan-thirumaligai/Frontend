import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { LanguageService } from '../../shared/services/language.service';
import { Content } from './content';
import { CONTENT_EN } from './content.en';

/** The Tamil value where there is one, else the English (D14). */
function fill<T>(en: T, ta: unknown): T {
  if (ta == null) return en;
  if (Array.isArray(en)) return en.map((x, i) => fill(x, (ta as unknown[])[i])) as T;
  if (en && typeof en === 'object') return Object.fromEntries(Object.entries(en).map(([k, v]) => [k, fill(v, (ta as Record<string, unknown>)[k])])) as T;
  // A "[TA] " placeholder is not Tamil yet: readers get the English (D19).
  if (typeof ta === 'string' && ta.startsWith('[TA] ')) return en;
  return ta as T;
}

/** The site content in the chosen language. English is bundled; Tamil loads the first time it is chosen, English shows meanwhile. */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private lang = inject(LanguageService).lang;
  private ta = signal<Content | null>(null);
  private loading = false;

  /** All of it, in the chosen language. */
  readonly data = computed(() => (this.lang() === 'ta' && this.ta()) || CONTENT_EN);
  readonly th = computed(() => this.data().TH);
  readonly ev = computed(() => this.data().EV);
  readonly type = computed(() => this.data().TYPE);
  readonly homes = computed(() => this.data().HOMES);
  readonly bank = computed(() => this.data().BANK);
  readonly ht = computed(() => this.data().HT);
  /** HT oldest first: Mudaliandan is 0. */
  readonly ha = computed(() => this.ht().slice().reverse());
  readonly pt = computed(() => this.data().PT);
  readonly vt = computed(() => this.data().VT);
  readonly az = computed(() => this.data().AZ);
  readonly ga = computed(() => this.data().GA);
  readonly year = computed(() => this.data().YEAR);
  readonly give = computed(() => this.data().GIVE);
  readonly swamy = computed(() => this.data().SWAMY);
  readonly paduka = computed(() => this.data().PADUKA);

  /** The full stories, by picture name; empty until a page calls loadStories(). */
  private storiesWanted = signal(false);
  private storiesEn = signal<Record<string, string[]>>({});
  private storiesTa = signal<Record<string, string[]>>({});
  readonly stories = computed(() => (this.lang() === 'ta' ? { ...this.storiesEn(), ...this.storiesTa() } : this.storiesEn()));
  loadStories() { this.storiesWanted.set(true); }

  /** A prayer list: h our house (oldest first), p Pothu Thaniyans, v Vaazhi Thirunaamam. */
  lib(k: 'h' | 'p' | 'v') { return k === 'h' ? this.ha() : k === 'p' ? this.pt() : this.vt(); }

  constructor() {
    effect(() => {
      if (!this.storiesWanted()) return;
      const offline = () => { /* the short text, or the English, shows */ };
      import('./stories.en').then(m => this.storiesEn.set(m.STORIES_EN)).catch(offline);
      if (this.lang() === 'ta') import('./stories.ta').then(m => this.storiesTa.set(m.STORIES_TA)).catch(offline);
    });
    effect(() => {
      if (this.lang() !== 'ta' || this.ta() || this.loading) return;
      this.loading = true;
      import('./content.ta')
        .then(m => this.ta.set(fill(CONTENT_EN, m.CONTENT_TA)))
        .catch(() => { /* stays English; tried again on the next switch to Tamil */ })
        .finally(() => (this.loading = false));
    });
  }
}
