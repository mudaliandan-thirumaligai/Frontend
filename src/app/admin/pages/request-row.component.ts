import { Component, computed, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminText, T } from '../data/admin-text';
import { dayOf, daysBetween, fmt, todayYmd } from '../data/dates';
import { Person, RequestKind } from '../data/types';

/** Goes up whenever a request is marked or put back, also by Undo from another page, so open lists load again. */
export const requestsChanged = signal(0);

/** What was asked, with its dot colour (site.css). */
export const KINDS: Record<RequestKind, [string, string]> = {
  samashrayanam: ['enums.kind.samashrayanam', 't-t'],
  group: ['enums.kind.group', 't-u'],
  message: ['enums.kind.message', 't-s'],
  other: ['enums.kind.other', 't-m'],
};
/** "Waiting 6 days", "Asked today", or the day it was done. */
export function requestWhen(r: Person, t: T): string {
  if (r.status === 'done') return t('request.done', { date: fmt(dayOf(r.doneAt)) }).trim();
  if (!r.createdAt) return t('request.waiting');
  const n = daysBetween(dayOf(r.createdAt), todayYmd());
  return t(n < 1 ? 'request.today' : n === 1 ? 'request.oneDay' : 'request.days', { n });
}

/** The inside of a request row; the page puts it in a link or a button with class "ev". */
@Component({
  imports: [TranslocoPipe],
  selector: 'ad-request-row',
  host: { style: 'display:contents' },
  template: `<span style="min-width:0;overflow-wrap:anywhere"><span [class]="'tag ' + kind()[1]">{{ 'admin.' + kind()[0] | transloco }}</span><span class="t">{{ r().name }}</span><span class="x">{{ r().postalAddress || r().mobile }}</span></span><span class="end">{{ when() }}</span>`,
})
export class RequestRowComponent {
  private t = inject(AdminText).t;
  r = input.required<Person>();
  kind = computed(() => KINDS[this.r().kind ?? 'other']);
  when = computed(() => requestWhen(this.r(), this.t));
}
