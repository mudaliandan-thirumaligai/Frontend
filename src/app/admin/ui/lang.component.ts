import { Component, computed, input, model } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Two } from '../data/lang';
import { Errors } from './form';
import { FieldComponent } from './field.component';

/** A text in both languages: two boxes, "Name · English" and "Name · தமிழ்". Side by side on a computer. */
@Component({
  selector: 'ad-text',
  imports: [FieldComponent, TranslocoPipe],
  host: { class: 'two' },
  template: `
    <ad-field [label]="label() + ' · English'" lang="en" [value]="value().en" (valueChange)="set('en', $event)" [area]="area()" [options]="options()" [error]="errs()[key()]" [hint]="hint()" />
    <ad-field [label]="label() + ' · தமிழ்'" lang="ta" [value]="shownTa()" (valueChange)="set('ta', $event)" [area]="area()" [error]="errs()[key() + 'Ta']" [placeholder]="value().en.trim() ? ('admin.entry.notAdded' | transloco) : ''" />`,
})
export class TextComponent {
  label = input.required<string>();
  /** The field's name in `errs`; the Tamil box has it with "Ta" (see langErrors). */
  key = input.required<string>();
  value = model.required<Two>();
  area = input(false);
  errs = input<Errors>({});
  hint = input('');
  /** Suggestions for the English box. */
  options = input<string[]>([]);
  /** A "[TA] " placeholder shows as an empty box ("Not added yet"); it is kept until something is typed. */
  shownTa = computed(() => (this.value().ta.startsWith('[TA] ') ? '' : this.value().ta));
  set(side: 'en' | 'ta', v: string) { this.value.set({ ...this.value(), [side]: v }); }
}
