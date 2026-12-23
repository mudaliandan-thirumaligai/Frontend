import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/** The step line of a phone form: "Step 2 of 4: When". */
@Component({
  imports: [TranslocoPipe],
  selector: 'ad-steps',
  host: { style: 'display:block' },
  template: `<div class="steps" aria-hidden="true">@for (s of names(); track s) { <i [class.d]="$index <= step()"></i> }</div><span class="stepn">{{ 'admin.form.step' | transloco:{ step: step() + 1, total: names().length, name: names()[step()] } }}</span>`,
})
export class StepsComponent { names = input.required<string[]>(); step = input.required<number>(); }
