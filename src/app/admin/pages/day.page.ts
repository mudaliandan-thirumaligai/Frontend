import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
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
  imports: [RouterLink, StateComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.day.title' | transloco }}</h1>
    <p class="sub">{{ 'admin.day.changesHome' | transloco }}</p>
    <ad-state [of]="data.day">
      <div class="col" role="radiogroup" [attr.aria-label]="('admin.day.group' | transloco)" style="max-width:640px;flex:none" (keydown)="arrow($event)">
        @for (o of options(); track o[0]) {
          <button class="opt" type="button" role="radio" [id]="'o-' + o[0]" [attr.aria-checked]="kind() === o[0]" [attr.aria-disabled]="saving() ? true : null" [tabindex]="at() === $index ? 0 : -1" (click)="choose(o[0], $index)"><i></i><span><b>{{ o[1] }}</b><span>{{ saving() === o[0] ? ('admin.common.saving' | transloco) : o[2] }}</span></span></button>
        }
      </div>
      @if (none('star') || none('big')) { <a class="link more" style="align-self:flex-start" routerLink="/admin/utsavams/new">{{ 'admin.day.addToday' | transloco }}</a> }
      <p class="sub">{{ (kind() === 'auto' ? 'admin.day.autoNote' : 'admin.day.manualNote') | transloco }}</p>
    </ad-state>`,
})
export class DayPage {
  data = inject(AdminData);
  private ui = inject(AdminUi);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  kind = computed(() => this.data.day.value()?.kind);
  options = computed<[DayKind, string, string][]>(() => [
    ['norm', this.t('enums.day.norm'), this.t('day.prayers')],
    ['star', this.t('enums.day.star'), this.shows('star')],
    ['big', this.t('enums.day.big'), this.shows('big')],
    ['auto', this.t('enums.day.auto'), this.t('day.autoSub')],
  ]);
  /** The option the Tab key reaches. */
  at = linkedSignal(() => ['norm', 'star', 'big', 'auto'].indexOf(this.kind() ?? 'norm'));
  saving = signal<DayKind | ''>('');

  constructor() { this.data.day.load(); this.data.events.load(); this.data.today.load(); }

  /** True once we know that there is nothing today for that kind of day. */
  none(kind: 'star' | 'big') { const l = this.data.events.value(); return !!l && !dayEvent(kind, l) && !(kind === 'star' && (this.data.star() || this.data.today.value() === null && this.data.today.status() !== 'error')); }
  private shows(kind: 'star' | 'big') {
    if (this.none(kind)) return this.t(kind === 'star' ? 'day.noStar' : 'day.noBig');
    const e = dayEvent(kind, this.data.events.value() ?? []);
    const name = e ? this.loc(e.name) : kind === 'star' && this.data.star();
    return name ? this.t('day.shows', { name }) : this.t(kind === 'star' ? 'day.showsStar' : 'day.showsBig');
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
      this.ui.say(kind === 'auto' ? this.t('day.calendarDecides')
        : (kind === 'star' || kind === 'big') && this.none(kind) ? this.t('day.savedNormal')
        : this.t('day.nowShows', { kind: this.options()[i][1].toLowerCase() }));
    } catch (e) { this.ui.say((e as Error).message); }
    finally { this.saving.set(''); }
  }
}
