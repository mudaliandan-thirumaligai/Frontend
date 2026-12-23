import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';

/**
 * The prototype's pnav: Previous / Next in a two-column row.
 * base is the path without the index, e.g. '/azhwars/'; Previous and Next replace the
 * history entry (as data-set did), so Back still leaves the page.
 */
@Component({
  selector: 'nm-pnav',
  imports: [IconComponent, RouterLink],
  host: { style: 'display:contents' },
  template: `
    <div class="g2">
      @if (prevPart()) {
        <button class="btn sec" (click)="part.emit(-1)"><nm-icon name="back" />{{ labels()[0] }}</button>
      } @else if (i() > 0) {
        <a class="btn sec" [routerLink]="base() + (i() - 1)" [queryParams]="q()" replaceUrl><nm-icon name="back" />{{ labels()[0] }}</a>
      } @else {
        <button class="btn sec" disabled style="opacity:.4"><nm-icon name="back" />{{ labels()[0] }}</button>
      }
      @if (nextPart()) {
        <button class="btn sec" (click)="part.emit(1)">{{ labels()[1] }}<nm-icon name="fwd" /></button>
      } @else if (i() < n() - 1) {
        <a class="btn sec" [routerLink]="base() + (i() + 1)" [queryParams]="q()" replaceUrl>{{ labels()[1] }}<nm-icon name="fwd" /></a>
      } @else {
        <button class="btn sec" disabled style="opacity:.4">{{ labels()[1] }}<nm-icon name="fwd" /></button>
      }
    </div>`,
})
export class PnavComponent {
  base = input.required<string>();
  i = input.required<number>();
  n = input.required<number>();
  labels = input<[string, string]>(['Previous', 'Next']);
  /** Query params to keep (for example the open tab). */
  q = input<Record<string, unknown> | null>(null);
  /** When the page shows a long verse in parts: Previous / Next move through the parts first (emits -1 or 1). */
  prevPart = input(false);
  nextPart = input(false);
  part = output<number>();
}
