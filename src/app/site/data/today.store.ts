import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { DayType } from '../site.service';
import { CONTENT_EN } from './content.en';
import { todayYmd } from './events.store';
import { LocalizedText, pick } from '../../shared/i18n/localized';
import { LanguageService } from '../../shared/services/language.service';
import { IMG, PORTRAITS } from './site';
import { THOUGHTS, Thought } from './thoughts';

interface Name { en: string; ta: string }
/** An Acharya of our house by his number in HA, or one of the guru parampara by his name in PT. */
interface Acharya { list: 'house' | 'pothu'; id: string; name: LocalizedText }
/** An Azhwar (by his key in AZ) or one of the guru parampara (by his name in PT) whose star is today, in any month (B32). */
interface Monthly { list: 'azhwar' | 'pothu'; id: string; name: LocalizedText; yearly: boolean }
/** The part of GET /today the site uses. */
interface Today { date: string; kind: DayType; tamil: { month: Name; day: number; star: Name }; thirunakshatrams: Acharya[]; monthly?: Monthly[] }

/** An Acharya whose thirunakshatram it is, with the pages about him. */
export interface Star { name: LocalizedText; house: boolean; thaniyan: string; about?: string }

function toStar(a: Acharya): Star {
  // Matched on the English list: the ids are English. HA is HT oldest first.
  const house = a.list === 'house', i = house ? CONTENT_EN.HT.slice().reverse().findIndex(x => x.no === a.id) : CONTENT_EN.PT.findIndex(x => x.name === a.id);
  return { name: a.name, house, thaniyan: i < 0 ? '/prayers' : `/prayers/${house ? 'h' : 'p'}/${i}`, about: house && i >= 0 ? '/acharyas-of-our-house/' + i : undefined };
}

/** A monthly thirunakshatram, with where to recite his thaniyan and read his story. */
export interface StarDay { name: LocalizedText; img?: string; thaniyan: string; tq?: Record<string, number>; story?: string; sq?: Record<string, number>; thought?: Thought }

/** The last word of an Acharya's name, as the Acharya page matches him to his prayers. */
const lastWord = (n: string) => n.replace(/\(.*\)/, '').trim().split(' ').pop()!.toLowerCase();

function toDay(m: Monthly): StarDay {
  if (m.list === 'azhwar') {
    const i = CONTENT_EN.AZ.findIndex(a => a.key === m.id);
    if (i < 0) return { name: m.name, thaniyan: '/azhwars' };
    return { name: m.name, img: IMG + 'lin/az-' + m.id + '.jpg', thaniyan: '/azhwars/' + i, tq: { tab: 2 }, story: '/azhwars/' + i, sq: { tab: 1 }, thought: THOUGHTS['az-' + m.id] };
  }
  const p = CONTENT_EN.PT.findIndex(x => x.name === m.id);
  const pt = p < 0 ? '' : (CONTENT_EN.PT[p].name + ' ' + (CONTENT_EN.PT[p].alias ?? '')).toLowerCase();
  const g = pt ? CONTENT_EN.GA.findIndex(a => pt.includes(lastWord(a.name))) : -1;
  return {
    name: m.name, thaniyan: p < 0 ? '/prayers' : '/prayers/p/' + p,
    ...(g < 0 ? {} : { img: IMG + 'lin/' + CONTENT_EN.GA[g].key + '.jpg', story: '/aacharyas/' + g, sq: { tab: 1 }, thought: THOUGHTS[CONTENT_EN.GA[g].key] }),
  };
}

/** An Acharya of our house on his yearly day, the same way. */
function houseDay(a: Acharya): StarDay {
  const s = toStar(a), img = PORTRAITS.find(p => p.no === a.id)?.img;
  return { name: a.name, thaniyan: s.thaniyan, story: s.about, img: img && IMG + img };
}

type Stars = { thirunakshatrams: Acharya[]; monthly?: Monthly[] } | null | undefined;
export type RankedStar = StarDay & { yearly: boolean; house: boolean };
/** Everyone whose star it is, the most important first: our house, then the other yearly thirunakshatrams, then the monthly ones, those with a story first. */
export function rankedStars(t: Stars): RankedStar[] {
  return [
    ...(t?.thirunakshatrams ?? []).filter(a => a.list === 'house').map(a => ({ ...houseDay(a), yearly: true, house: true })),
    ...(t?.monthly ?? []).map(m => ({ ...toDay(m), yearly: m.yearly, house: false })).sort((a, b) => +b.yearly - +a.yearly || +!!b.story - +!!a.story),
  ];
}
/** The one a day is about. */
export const mainStar = (t: Stars): RankedStar | undefined => rankedStars(t)[0];
/** One day of GET /today/coming. */
export interface ComingDay { date: string; thirunakshatrams: Acharya[]; monthly: Monthly[] }

const SAVED = 'nms_today';
function readSaved(): Today | null {
  try { const v = JSON.parse(localStorage.getItem(SAVED) || 'null'); return v?.date === todayYmd() ? v : null; } catch { return null; }
}

/** The house thaniyans opened today on this device, by their page. */
const RECITED = 'nms_recited';
function readRecited(): string[] {
  try { const v = JSON.parse(localStorage.getItem(RECITED) || 'null'); return v?.day === todayYmd() && Array.isArray(v.pages) ? v.pages : []; } catch { return []; }
}

/** What the backend says about today. What it said earlier today shows at once; without an answer it is a normal day. */
@Injectable({ providedIn: 'root' })
export class TodayStore {
  private info = signal(readSaved());
  /** The backend has answered since the page opened. */
  readonly fresh = signal(false);
  private lang = inject(LanguageService).lang;
  readonly kind = computed<DayType>(() => this.info()?.kind ?? 'norm');
  /** "Margazhi 7 · Rohini" */
  readonly tamil = computed(() => { const t = this.info()?.tamil; return t ? `${pick(t.month, this.lang()).text} ${t.day} · ${pick(t.star, this.lang()).text}` : ''; });
  readonly stars = computed(() => (this.info()?.thirunakshatrams ?? []).map(toStar));
  private recited = signal(readRecited());
  /** Whose star it is, for Home: an Acharya of our house is first until his thaniyan has been opened; then the Azhwars and the others come. */
  readonly ranked = computed(() => {
    const all = rankedStars(this.info()), left = all.filter(s => !(s.house && this.recited().includes(s.thaniyan)));
    return left.length ? left : all;
  });

  /** The one the opening card is about. */
  readonly main = computed(() => mainStar(this.info()));

  /** A house thaniyan was opened, by its page ('/prayers/h/3'). */
  recite(page: string) {
    if (this.recited().includes(page)) return;
    this.recited.update(p => [...p, page]);
    try { localStorage.setItem(RECITED, JSON.stringify({ day: todayYmd(), pages: this.recited() })); } catch { /* storage full or blocked */ }
  }

  constructor() {
    inject(HttpClient).get<Today>(environment.apiUrl + '/today', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: t => { this.info.set(t); this.fresh.set(true); try { localStorage.setItem(SAVED, JSON.stringify(t)); } catch { /* storage full or blocked */ } },
      error: () => { /* a normal day */ },
    });
  }
}
