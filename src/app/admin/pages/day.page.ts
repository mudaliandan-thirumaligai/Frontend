import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { dayOf, todayYmd } from '../data/dates';
import { AdEvent, DayKind } from '../data/types';
import { StateComponent } from '../ui/state.component';

/** The event visitors see today for that kind of day, picked as the site's Home does; without one they see a normal day. */
export function dayEvent(kind: 'star' | 'big', events: AdEvent[]) {
  const t = todayYmd();
  const today = events.filter(e => dayOf(e.startDate) <= t && dayOf(e.endDate || e.startDate) >= t).sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
  return kind === 'star' ? today.find(e => e.eventLevel === 'thirunakchathiram') : today.find(e => e.eventLevel === 'utsavam') ?? today[0];
}

/** What the visitors' home page shows today. day() in docs/prototypes/admin.html. */
@Component({
  selector: 'ad-day',
  imports: [RouterLink, StateComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">What kind of day is it?</h1>
    <p class="sub">This changes the home page for visitors.</p>
    <ad-state [of]="data.day">
      <div class="col" role="radiogroup" aria-label="Kind of day" style="max-width:640px;flex:none" (keydown)="arrow($event)">
        @for (o of options(); track o[0]) {
          <button class="opt" type="button" role="radio" [id]="'o-' + o[0]" [attr.aria-checked]="kind() === o[0]" [attr.aria-disabled]="saving() ? true : null" [tabindex]="at() === $index ? 0 : -1" (click)="choose(o[0], $index)"><i></i><span><b>{{ o[1] }}</b><span>{{ saving() === o[0] ? 'Saving…' : o[2] }}</span></span></button>
        }
      </div>
      @if (none('star') || none('big')) { <a class="link more" style="align-self:flex-start" routerLink="/admin/utsavams/new">Add an utsavam for today</a> }
      <p class="sub">{{ kind() === 'auto' ? 'The calendar decides every day, until you choose something else.' : 'Your choice lasts for today. Tomorrow it is a normal day again.' }}</p>
    </ad-state>`,
})
export class DayPage {
  data = inject(AdminData);
  private ui = inject(AdminUi);
  private api = inject(AdminApi);
  kind = computed(() => this.data.day.value()?.kind);
  options = computed<[DayKind, string, string][]>(() => [
    ['norm', 'A normal day', "Shows today's prayers"],
    ['star', 'A thirunakshatram', this.shows('star')],
    ['big', 'A great day', this.shows('big')],
    ['auto', 'Let the calendar decide', 'A thirunakshatram or an utsavam shows by itself on its day'],
  ]);
  /** The option the Tab key reaches. */
  at = linkedSignal(() => ['norm', 'star', 'big', 'auto'].indexOf(this.kind() ?? 'norm'));
  saving = signal<DayKind | ''>('');

  constructor() { this.data.day.load(); this.data.events.load(); this.data.today.load(); }

  /** True once we know that there is nothing today for that kind of day. */
  none(kind: 'star' | 'big') { const l = this.data.events.value(); return !!l && !dayEvent(kind, l) && !(kind === 'star' && (this.data.star() || this.data.today.value() === null && this.data.today.status() !== 'error')); }
  private shows(kind: 'star' | 'big') {
    if (this.none(kind)) return `${kind === 'star' ? 'There is no thirunakshatram today' : 'Nothing is listed for today'}, so visitors will still see a normal day`;
    const e = dayEvent(kind, this.data.events.value() ?? []);
    return e ? 'Shows ' + e.name : kind === 'star' && this.data.star() ? 'Shows ' + this.data.star() : kind === 'star' ? "Shows today's thirunakshatram, if one is listed" : "Shows today's utsavam, if one is listed";
  }

  /** Arrows only move: choosing changes the visitors' page at once, so it takes Space, Enter or a tap. */
  arrow(e: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    this.at.update(i => (i + step + 4) % 4);
    document.getElementById('o-' + this.options()[this.at()][0])?.focus();
  }

  async choose(kind: DayKind, i: number) {
    this.at.set(i);
    if (this.saving() || kind === this.kind()) return;
    this.saving.set(kind);
    try {
      await this.api.put('/day', { kind });
      this.data.day.value.set({ kind });
      this.data.today.load();
      this.ui.say(kind === 'auto' ? 'From now on the calendar decides'
        : (kind === 'star' || kind === 'big') && this.none(kind) ? 'Saved. Visitors still see a normal day until an event is listed for today.'
        : 'The home page now shows: ' + this.options()[i][1].toLowerCase());
    } catch (e) { this.ui.say((e as Error).message); }
    finally { this.saving.set(''); }
  }
}
