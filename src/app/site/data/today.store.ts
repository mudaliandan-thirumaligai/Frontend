import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { DayType } from '../site.service';
import { CONTENT_EN } from './content.en';
import { todayYmd } from './events.store';
import { LocalizedText, pick } from '../../shared/i18n/localized';
import { LanguageService } from '../../shared/services/language.service';

interface Name { en: string; ta: string }
/** An Acharya of our house by his number in HA, or one of the guru parampara by his name in PT. */
interface Acharya { list: 'house' | 'pothu'; id: string; name: LocalizedText }
/** The part of GET /today the site uses. */
interface Today { date: string; kind: DayType; tamil: { month: Name; day: number; star: Name }; thirunakshatrams: Acharya[] }

/** An Acharya whose thirunakshatram it is, with the pages about him. */
export interface Star { name: LocalizedText; house: boolean; thaniyan: string; about?: string }

function toStar(a: Acharya): Star {
  // Matched on the English list: the ids are English. HA is HT oldest first.
  const house = a.list === 'house', i = house ? CONTENT_EN.HT.slice().reverse().findIndex(x => x.no === a.id) : CONTENT_EN.PT.findIndex(x => x.name === a.id);
  return { name: a.name, house, thaniyan: i < 0 ? '/prayers' : `/prayers/${house ? 'h' : 'p'}/${i}`, about: house && i >= 0 ? '/acharyas-of-our-house/' + i : undefined };
}

const SAVED = 'nms_today';
function readSaved(): Today | null {
  try { const v = JSON.parse(localStorage.getItem(SAVED) || 'null'); return v?.date === todayYmd() ? v : null; } catch { return null; }
}

/** What the backend says about today. What it said earlier today shows at once; without an answer it is a normal day. */
@Injectable({ providedIn: 'root' })
export class TodayStore {
  private info = signal(readSaved());
  private lang = inject(LanguageService).lang;
  readonly kind = computed<DayType>(() => this.info()?.kind ?? 'norm');
  /** "Margazhi 7 · Rohini" */
  readonly tamil = computed(() => { const t = this.info()?.tamil; return t ? `${pick(t.month, this.lang()).text} ${t.day} · ${pick(t.star, this.lang()).text}` : ''; });
  readonly stars = computed(() => (this.info()?.thirunakshatrams ?? []).map(toStar));

  constructor() {
    inject(HttpClient).get<Today>(environment.apiUrl + '/today', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: t => { this.info.set(t); try { localStorage.setItem(SAVED, JSON.stringify(t)); } catch { /* storage full or blocked */ } },
      error: () => { /* a normal day */ },
    });
  }
}
