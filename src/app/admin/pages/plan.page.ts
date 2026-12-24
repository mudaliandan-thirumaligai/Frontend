import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LocalizedPipe } from '../../shared/i18n/localized';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { addDays, dayOf, daysBetween, dd, mon, monthOf, timeOf, toIso, todayYmd } from '../data/dates';
import { Two, langErrors, pack, realTa, text, two, typed, withTa } from '../data/lang';
import { AdEvent, EventLevel, LEVELS, levelName, levelTag } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { TextComponent } from '../ui/lang.component';
import { StateComponent } from '../ui/state.component';

/** An utsavam that is not on the site yet. `days`: how many more days it lasts, for one brought in without its date. */
interface Draft { id: number; month: string; a: string; b: string; time: string; until: string; kind: EventLevel; name: Two; place: Two; about: Two; invite: string; days?: number }
type View = 'month' | 'form' | 'bring' | 'check';

const SAVED = 'nms_ad_plan';
function readSaved(): Draft[] {
  try { const v = JSON.parse(localStorage.getItem(SAVED) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
const isDay = (d: string) => /^(19|20)\d\d-\d\d-\d\d$/.test(d);
const monthAfter = (m: string, n: number) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + n, 1)).toISOString().slice(0, 7); };
const lastDay = (e: AdEvent) => dayOf(e.endDate || e.startDate);
const clock = (t: string) => (t ? `${+t.slice(0, 2) % 12 || 12}${t.slice(2)}` : '');

