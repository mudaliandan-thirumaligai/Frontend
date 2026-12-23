import { Component, input } from '@angular/core';

/** The step line of a phone form: "Step 2 of 4: When". */
@Component({
  selector: 'ad-steps',
  host: { style: 'display:block' },
  template: `<div class="steps" aria-hidden="true">@for (s of names(); track s) { <i [class.d]="$index <= step()"></i> }</div><span class="stepn">Step {{ step() + 1 }} of {{ names().length }}: {{ names()[step()] }}</span>`,
})
export class StepsComponent { names = input.required<string[]>(); step = input.required<number>(); }
