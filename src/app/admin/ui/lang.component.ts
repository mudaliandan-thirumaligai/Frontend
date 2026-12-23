import { Component, WritableSignal, computed, input, model, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Mode, Two, missing, realTa } from '../data/lang';
import { FieldComponent } from './field.component';

let n = 0;
/** "This entry is in: English / தமிழ் / Both". With `saved`, says which languages the stored entry has. */
@Component({
  selector: 'ad-lang-pick',
  imports: [TranslocoPipe],
  host: { style: 'display:block' },
  template: `
    <div class="col" style="gap:6px">
      <span class="lab" [id]="id">{{ 'admin.entry.isIn' | transloco }}</span>
      <div class="pick" role="group" [attr.aria-labelledby]="id" [attr.aria-describedby]="id + '-n'">
        <button type="button" lang="en" [attr.aria-pressed]="value() === 'en'" (click)="value.set('en')">English</button>
        <button type="button" lang="ta" [attr.aria-pressed]="value() === 'ta'" (click)="value.set('ta')">தமிழ்</button>
        <button type="button" [attr.aria-pressed]="value() === 'both'" (click)="value.set('both')">{{ 'admin.entry.both' | transloco }}</button>
      </div>
      <span class="hint" [id]="id + '-n'">{{ 'admin.entry.' + note() | transloco }}</span>
    </div>`,
})
export class LangPickComponent {
  id = 'ad-lp' + ++n;
  value = model<Mode>('en');
  /** The languages of the stored entry; empty for a new one. */
  saved = input<Mode | ''>('');
  note = computed(() => (this.saved() ? 'saved.' + this.saved() : 'bothHint'));
}

/** A text field in the languages of the picker: one box, or in Both two boxes ("Name · English", "Name · தமிழ்"). */
@Component({
  selector: 'ad-text',
  imports: [FieldComponent, TranslocoPipe],
  host: { style: 'display:contents', '[attr.data-k]': 'key() || null' },
  template: `
    @if (mode() !== 'ta') {
      <ad-field [label]="mode() === 'both' ? label() + ' · English' : label()" lang="en" [value]="value().en" (valueChange)="set('en', $event)" [area]="area()" [optional]="optional()" [options]="options()" [error]="error()" [hint]="hint()" />
    }
    @if (mode() !== 'en') {
      <ad-field [label]="mode() === 'both' ? label() + ' · தமிழ்' : label()" lang="ta" [value]="shownTa()" (valueChange)="set('ta', $event)" [area]="area()" [optional]="optional()" [error]="mode() === 'ta' ? error() : ''" [hint]="mode() === 'ta' ? hint() : ''" [placeholder]="mode() === 'both' ? ('admin.entry.notAdded' | transloco) : ''" />
    }`,
})
export class TextComponent {
  label = input.required<string>();
  /** The field's name, for Nudge to find its boxes. */
  key = input('');
  mode = input.required<Mode>();
  value = model.required<Two>();
  area = input(false);
  optional = input(false);
  error = input<string | undefined>('');
  hint = input('');
  /** Suggestions for the English box. */
  options = input<string[]>([]);
  /** A "[TA] " placeholder shows as an empty box ("Not added yet"); it is kept until something is typed. */
  shownTa = computed(() => (this.value().ta.startsWith('[TA] ') ? '' : this.value().ta));
  set(side: 'en' | 'ta', v: string) { this.value.set({ ...this.value(), [side]: v }); }
}

/**
 * Asks once, on Save, to write the other language too (the user's choice: a nudge, not a block).
 * The picker turns to Both and the cursor goes to the box to fill; the next Save saves.
 */
export class Nudge {
  /** The language asked for, '' when not asking. */
  readonly need = signal<'' | 'en' | 'ta'>('');
  /** Asking for a new entry: "Add the Tamil too?" */
  readonly fresh = signal(false);
  /** The stored entry has real text in the language asked for: the button says "Keep the old …". */
  readonly old = signal(false);
  /** What "Save without …" (or "Keep the old …") does. */
  save: () => void = () => {};

  /** Call before saving, with each field as [now, stored] by its ad-text key. Returns the key it asks about; '' means save now. */
  ask(mode: WritableSignal<Mode>, fields: Record<string, [Two, Two]>, save: () => void): string {
    if (this.need()) return '';
    for (const [k, [cur, was]] of Object.entries(fields)) {
      const l = missing(mode(), cur, was);
      if (!l) continue;
      this.need.set(l);
      this.fresh.set(!was.en.trim() && !was.ta.trim());
      this.old.set(l === 'ta' ? realTa(was.ta) : !!was.en.trim());
      this.save = save;
      mode.set('both');
      setTimeout(() => setTimeout(() => {
        const box = document.querySelector(`.nms.ad ad-text[data-k="${k}"] :is(input,textarea)[lang="${l}"]`) as HTMLElement | null;
        box?.scrollIntoView({ block: 'center' });
        box?.focus();
      }));
      return k;
    }
    return '';
  }
  reset() { this.need.set(''); }
}

/** The note of a Nudge, above the Save button, with "Save without Tamil" (or English). */
@Component({
  selector: 'ad-nudge',
  imports: [TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    @if (n().need(); as l) {
      <div class="card col" role="status" style="gap:8px">
        <b>{{ 'admin.entry.' + (n().fresh() ? 'addToo.' : 'updateToo.') + l | transloco }}</b>
        <button class="btn sec" type="button" [disabled]="busy()" (click)="n().save()">{{ 'admin.entry.' + (n().old() ? 'keepOld.' : 'without.') + l | transloco }}</button>
      </div>
    }`,
})
export class NudgeComponent {
  n = input.required<Nudge>();
  busy = input<unknown>(false);
}
