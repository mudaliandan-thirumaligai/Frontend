import { LocalizedText } from '../../shared/i18n/localized';
import { Errors } from '../ui/form';
import { T } from './admin-text';

/** Both sides of a text, as the form holds it. */
export interface Two { en: string; ta: string }

/** A stored text as the form holds it. A plain string (not migrated) is English. */
export const two = (v: LocalizedText | string | null | undefined): Two => (typeof v === 'string' ? { en: v, ta: '' } : { en: v?.en ?? '', ta: v?.ta ?? '' });
/** One text to match, search or sort by: the English, else the Tamil. */
export const text = (v: LocalizedText | string | null | undefined) => { const t = two(v); return t.en.trim() || t.ta.trim(); };
/** Both languages in one text, to search in. */
export const words = (v: LocalizedText | string | null | undefined) => { const t = two(v); return `${t.en} ${t.ta}`; };
/** Tamil that is still the migration placeholder "[TA] …" counts as not added yet. */
export const realTa = (s: string) => !!s.trim() && !s.startsWith('[TA] ');
/** What is written in the boxes: the English, else the Tamil. A "[TA] " placeholder is not Tamil (its box shows empty). */
export const typed = (v: Two) => v.en.trim() || (realTa(v.ta) ? v.ta.trim() : '');
/** What one field sends. null when nothing real is left (an empty box beside a "[TA] " placeholder): that clears an optional field. */
export function pack(cur: Two): Two | null {
  const v = { en: cur.en.trim(), ta: cur.ta.trim() };
  return v.en || realTa(v.ta) ? v : null;
}
/** Whether a field would send something other than what is stored. */
export const changed = (cur: Two, was: Two) => { const a = pack(cur), b = pack(was); return a?.en !== b?.en || a?.ta !== b?.ta; };

/**
 * The languages still to be written. Everything new needs both. An older entry (`was`) that never had
 * one of them may stay so, and shows "Tamil missing" in its list; what it has may not be emptied.
 */
export function gaps(cur: Two, was: Two | null, required = true): ('en' | 'ta')[] {
  const has = (v: Two) => ({ en: !!v.en.trim(), ta: realTa(v.ta) }), now = has(cur), old = was && has(was);
  if (!now.en && !now.ta) return required && !(old && !old.en && !old.ta) ? ['en', 'ta'] : [];
  return (['en', 'ta'] as const).filter(l => !now[l] && !(old && !old[l] && old[l === 'en' ? 'ta' : 'en']));
}
/** The problems of one ad-text, under its key and its key + "Ta". `say` is shown when both boxes are empty. */
export function langErrors(t: T, key: string, cur: Two, was: Two | null, say: string, required = true): Errors {
  const g = gaps(cur, was, required);
  return { [key]: g.length === 2 ? say : g.includes('en') ? t('entry.needEn') : undefined, [key + 'Ta']: g.includes('ta') ? t('entry.needTa') : undefined };
}
/** Whether an entry still misses a language in one of these texts. An empty text misses nothing. */
export const halfDone = (l: 'en' | 'ta', list: (LocalizedText | string | null | undefined)[]) => list.some(x => { const v = two(x); return !!typed(v) && !(l === 'en' ? v.en.trim() : realTa(v.ta)); });
/** The Tamil an earlier entry has for this English text, or ''. */
export const taOf = (en: string, list: (LocalizedText | string | null | undefined)[]) => { const k = en.trim(); return (k && list.map(two).find(v => v.en.trim() === k && realTa(v.ta))?.ta.trim()) || ''; };
/** Fills in the Tamil box, while it is empty, when an earlier entry has it. */
export const withTa = (v: Two, list: (LocalizedText | string | null | undefined)[]): Two => (realTa(v.ta) ? v : { en: v.en, ta: taOf(v.en, list) || v.ta });
