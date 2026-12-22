import { Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

type Lang = 'en' | 'ta';

@Injectable({ providedIn: 'root' })

export class LanguageService {
  lang = signal<Lang>('en');

  constructor(private transloco: TranslocoService) {
    const savedLang = localStorage.getItem('lang');
    this.setLang(savedLang === 'ta' ? 'ta' : 'en');
  }

  setLang(lang: Lang) {
    this.lang.set(lang);
    this.transloco.setActiveLang(lang);
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
  }
}