/** Plan a month: write its utsavams, kept on this device, then put them on the site together. docs/prototypes/planner. */
@Component({
  selector: 'ad-plan',
  imports: [NgTemplateOutlet, RouterLink, AdIconComponent, ChipsComponent, FieldComponent, TextComponent, StateComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <ng-template #calendar>
      <div class="mgrid">
        @for (w of WEEK; track w) { <span class="w" aria-hidden="true">{{ 'admin.plan.wd.' + w | transloco }}</span> }
        @for (x of blanks(); track $index) { <span></span> }
        @for (x of cells(); track x.day) {
          <button type="button" [class.now]="x.day === today" [attr.aria-pressed]="view() === 'form' && f.a() === x.day" [attr.aria-label]="say(x.day, x.n)" (click)="tapDay(x.day)">{{ x.no }}<span class="dots">@for (d of x.dots; track $index) { <i [class.dr]="d"></i> }</span></button>
        }
      </div>
      <div class="key"><span><i></i>{{ 'admin.plan.onSite' | transloco }}</span><span><i class="dr"></i>{{ 'admin.plan.notYet' | transloco }}</span></div>
    </ng-template>
    <ng-template #bar>
      <div class="mbar"><button type="button" class="ib2" [attr.aria-label]="('admin.plan.before' | transloco)" [disabled]="month() <= thisMonth" (click)="go(-1)"><ad-icon name="back" /></button><h2 aria-live="polite">{{ monthOf(month()) }}</h2><button type="button" class="ib2" [attr.aria-label]="('admin.plan.after' | transloco)" (click)="go(1)"><ad-icon name="fwd" /></button></div>
    </ng-template>
    <ng-template #draftRow let-r>
      <div class="ev">
        <button type="button" class="in" (click)="edit(r)">
          <span class="date" [class.no]="!r.a"><b>{{ r.a ? dd(r.a) : '?' }}</b><small>{{ mon(r.a) }}</small></span>
          <span style="min-width:0;flex:1"><span class="t one">{{ r.name | localized }}</span><span class="x one">{{ [clockOf(r), loc(r.place)].filter(Boolean).join(' · ') }}</span>
            <span class="flags">@for (w of flags(r); track w) { <span class="flag">{{ w }}</span> } @empty { <span class="flag plain">{{ 'admin.plan.ready' | transloco }}</span> }</span></span>
        </button>
        <button type="button" class="textlink rm" [attr.aria-label]="'admin.plan.removeNamed' | transloco:{ name: (r.name | localized) }" (click)="remove(r)">{{ 'admin.plan.remove' | transloco }}</button>
      </div>
    </ng-template>
    <ng-template #list>
      @for (r of shown(); track r.key) {
        @if (r.draft; as d) { <ng-container [ngTemplateOutlet]="draftRow" [ngTemplateOutletContext]="{ $implicit: d }" /> }
        @else if (r.event; as e) {
          <a class="ev" [routerLink]="['/admin/utsavams', e.eventNumber]"><span class="date"><b>{{ dd(r.day) }}</b><small>{{ mon(r.day) }}</small></span><span style="min-width:0"><span class="t one">{{ e.name | localized }}</span><span class="x one">{{ e.location | localized }}</span><span class="flags"><span class="flag good">{{ 'admin.plan.onSite' | transloco }}</span></span></span></a>
        }
      } @empty { <div class="card"><b>{{ 'admin.plan.empty' | transloco:{ month: monthOf(month()) } }}</b><p class="sub">{{ 'admin.plan.emptyNote' | transloco }}</p></div> }
      <ng-container [ngTemplateOutlet]="pager" [ngTemplateOutletContext]="{ $implicit: rows().length, per: per() }" />
    </ng-template>
    <ng-template #pager let-total let-per="per">
      @if (total > per) { <div class="row sp" style="flex-wrap:nowrap"><button class="btn sec" type="button" [disabled]="!page()" (click)="page.set(page() - 1)">{{ 'admin.common.back' | transloco }}</button><span class="stepn">{{ page() + 1 }} / {{ ceil(total / per) }}</span><button class="btn sec" type="button" [disabled]="(page() + 1) * per >= total" (click)="page.set(page() + 1)">{{ 'admin.common.next' | transloco }}</button></div> }
    </ng-template>

    <ng-template #form>
      <form class="card col" novalidate (submit)="$event.preventDefault(); submit()">
        <h2 id="pl-form" tabindex="-1" style="font-size:22px">{{ (f.id() ? 'admin.titles.changeUtsavam' : 'admin.titles.addUtsavam') | transloco }}@if (!ui.desktop()) { <span class="stepn" style="margin-left:8px">{{ step() + 1 }} / 2</span> }</h2>
        @if (ui.desktop() || !step()) {
          <ad-text key="name" [label]="('admin.common.name' | transloco)" [value]="f.name()" (valueChange)="f.name.set(withTa($event, names()))" [options]="nameList()" [errs]="err()" />
          <ad-chips [label]="('admin.plan.kind' | transloco)" [options]="levels()" [value]="f.kind()" (valueChange)="f.kind.set($any($event))" />
          <div [class.g4]="ui.desktop()" [class.g2]="!ui.desktop()">
            <ad-field [label]="('admin.common.from' | transloco)" type="date" [value]="f.a()" (valueChange)="setDay($event)" [error]="err()['a']" />
            <ad-field [label]="('admin.utsavamForm.toLonger' | transloco)" type="date" [(value)]="f.b" [error]="err()['b']" />
            @if (oneDay()) { <ad-field [label]="('admin.utsavamForm.timeIfKnown' | transloco)" type="time" [(value)]="f.time" [error]="err()['time']" /><ad-field [label]="('admin.utsavamForm.until' | transloco)" type="time" [(value)]="f.until" [error]="err()['until']" /> }
          </div>
        }
        @if (ui.desktop() || step()) {
          <ad-text key="place" [label]="('admin.common.place' | transloco)" [value]="f.place()" (valueChange)="f.place.set(withTa($event, places()))" [options]="placeList()" [errs]="err()" />
          <ad-text key="about" [label]="('admin.stayForm.details' | transloco)" [area]="true" [(value)]="f.about" [errs]="err()" />
          <ad-field [label]="('admin.plan.invite' | transloco)" type="url" [(value)]="f.invite" [error]="err()['invite']" />
        }
        @if (!ui.desktop() && !step()) {
          <div class="g2"><button class="btn sec" type="button" (click)="show('month')">{{ 'admin.common.cancel' | transloco }}</button><button class="btn pri" type="submit">{{ 'admin.common.next' | transloco }}</button></div>
        } @else {
          <div class="g3"><button class="btn sec" type="button" (click)="ui.desktop() ? show('month') : toStep(0)">{{ (ui.desktop() ? 'admin.common.cancel' : 'admin.common.back') | transloco }}</button><button class="btn sec tight" type="button" (click)="later()">{{ 'admin.plan.later' | transloco }}</button><button class="btn pri" type="submit">{{ (f.id() ? 'admin.common.save' : 'admin.common.add') | transloco }}</button></div>
        }
        @if (f.id() && (ui.desktop() || !step())) { <div class="g2"><button class="btn sec" type="button" (click)="copy()">{{ 'admin.plan.copy' | transloco }}</button><button class="btn sec bad" type="button" (click)="remove(cur()!)">{{ 'admin.plan.remove' | transloco }}</button></div> }
      </form>
    </ng-template>

    <ad-state [of]="data.events">
      @switch (view()) {
        @case ('bring') {
          <h1 class="h1" tabindex="-1">{{ 'admin.plan.bringTitle' | transloco }}</h1>
          <p class="sub">{{ 'admin.plan.bringNote' | transloco }}</p>
          <div class="seg" role="tablist" style="display:grid" [style.max-width]="ui.desktop() ? '560px' : null"><button type="button" role="tab" [attr.aria-selected]="from() === 'last'" (click)="source('last')">{{ monthOf(prev(-1)) }}</button><button type="button" role="tab" [attr.aria-selected]="from() === 'year'" (click)="source('year')">{{ 'admin.plan.lastYear' | transloco }}</button></div>
          <div class="col" style="gap:8px" [style.max-width]="ui.desktop() ? '800px' : null">
            @for (e of offeredPage(); track e._id) {
              <label class="ev" style="cursor:pointer"><input class="chk" type="checkbox" [checked]="picked().has(e._id)" (change)="tick(e._id)"><span style="min-width:0"><span class="tag" [class]="levelTag(e.eventLevel)">{{ 'admin.' + levelName(e.eventLevel) | transloco }} · {{ short(e) }}</span><span class="t one">{{ e.name | localized }}</span><span class="x one">{{ e.location | localized }}</span></span></label>
            } @empty { <div class="card"><p class="sub">{{ 'admin.plan.nothingThen' | transloco }}</p></div> }
            <ng-container [ngTemplateOutlet]="pager" [ngTemplateOutletContext]="{ $implicit: offered().length, per: ui.desktop() ? 5 : 4 }" />
          </div>
          <div class="row" [class.mt]="!ui.desktop()"><button class="btn sec" type="button" (click)="show('month')">{{ 'admin.common.back' | transloco }}</button><button class="btn pri" type="button" [disabled]="!picked().size" (click)="bring()">{{ (picked().size ? 'admin.plan.bringN' : 'admin.plan.tickOne') | transloco:{ n: picked().size, month: monthOf(month()) } }}</button></div>
        }
        @case ('check') {
          <h1 class="h1" tabindex="-1">{{ 'admin.plan.checkTitle' | transloco:{ month: monthOf(month()) } }}</h1>
          <p class="sub">{{ 'admin.plan.checkNote' | transloco }}</p>
          @if (unready().length; as n) { <button class="new" type="button" (click)="edit(unready()[0], true)"><span>{{ 'admin.plan.unready' | transloco:{ n: n } }}</span><b>{{ 'admin.plan.finish' | transloco }}</b></button> }
          <div [class.list]="ui.desktop()" [class.col]="!ui.desktop()">@for (r of readyPage(); track r.id) { <ng-container [ngTemplateOutlet]="draftRow" [ngTemplateOutletContext]="{ $implicit: r }" /> }</div>
          <ng-container [ngTemplateOutlet]="pager" [ngTemplateOutletContext]="{ $implicit: ready().length, per: checkPer() }" />
          <div class="row" [class.mt]="!ui.desktop()"><button class="btn sec" type="button" [disabled]="busy()" (click)="show('month')">{{ 'admin.common.back' | transloco }}</button><button class="btn pri" type="button" [disabled]="busy() || !ready().length" (click)="publish()">{{ (busy() ? 'admin.common.saving' : ready().length ? 'admin.plan.publishN' : 'admin.plan.nothingReady') | transloco:{ n: ready().length } }}</button></div>
        }
        @default {
          @if (ui.desktop()) {
            @if (view() === 'month') { <div class="row sp"><h1 class="h1" tabindex="-1">{{ 'admin.titles.plan' | transloco }}</h1><button class="btn sec" type="button" (click)="show('bring')">{{ 'admin.plan.bringTitle' | transloco }}</button></div> }
            <div class="plan">
              <div class="card col"><ng-container [ngTemplateOutlet]="bar" /><ng-container [ngTemplateOutlet]="calendar" /></div>
              @if (view() === 'form') { <ng-container [ngTemplateOutlet]="form" /> }
              @else { <div class="col"><h2 style="font-size:22px">{{ 'admin.plan.nIn' | transloco:{ n: rows().length, month: monthOf(month()) } }}</h2><ng-container [ngTemplateOutlet]="list" />@if (drafts().length) { <button class="btn pri big" type="button" (click)="show('check')">{{ 'admin.plan.check' | transloco }}</button><p class="sub">{{ 'admin.plan.kept' | transloco }}</p> } @else { <p class="sub">{{ 'admin.plan.tapDay' | transloco }}</p> }</div> }
            </div>
          } @else if (view() === 'form') { <ng-container [ngTemplateOutlet]="form" /> }
          @else {
            <h1 class="h1" tabindex="-1">{{ 'admin.titles.plan' | transloco }}</h1>
            <div class="seg" role="tablist" style="display:grid"><button type="button" role="tab" [attr.aria-selected]="!asList()" (click)="asList.set(false)">{{ 'admin.plan.calendar' | transloco }}</button><button type="button" role="tab" [attr.aria-selected]="asList()" (click)="asList.set(true)">{{ 'admin.plan.list' | transloco:{ n: rows().length } }}</button></div>
            <ng-container [ngTemplateOutlet]="bar" />
            @if (asList()) { <ng-container [ngTemplateOutlet]="list" /> } @else { <div class="card col"><ng-container [ngTemplateOutlet]="calendar" /></div> }
            <div class="mt" [class.g2]="drafts().length" [class.col]="!drafts().length"><button class="btn sec tight" type="button" (click)="show('bring')">{{ 'admin.plan.bringShort' | transloco }}</button>@if (drafts().length) { <button class="btn pri tight" type="button" (click)="show('check')">{{ 'admin.plan.check' | transloco }}</button> }</div>
          }
        }
      }
    </ad-state>`,
})
export class PlanPage {
  ui = inject(AdminUi);
  data = inject(AdminData);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  loc = inject(AdminText).loc;
  WEEK = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  ceil = Math.ceil;
  Boolean = Boolean;
  dd = dd; mon = mon; monthOf = monthOf; withTa = withTa; levelName = levelName; levelTag = levelTag;
  levels = computed(() => LEVELS.map(([v, key]) => [v, this.t(key)] as const));

  today = todayYmd();
  thisMonth = this.today.slice(0, 7);
  month = signal(monthAfter(this.thisMonth, 1));
  view = signal<View>('month');
  asList = signal(false);
  page = signal(0);
  step = signal(0);
  busy = signal(false);

  /** Every utsavam not published yet, of all months, on this device. */
  private all = signal<Draft[]>(readSaved());
  drafts = computed(() => this.all().filter(d => d.month === this.month()));
  /** Utsavams on the site with a day in this month. */
  private events = computed(() => (this.data.events.value() ?? []).filter(e => dayOf(e.startDate).slice(0, 7) <= this.month() && lastDay(e).slice(0, 7) >= this.month()));
  /** Both, by day; the ones without a day first. */
  rows = computed(() => [
    ...this.drafts().map(d => ({ key: 'd' + d.id, day: d.a, time: d.time, draft: d as Draft | undefined, event: undefined as AdEvent | undefined })),
    ...this.events().map(e => ({ key: e._id, day: dayOf(e.startDate), time: timeOf(e.startDate), draft: undefined, event: e })),
  ].sort((x, y) => (x.day + x.time < y.day + y.time ? -1 : 1)));
  per = computed(() => (this.ui.desktop() ? 4 : 3));
  shown = computed(() => this.cut(this.rows(), this.per()));

  /* The calendar */
  blanks = computed(() => Array(new Date(this.month() + '-01T00:00:00Z').getUTCDay()).fill(0));
  cells = computed(() => {
    const [y, m] = this.month().split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Array.from({ length: n }, (_, i) => {
      const day = `${this.month()}-${String(i + 1).padStart(2, '0')}`;
      const dots = [...this.events().filter(e => dayOf(e.startDate) <= day && lastDay(e) >= day).map(() => false), ...this.all().filter(d => d.a && d.a <= day && (d.b || d.a) >= day).map(() => true)];
      return { no: i + 1, day, n: dots.length, dots: dots.slice(0, 3) };
    });
  });
  say(day: string, n: number) { return `${+day.slice(8)} ${mon(day)}` + (n ? ', ' + this.t('plan.nUtsavams', { n }) : ''); }

  /* The form */
  f = { id: signal(0), a: signal(''), b: signal(''), time: signal(''), until: signal(''), kind: signal<EventLevel>('utsavam'), name: signal(two('')), place: signal(two('')), about: signal(two('')), invite: signal(''), days: signal(0) };
  private tried = signal(false);
  oneDay = computed(() => !this.f.b() || this.f.b() === this.f.a());
  err = computed<Errors>(() => (this.tried() ? this.problems(this.form()) : {}));
  cur = computed(() => this.all().find(d => d.id === this.f.id()));
  names = computed(() => (this.data.events.value() ?? []).map(e => e.name));
  places = computed(() => (this.data.events.value() ?? []).map(e => e.location));
  nameList = computed(() => [...new Set(this.names().map(text))].filter(Boolean));
  placeList = computed(() => [...new Set(this.places().map(text))].filter(Boolean));

  /* Bringing in earlier ones */
  from = signal<'last' | 'year'>('last');
  picked = signal(new Set<string>());
  /** The month before; or the same time last year, with two weeks around it, as the Tamil calendar moves. */
  offered = computed(() => {
    const m = this.month(), last = this.prev(-1), y = monthAfter(m, -12);
    const [a, b] = this.from() === 'last' ? [last + '-01', addDays(m + '-01', -1)] : [addDays(y + '-01', -15), addDays(monthAfter(y, 1) + '-01', 14)];
    return (this.data.events.value() ?? []).filter(e => dayOf(e.startDate) >= a && dayOf(e.startDate) <= b).sort((x, z) => (x.startDate < z.startDate ? -1 : 1));
  });
  offeredPage = computed(() => this.cut(this.offered(), this.ui.desktop() ? 5 : 4));
  short = (e: AdEvent) => { const d = dayOf(e.startDate); return `${+d.slice(8)} ${mon(d)} ${d.slice(0, 4)}`; };

  /* Checking */
  ready = computed(() => this.drafts().filter(d => !this.flags(d).length).sort((x, y) => (x.a + x.time < y.a + y.time ? -1 : 1)));
  unready = computed(() => this.drafts().filter(d => this.flags(d).length));
  checkPer = computed(() => (this.ui.desktop() ? 8 : 4));
  readyPage = computed(() => this.cut(this.ready(), this.checkPer()));

  constructor() {
    this.data.events.load();
    effect(() => { const l = this.all(); try { localStorage.setItem(SAVED, JSON.stringify(l)); } catch { untracked(() => this.ui.say(this.t('plan.notKept'))); } });
  }

  /** One page of a list; the last one when the list became shorter. */
  private cut<X>(l: X[], per: number) { const p = Math.min(this.page(), Math.max(0, Math.ceil(l.length / per) - 1)); return l.slice(p * per, p * per + per); }
  prev(n: number) { return monthAfter(this.month(), n); }
  clockOf(d: Draft) { return d.time && (!d.b || d.b === d.a) ? this.t(d.time < '12' ? 'time.am' : 'time.pm', { time: clock(d.time) }) : ''; }

  show(v: View) {
    this.view.set(v);
    this.page.set(0);
    this.step.set(0);
    this.tried.set(false);
    if (v === 'bring') this.picked.set(new Set());
    this.focus();
  }
  private focus() { setTimeout(() => (document.querySelector('.nms.ad :is(h1,#pl-form)') as HTMLElement | null)?.focus({ preventScroll: true })); }
  go(n: number) { this.month.set(this.prev(n)); this.show('month'); }

  tapDay(day: string) {
    if (this.view() === 'form') return this.setDay(day);
    this.fill({ id: 0, month: this.month(), a: day, b: '', time: '', until: '', kind: 'utsavam', name: two(''), place: two(''), about: two(''), invite: '' });
  }
  edit(d: Draft, finish = false) { this.fill(d); this.tried.set(finish); }
  private fill(d: Draft) {
    this.show('form');
    for (const k of ['id', 'a', 'b', 'time', 'until', 'kind', 'name', 'place', 'about', 'invite'] as const) (this.f[k] as { set(v: unknown): void }).set(d[k]);
    this.f.days.set(d.days ?? 0);
  }
  /** One that was brought in lasts as many days as last time. */
  setDay(a: string) {
    const days = this.f.days() || (isDay(this.f.a()) && this.f.b() > this.f.a() ? daysBetween(this.f.a(), this.f.b()) : 0);
    this.f.a.set(a);
    if (isDay(a) && days) { this.f.b.set(addDays(a, days)); this.f.days.set(0); }
  }
  private form(): Draft {
    const f = this.f, a = f.a(), days = f.days();
    return { id: f.id(), month: isDay(a) ? a.slice(0, 7) : this.month(), a, b: f.b() === a ? '' : f.b(), time: f.time(), until: f.until(), kind: f.kind(), name: f.name(), place: f.place(), about: f.about(), invite: f.invite().trim(), ...(days ? { days } : {}) };
  }

  private problems(d: Draft): Errors {
    const one = !d.b;
    return {
      ...langErrors(this.t, 'name', d.name, null, this.t('common.writeName')),
      a: !d.a ? this.t('common.chooseDay') : isDay(d.a) ? undefined : this.t('common.checkYear'),
      b: !d.b ? undefined : !isDay(d.b) ? this.t('common.checkYear') : d.b < d.a ? this.t('common.beforeFirst') : undefined,
      time: one && d.until && !d.time ? this.t('utsavamForm.startToo') : undefined,
      until: one && d.time && d.until && d.until < d.time ? this.t('utsavamForm.beforeStart') : undefined,
      ...langErrors(this.t, 'place', d.place, null, this.t('common.writePlace')),
      ...langErrors(this.t, 'about', d.about, null, this.t('utsavamForm.writeAbout')),
      invite: d.invite && !/^https?:\/\/\S+$/i.test(d.invite) ? this.t('utsavamForm.wholeLink') : undefined,
    };
  }
  /** What keeps it from being published, in a few words. */
  flags(d: Draft): string[] {
    const e = this.problems(d), out: string[] = [], texts = [d.name, d.place, d.about];
    if (e['a']) out.push(this.t('plan.noDay'));
    if (texts.some(v => !realTa(v.ta))) out.push(this.t('entry.taMissing'));
    if (texts.some(v => !v.en.trim())) out.push(this.t('entry.enMissing'));
    if (!out.length && hasErrors(e)) out.push(this.t('plan.lookAgain'));
    if (!out.length && this.twice(d)) out.push(this.t('plan.already'));
    return out;
  }
  private twice(d: Draft) {
    const key = (day: string, name: string, place: string) => [day, name, place].join('|').trim().toLowerCase(), k = key(d.a, text(d.name), text(d.place));
    return (this.data.events.value() ?? []).some(e => key(dayOf(e.startDate), text(e.name), text(e.location)) === k) || this.all().some(x => x.id < d.id && key(x.a, text(x.name), text(x.place)) === k);
  }

  toStep(n: number) { this.step.set(n); this.tried.set(false); this.focus(); }
  submit() {
    const d = this.form(), e = this.problems(d), first = ['name', 'nameTa', 'a', 'b', 'time', 'until'].some(k => e[k]), small = !this.ui.desktop();
    if (small && !this.step() && !first) return this.toStep(1);
    if (hasErrors(e)) { this.tried.set(true); if (small && first) this.step.set(0); return focusFirstError(); }
    this.keep(d);
    this.ui.say(this.t('plan.addedTo', { month: monthOf(d.month) }));
  }
  /** Keep it as it is; it can't be published until it is complete. */
  later() {
    const d = this.form();
    if (!typed(d.name)) { this.tried.set(true); this.step.set(0); return focusFirstError(); }
    this.keep(d);
    this.ui.say(this.t('plan.keptLater'));
  }
  private newId() { return Math.max(0, ...this.all().map(d => d.id)) + 1; }
  private keep(d: Draft) {
    const id = d.id || this.newId();
    this.all.update(l => (d.id ? l.map(x => (x.id === id ? d : x)) : [...l, { ...d, id }]));
    this.month.set(d.month);
    this.asList.set(true);
    this.show('month');
    // The page of the list it is on
    this.page.set(Math.floor(this.rows().findIndex(r => r.key === 'd' + id) / this.per()));
  }
  /** The same utsavam at another place. */
  copy() { this.f.id.set(0); this.f.place.set(two('')); this.tried.set(false); if (!this.ui.desktop()) this.step.set(1); this.focus(); }
  remove(d: Draft) {
    this.all.update(l => l.filter(x => x.id !== d.id));
    if (this.view() === 'form') this.show('month');
    this.ui.say(this.t('plan.removed'), () => this.all.update(l => [...l, l.some(x => x.id === d.id) ? { ...d, id: this.newId() } : d]));
  }

  source(from: 'last' | 'year') { this.from.set(from); this.picked.set(new Set()); this.page.set(0); }
  tick(id: string) { this.picked.update(s => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n; }); }
  bring() {
    let id = this.newId();
    const list = this.offered().filter(e => this.picked().has(e._id)).map((e): Draft => {
      const days = daysBetween(dayOf(e.startDate), lastDay(e)), time = days ? '' : timeOf(e.startDate);
      const clean = (v: AdEvent['name'] | undefined) => { const x = two(v); return { en: x.en, ta: realTa(x.ta) ? x.ta : '' }; };
      return { id: id++, month: this.month(), a: '', b: '', time, until: time && e.endDate > e.startDate ? timeOf(e.endDate) : '', kind: e.eventLevel ?? 'utsavam', name: clean(e.name), place: clean(e.location), about: clean(e.description), invite: '', ...(days ? { days } : {}) };
    });
    this.all.update(l => [...l, ...list]);
    this.asList.set(true);
    this.show('month');
    this.ui.say(this.t('plan.brought', { n: list.length }));
  }

  async publish() {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      // Someone else may have added some of them: look again first
      this.data.events.value.set(await this.api.get<AdEvent[]>('/events'));
      const list = this.ready();
      if (!list.length) return;
      await this.api.post('/events/bulk', list.map(d => {
        const start = d.b ? d.a : toIso(d.a, d.time);
        return { name: pack(d.name), location: pack(d.place), description: pack(d.about), eventLevel: d.kind, startDate: start, endDate: d.b || (d.until ? toIso(d.a, d.until) : start), ...(d.invite ? { pathirikai: d.invite } : {}) };
      }));
      const done = new Set(list.map(d => d.id));
      this.all.update(l => l.filter(d => !done.has(d.id)));
      await this.data.events.load();
      this.asList.set(true);
      this.show('month');
      this.ui.say(this.t('plan.published', { n: list.length }));
    } catch (e) { this.ui.say((e as Error).message); }
    finally { this.busy.set(false); }
  }
}
