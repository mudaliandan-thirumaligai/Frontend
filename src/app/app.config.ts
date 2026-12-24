import { ApplicationConfig, Injectable, inject, isDevMode, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideTransloco, Translation, TranslocoLoader } from '@jsverse/transloco';

import { routes } from './app.routes';
import { LanguageService } from './shared/services/language.service';
import { VisitCounter } from './shared/services/visit-counter.service';
import { siteTransition } from './site/motion';

@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  private http = inject(HttpClient);

  getTranslation(lang: string) {
    const t = this.http.get<Translation>(`i18n/${lang}.json`);
    // Tamil files ('ta', 'home/ta', ...): a "[TA] " placeholder is not Tamil yet, so drop it and
    // the missing handler shows the English (D19). The files keep the marker for the translators.
    return lang === 'ta' || lang.endsWith('/ta') ? t.pipe(map(dropPlaceholders)) : t;
  }
}

function dropPlaceholders(t: Translation): Translation {
  const out: Translation = {};
  for (const [k, v] of Object.entries(t)) {
    if (typeof v === 'string') { if (!v.startsWith('[TA] ')) out[k] = v; }
    else out[k] = v && typeof v === 'object' ? dropPlaceholders(v as Translation) : v;
  }
  return out;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: siteTransition })),
    provideTransloco({
      config: {
        availableLangs: ['en', 'ta'],
        defaultLang: 'en',
        fallbackLang: 'en',
        missingHandler: { useFallbackTranslation: true },
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
    provideAppInitializer(() => {
      inject(LanguageService);
      inject(VisitCounter);
    }),
  ]
};
