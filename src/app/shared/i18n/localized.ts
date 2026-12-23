import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '../services/language.service';

export type Lang = 'en' | 'ta';

/** A text the API sends in both languages (D9): either side may be missing. */
export interface LocalizedText { en?: string; ta?: string }

/** The text to show, and the language it is actually in. */
export interface Picked { text: string; lang: Lang; fallback: boolean }

/**
 * Pick the reader's language, else the other one (D14, D15).
 * A plain string (data not yet migrated) is treated as English.
 */
export function pick(v: LocalizedText | string | null | undefined, want: Lang): Picked {
  if (v == null) return { text: '', lang: want, fallback: false };
  if (typeof v === 'string') return { text: v, lang: 'en', fallback: want !== 'en' };
  const other: Lang = want === 'en' ? 'ta' : 'en';
  if (has(v[want])) return { text: v[want]!, lang: want, fallback: false };
  if (has(v[other])) return { text: v[other]!, lang: other, fallback: true };
  return { text: '', lang: want, fallback: false };
}

/** Real text: not blank, and not the migration's "[TA] <english>" placeholder (D13; user 2026-12-23: readers never see it). */
const has = (s?: string) => !!s?.trim() && !s.startsWith('[TA] ');

/** `{{ item.name | localized }}`: the text in the reader's language, or the fallback. */
@Pipe({ name: 'localized', pure: false })
export class LocalizedPipe implements PipeTransform {
  private language = inject(LanguageService);
  transform(v: LocalizedText | string | null | undefined): string {
    return pick(v, this.language.lang()).text;
  }
}
