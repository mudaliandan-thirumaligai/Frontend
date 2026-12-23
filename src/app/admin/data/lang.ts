import { LocalizedText } from '../../shared/i18n/localized';

/** The languages an entry is written in (D16, mock-up section 3). */
export type Mode = 'en' | 'ta' | 'both';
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
/** The picker for an entry from what is stored: both languages, only Tamil, else English. */
export function modeOf(list: Two[]): Mode {
  const en = list.some(v => v.en.trim()), ta = list.some(v => realTa(v.ta));
  return en && ta ? 'both' : ta ? 'ta' : 'en';
}
/** What was typed in the boxes shown, to see whether a field is filled in. A "[TA] " placeholder is not Tamil (its box shows empty). */
export const typed = (m: Mode, v: Two) => { const ta = realTa(v.ta) ? v.ta.trim() : ''; return m === 'en' ? v.en.trim() : m === 'ta' ? ta : v.en.trim() || ta; };
/**
 * What one field sends (an update replaces the whole object): each side from `cur`. A side hidden by the picker
 * is still sent from `cur`: untouched it equals `was`, and text typed there before switching (in Both) is kept.
 * null when nothing real is left (an empty box beside a "[TA] " placeholder): that clears an optional field.
 */
export function pack(_m: Mode, cur: Two, _was: Two): Two | null {
  const v = { en: cur.en.trim(), ta: cur.ta.trim() };
  return v.en || realTa(v.ta) ? v : null;
}
/** Whether a field would send something other than what is stored. */
export const changed = (m: Mode, cur: Two, was: Two) => { const a = pack(m, cur, was), b = pack('both', was, was); return a?.en !== b?.en || a?.ta !== b?.ta; };
/**
 * The language to ask for before saving: one side now has new text while the other is empty,
 * a "[TA] " placeholder, or as it was. '' when there is nothing to ask.
 */
export function missing(m: Mode, cur: Two, was: Two): '' | 'en' | 'ta' {
  const p = pack(m, cur, was) ?? two(''), w = { en: was.en.trim(), ta: was.ta.trim() };
  const en = p.en !== w.en, ta = p.ta !== w.ta;
  return en && !ta && p.en ? 'ta' : ta && !en && realTa(p.ta) ? 'en' : '';
}
