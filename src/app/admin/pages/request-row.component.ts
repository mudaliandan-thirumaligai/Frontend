import { Component, computed, input, signal } from '@angular/core';
import { dayOf, daysBetween, fmt, todayYmd } from '../data/dates';
import { Person, RequestKind } from '../data/types';

/** Goes up whenever a request is marked or put back, also by Undo from another page, so open lists load again. */
export const requestsChanged = signal(0);

/** What was asked, with its dot colour (site.css). */
export const KINDS: Record<RequestKind, [string, string]> = {
  samashrayanam: ['Samashrayanam', 't-t'],
  group: ['Join the group', 't-u'],
  message: ['Message to Swamy', 't-s'],
  other: ['Something else', 't-m'],
};
/** "Waiting 6 days", "Asked today", or the day it was done. */
export function requestWhen(r: Person): string {
  if (r.status === 'done') return ('Done ' + fmt(dayOf(r.doneAt))).trim();
  if (!r.createdAt) return 'Waiting';
  const n = daysBetween(dayOf(r.createdAt), todayYmd());
  return n < 1 ? 'Asked today' : `Waiting ${n} ${n === 1 ? 'day' : 'days'}`;
}

/** The inside of a request row; the page puts it in a link or a button with class "ev". */
@Component({
  selector: 'ad-request-row',
  host: { style: 'display:contents' },
  template: `<span style="min-width:0;overflow-wrap:anywhere"><span [class]="'tag ' + kind()[1]">{{ kind()[0] }}</span><span class="t">{{ r().name }}</span><span class="x">{{ r().postalAddress || r().mobile }}</span></span><span class="end">{{ when() }}</span>`,
})
export class RequestRowComponent {
  r = input.required<Person>();
  kind = computed(() => KINDS[this.r().kind ?? 'other']);
  when = computed(() => requestWhen(this.r()));
}
