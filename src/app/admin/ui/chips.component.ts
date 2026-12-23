import { Component, input, model } from '@angular/core';

let n = 0;
/** Pick one by tapping: <ad-chips label="Which one?" [options]="[['a','First'],['b','Second']]" [(value)]="v" />. */
@Component({
  selector: 'ad-chips',
  host: { style: 'display:block' },
  template: `
    <div class="col" style="gap:6px">
      <span class="lab" [id]="id">{{ label() }}</span>
      <div class="chips" [class.bad]="error()" role="group" [attr.aria-labelledby]="id" [attr.aria-describedby]="error() ? id + '-n' : null">
        @for (o of options(); track o[0]) { <button type="button" [attr.aria-pressed]="value() === o[0]" (click)="value.set(o[0])">{{ o[1] }}</button> }
      </div>
      @if (error()) { <span class="err" [id]="id + '-n'">{{ error() }}</span> }
    </div>`,
})
export class ChipsComponent {
  id = 'ad-c' + ++n;
  label = input.required<string>();
  options = input.required<(readonly [string, string])[]>();
  value = model('');
  error = input<string | undefined>('');
}
