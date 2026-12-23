import { Component, computed, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { Router } from '@angular/router';
import { IconComponent } from './icon.component';

/** Earlier / Page n of N / More (the prototype's pager); prev/next rename the buttons to match the list's order. Writes ?page= (0-based; param renames it, for two pagers on one screen) without adding history. */
@Component({
  selector: 'nm-pager',
  imports: [IconComponent, TranslocoPipe],
  viewProviders: [provideTranslocoScope('ui')],
  host: { style: 'display:contents' },
  template: `
    @if (pages() > 1) {
      <div class="pgr">
        <button class="btn sec" [disabled]="p() === 0" (click)="to(p() - 1)"><nm-icon name="back" />{{ prev() || ('ui.earlier' | transloco) }}</button>
        <span>{{ 'ui.pageOf' | transloco: { page: p() + 1, total: pages() } }}</span>
        <button class="btn sec" [disabled]="p() >= pages() - 1" (click)="to(p() + 1)">{{ next() || ('ui.more' | transloco) }}<nm-icon name="fwd" /></button>
      </div>
    }`,
})
export class PagerComponent {
  private router = inject(Router);
  total = input.required<number>();
  per = input.required<number>();
  page = input(0);
  prev = input('');
  next = input('');
  param = input('page');
  pages = computed(() => Math.max(1, Math.ceil(this.total() / this.per())));
  p = computed(() => Math.min(Math.max(0, this.page()), this.pages() - 1));
  to(n: number) {
    this.router.navigate([], { queryParams: { [this.param()]: n || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}

/** The items of one page, as pager() did in the prototype. */
export function pageOf<T>(items: T[], per: number, page: number): T[] {
  const n = Math.max(1, Math.ceil(items.length / per));
  const p = Math.min(Math.max(0, page), n - 1);
  return items.slice(p * per, p * per + per);
}
