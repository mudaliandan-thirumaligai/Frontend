import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

/** The prototype's segTabs: one row of tabs. Writes ?tab= (0-based, removed for 0) without adding history; clears ?page=. */
@Component({
  selector: 'nm-tabs',
  host: { style: 'display:contents' },
  template: `
    <div class="seg" role="tablist" style="display:grid" [attr.aria-label]="label() || null">
      @for (n of names(); track $index) {
        <button role="tab" [attr.aria-selected]="$index === sel()" (click)="to($index)">{{ n }}</button>
      }
    </div>`,
})
export class SegTabsComponent {
  private router = inject(Router);
  names = input.required<string[]>();
  sel = input(0);
  label = input('');
  to(k: number) {
    this.router.navigate([], { queryParams: { tab: k || null, page: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
