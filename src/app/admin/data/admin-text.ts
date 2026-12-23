import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { tamil } from './dates';
import { LanguageService } from '../../shared/services/language.service';
import { LocalizedText, pick } from '../../shared/i18n/localized';

export type T = (key: string, params?: Record<string, unknown>) => string;

/** Admin text made in TypeScript (templates use the transloco pipe). A computed() that calls t() runs again when the language, or its file, arrives. */
@Injectable({ providedIn: 'root' })
export class AdminText {
  private transloco = inject(TranslocoService);
  private changed = toSignal(this.transloco.events$);
  constructor() { this.transloco.langChanges$.subscribe(l => tamil.set(l === 'ta')); }
  /** The key without its "admin." prefix. */
  readonly t: T = (key, params) => { this.changed(); return this.transloco.translate<string>('admin.' + key, params); };
  private language = inject(LanguageService);
  /** A text from the backend in the admin's language, else the other one (templates use the localized pipe). */
  readonly loc = (v: LocalizedText | string | null | undefined) => pick(v, this.language.lang()).text;
}
