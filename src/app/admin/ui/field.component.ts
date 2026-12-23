import { Component, input, model } from '@angular/core';

let n = 0;
/** A labelled text field: <ad-field label="Name" [(value)]="name" [error]="err()['name']" />. Works with signals. */
@Component({
  selector: 'ad-field',
  host: { style: 'display:block;min-width:0' },
  template: `
    <div class="field" [class.bad]="error()">
      <label [for]="id">{{ label() }}@if (optional()) { <span class="hint">(if you know it)</span> }</label>
      @if (area()) {
        <textarea [id]="id" [value]="value()" (input)="set($event)" [attr.aria-invalid]="error() ? true : null" [attr.aria-describedby]="note() ? id + '-n' : null"></textarea>
      } @else {
        <input [id]="id" [type]="type()" [value]="value()" (input)="set($event)" [autocomplete]="autocomplete()" [attr.inputmode]="inputmode() || null" [attr.min]="min() || null" [attr.max]="max() || null" [attr.list]="options().length ? id + '-l' : null" [attr.aria-invalid]="error() ? true : null" [attr.aria-describedby]="note() ? id + '-n' : null">
        @if (options().length) { <datalist [id]="id + '-l'">@for (o of options(); track o) { <option [value]="o"></option> }</datalist> }
      }
      @if (note()) { <span [id]="id + '-n'" [class]="error() ? 'err' : 'hint'">{{ note() }}</span> }
    </div>`,
})
export class FieldComponent {
  id = 'ad-f' + ++n;
  label = input.required<string>();
  value = model('');
  type = input('text');
  error = input<string | undefined>('');
  hint = input('');
  optional = input(false);
  area = input(false);
  autocomplete = input<any>('off');
  inputmode = input('');
  min = input('');
  max = input('');
  /** Suggestions while typing. */
  options = input<string[]>([]);
  note = () => this.error() || this.hint();
  set(e: Event) { this.value.set((e.target as HTMLInputElement).value); }
}
