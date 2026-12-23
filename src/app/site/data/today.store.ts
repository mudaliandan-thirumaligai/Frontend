import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { DayType } from '../site.service';
import { HA, PT } from './content';
import { todayYmd } from './events.store';

interface Name { en: string; ta: string }
/** An Acharya of our house by his number in HA, or one of the guru parampara by his name in PT. */
interface Acharya { list: 'house' | 'pothu'; id: string; name: string }
/** The part of GET /today the site uses. */
interface Today { date: string; kind: DayType; tamil: { month: Name; day: number; star: Name }; thirunakshatrams: Acharya[] }

/** An Acharya whose thirunakshatram it is, with the pages about him. */
export interface Star { name: string; house: boolean; thaniyan: string; about?: string }

function toStar(a: Acharya): Star {
  const house = a.list === 'house', i = house ? HA.findIndex(x => x[0] === a.id) : PT.findIndex(x => x[0] === a.id);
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
  readonly kind = computed<DayType>(() => this.info()?.kind ?? 'norm');
  /** "Margazhi 7 · Rohini" */
  readonly tamil = computed(() => { const t = this.info()?.tamil; return t ? `${t.month.en} ${t.day} · ${t.star.en}` : ''; });
  readonly stars = computed(() => (this.info()?.thirunakshatrams ?? []).map(toStar));

  constructor() {
    inject(HttpClient).get<Today>(environment.apiUrl + '/today', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: t => { this.info.set(t); try { localStorage.setItem(SAVED, JSON.stringify(t)); } catch { /* storage full or blocked */ } },
      error: () => { /* a normal day */ },
    });
  }
}
