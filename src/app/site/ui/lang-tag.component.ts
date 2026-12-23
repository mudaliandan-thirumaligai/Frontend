import { Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '../../shared/services/language.service';
import { LocalizedText, pick } from '../../shared/i18n/localized';

/**
 * The "In Tamil" label (mock-up 2B): shown only when the entry is not in the
 * reader's language and the other language is shown instead (D14, D15).
 */
@Component({
  selector: 'nm-lang-tag',
  template: `@if (shown(); as p) {
    @if (p.fallback) {
      @if (p.lang === 'ta') { <span class="tag t-t">In Tamil</span> }
      @else { <span class="tag t-t" lang="ta">ஆங்கிலத்தில்</span> }
    }
  }`,
})
export class LangTagComponent {
  private language = inject(LanguageService);
  of = input<LocalizedText | string | null | undefined>();
  shown = computed(() => pick(this.of(), this.language.lang()));
}
