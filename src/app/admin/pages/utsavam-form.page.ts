import { Component, Injector, OnInit, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { dayOf, dd, mon, span, timeOf, toIso, todayYmd } from '../data/dates';
import { AdEvent, LEVELS, levelName, levelTag } from '../data/types';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { StepsComponent } from '../ui/steps.component';
import { HOMES } from '../../site/data/content';

/** The text fields of the form and what the backend calls them. */
const TEXT = { kind: 'eventLevel', name: 'name', place: 'location', about: 'description', invite: 'pathirikai', photos: 'googleDriveLink', month: 'tamilMonth', year: 'tamilYear' } as const;
type Text = keyof typeof TEXT;
type Field = Text | 'a' | 'b' | 'time' | 'until';
type Values = Record<Field, string>;
const EMPTY: Values = { kind: '', name: '', place: '', about: '', invite: '', photos: '', month: '', year: '', a: '', b: '', time: '', until: '' };

const isDay = (d: string) => /^(19|20)\d\d-\d\d-\d\d$/.test(d);
const isLink = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());
/** "17:00" to "5:00 pm" */
const clock = (t: string) => (t ? `${+t.slice(0, 2) % 12 || 12}${t.slice(2)} ${t < '12' ? 'am' : 'pm'}` : '');
const oneDay = (v: Values) => !v.b || v.b === v.a;
/** The dates as one text, to see whether they were changed. Several days have no times of their own here. */
const when = (v: Values) => (oneDay(v) ? [v.a, v.time, v.until] : [v.a, v.b]).join('|');

/** addev() in docs/prototypes/admin.html: add an utsavam, or change one by its number. */
@Component({
  selector: 'ad-utsavam-form',
  imports: [NgTemplateOutlet, RouterLink, ChipsComponent, FieldComponent, StateComponent, StepsComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ number() ? 'Change an utsavam' : 'Add an utsavam' }}</h1>

    <ng-template #what>
      <ad-chips id="ad-kind" label="What kind of day is it?" [options]="LEVELS" [(value)]="f.kind" [error]="err()['kind']" />
      @if (recent().length) { <ad-chips label="Same as an earlier one?" [options]="recent()" [value]="same()" (valueChange)="copy($event)" /> }
      <ad-field label="Name" [value]="f.name()" (valueChange)="named($event)" [options]="names()" [error]="err()['name']" [hint]="ui.desktop() ? '' : 'As it should appear on the site'" />
    </ng-template>
    <ng-template #dates>
      <div class="g2" [style.grid-template-columns]="ui.desktop() && one() ? 'repeat(4,1fr)' : null">
        <ad-field label="From" type="date" [(value)]="f.a" [error]="err()['a']" />
        <ad-field label="To, if longer" type="date" [(value)]="f.b" [error]="err()['b']" />
        @if (one()) {
          <ad-field [label]="ui.desktop() ? 'Time, if known' : 'Start time'" type="time" [(value)]="f.time" [error]="err()['time']" />
          <ad-field label="Until" type="time" [(value)]="f.until" [error]="err()['until']" />
        }
      </div>
      @if (!ui.desktop() && one()) { <p class="sub">Leave the times empty if you don't know them yet.</p> }
      @if (keptTimes(); as t) { <p class="sub">{{ t }}</p> }
      @if (over()) { <p class="sub">This day is already over. That is fine if you are adding an old utsavam.</p> }
    </ng-template>
    <ng-template #where>
      <ad-chips label="At a Thirumaligai?" [options]="homes" [(value)]="f.place" />
      <ad-field label="Place" [(value)]="f.place" [error]="err()['place']" [hint]="ui.desktop() ? '' : 'Visitors get a map link from this'" />
    </ng-template>
    <ng-template #about>
      <ad-field label="What happens that day" [area]="true" [(value)]="f.about" [hint]="copied() ? 'Copied from last time. Please check the names and times.' : ''" />
    </ng-template>
    <ng-template #preview>
      <div class="pv">
        <span class="stepn">What visitors will see</span>
        <div>
          <div class="ev">
            <span class="date"><b>{{ dd(p().day) }}</b><small>{{ mon(p().day) }}</small></span>
            <span style="min-width:0"><span class="tag" [class]="p().tag">{{ p().kind }}</span><span class="t" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ p().name || 'The name' }}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ p().place || 'The place' }}</span></span>
          </div>
          @if (p().when) { <p class="sub" style="margin-top:8px">{{ p().when }}</p> }
        </div>
      </div>
    </ng-template>
    <ng-template #extra>
      <ad-field label="Invitation link" type="url" [(value)]="f.invite" [error]="err()['invite']" hint="Paste the Google Drive link. You can add it later; Home will remind you." />
      <details [open]="more()" (toggle)="more.set($any($event.target).open)">
        <summary class="textlink" style="cursor:pointer">More: photos folder, Tamil month and year</summary>
        <div class="col" style="padding-top:4px">
          <ad-field label="Photos folder link" type="url" [(value)]="f.photos" [error]="err()['photos']" />
          <div class="g2"><ad-field label="Tamil month" [(value)]="f.month" /><ad-field label="Tamil year" [(value)]="f.year" /></div>
        </div>
      </details>
    </ng-template>
    <ng-template #save><button class="btn pri" [class.big]="ui.desktop()" type="submit" [disabled]="busy()">{{ busy() === 'save' ? 'Saving…' : number() ? 'Save the change' : 'Put it on the site' }}</button></ng-template>
    <ng-template #del>@if (number()) { <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove()">{{ busy() === 'delete' ? 'Deleting…' : 'Delete this utsavam' }}</button> }</ng-template>

    <ad-state [of]="record">
      @if (record.value() === undefined && number()) {
        <div class="card col"><b>This utsavam was not found</b><p class="sub">It may have been deleted.</p><div class="row"><a class="btn sec" routerLink="/admin/utsavams">See all utsavams</a></div></div>
      } @else if (record.value() !== null) {
        <form style="display:contents" novalidate (submit)="$event.preventDefault(); submit()">
          @if (ui.desktop()) {
            <div class="cols" style="grid-template-columns:1.4fr 1fr">
              <div class="card col"><ng-container [ngTemplateOutlet]="what" /><ng-container [ngTemplateOutlet]="dates" /><ng-container [ngTemplateOutlet]="where" /></div>
              <div class="col"><ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="about" /><ng-container [ngTemplateOutlet]="extra" /><ng-container [ngTemplateOutlet]="save" /><ng-container [ngTemplateOutlet]="del" /></div>
            </div>
          } @else {
            <ad-steps [names]="STEPS" [step]="step()" />
            @switch (step()) {
              @case (0) { <ng-container [ngTemplateOutlet]="what" /> }
              @case (1) { <ng-container [ngTemplateOutlet]="dates" /><ng-container [ngTemplateOutlet]="about" /> }
              @case (2) { <ng-container [ngTemplateOutlet]="where" /> }
              @default { <ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="extra" /><ng-container [ngTemplateOutlet]="del" /> }
            }
            <div class="g2 mt">
              <button class="btn sec" type="button" [disabled]="busy()" (click)="back()">Back</button>
              @if (step() === 3) { <ng-container [ngTemplateOutlet]="save" /> } @else { <button class="btn pri" type="submit">Next</button> }
            </div>
          }
        </form>
      }
    </ad-state>`,
})
export class UtsavamFormPage implements OnInit {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private data = inject(AdminData);
  private router = inject(Router);
  private injector = inject(Injector);
  number = input('');

  LEVELS = LEVELS;
  STEPS = ['What', 'When', 'Where', 'Check'];
  homes = HOMES.map(h => [`Thirumaligai, ${h[0]}`, h[0]] as const);
  dd = dd;
  mon = mon;

  f = Object.fromEntries(Object.keys(EMPTY).map(k => [k, signal('')])) as Record<Field, ReturnType<typeof signal<string>>>;
  private values = computed(() => Object.fromEntries(Object.entries(this.f).map(([k, s]) => [k, s()])) as Values);
  /** The fields as they came from the backend; only what differs is sent. */
  private was = signal(EMPTY);
  /** Problems show after the first try, and go away as they are put right. */
  private tried = signal(false);
  err = computed<Errors>(() => (this.tried() ? this.all() : {}));
  step = signal(0);
  more = signal(false);
  busy = signal<'' | 'save' | 'delete'>('');

  /** The utsavam being changed: undefined when it is a new one, or was not found. */
  record = new Res<AdEvent | undefined>(async () => {
    if (!/^\d+$/.test(this.number())) return undefined;
    try { const e = await this.api.get<AdEvent>('/events/' + this.number()); this.fill(e); return e; }
    catch (x) { if ((x as ApiError).status === 404) return undefined; throw x; }
  });

  one = computed(() => oneDay(this.values()));
  private moved = computed(() => when(this.values()) !== when(this.was()));
  over = computed(() => { const v = this.values(); return this.moved() && isDay(v.a) && (v.b || v.a) < todayYmd(); });
  /** An utsavam of several days may carry times from before. They stay as long as its days do. */
  keptTimes = computed(() => (!this.one() && !this.moved() && this.was().time ? `Its time, from ${clock(this.was().time)}${this.was().until ? ' to ' + clock(this.was().until) : ''}, is kept unless you change the days.` : ''));
  p = computed(() => {
    const v = this.values(), day = isDay(v.a) ? v.a : '', t = this.one() || !this.moved() ? v.time : '';
    return {
      day, name: v.name.trim(), place: v.place.replace(/https?:\/\/\S+/g, '').trim(),
      tag: levelTag(v.kind), kind: v.kind === 'theerthem' ? 'Other' : levelName(v.kind),
      when: day && span(day, isDay(v.b) ? v.b : '') + (t ? ' · ' + clock(t) + (v.until ? ' to ' + clock(v.until) : '') : ''),
    };
  });

  names = computed(() => [...new Set((this.data.events.value() ?? []).map(e => e.name.trim()))]);
  /** How much of a long name a button shows: three fit in one row on a computer, one in a row on a phone. */
  private short = computed(() => (this.ui.desktop() ? 26 : 34));
  /** The three latest past utsavams with different names, when adding. */
  recent = computed(() => (this.number() ? [] : [...new Set(this.data.past().map(e => e.name.trim()))].slice(0, 3).map(n => [n, n.length > this.short() ? n.slice(0, this.short() - 2).trim() + '…' : n] as const)));
  /** The past utsavam the form was filled from, and what it filled in. */
  same = signal('');
  private filled = signal<Partial<Values>>({});
  copied = computed(() => !!this.f.about() && this.f.about() === this.filled().about);

  ngOnInit() { this.data.events.load(); this.record.load(); }

  private fill(e: AdEvent) {
    const v = { ...EMPTY }, end = e.endDate || e.startDate;
    for (const k of Object.keys(TEXT) as Text[]) v[k] = e[TEXT[k]] ?? '';
    v.a = dayOf(e.startDate);
    v.b = dayOf(end) === v.a ? '' : dayOf(end);
    v.time = timeOf(e.startDate);
    v.until = v.time && end > e.startDate ? timeOf(end) || '05:30' : '';
    for (const k of Object.keys(v) as Field[]) this.f[k].set(v[k]);
    this.was.set(v);
  }

  named(name: string) {
    this.f.name.set(name);
    if (!this.number() && name !== this.same() && this.data.past().some(e => e.name.trim() === name)) this.copy(name);
  }
  /** Fill in from the latest utsavam of that name, but never over something typed here. */
  copy(name: string) {
    const e = this.data.past().find(x => x.name.trim() === name);
    if (!e) return;
    this.same.set(name);
    const before = this.filled(), now: Partial<Values> = {};
    for (const k of ['kind', 'name', 'place', 'about'] as const) {
      const cur = this.f[k](), v = (e[TEXT[k]] ?? '').trim();
      if (cur && cur !== before[k] && cur !== v) continue;
      this.f[k].set(v);
      now[k] = v;
    }
    this.filled.set(now);
  }

  /** The problems of one step. What was already missing in an old utsavam may stay missing. */
  private problems(step: number): Errors {
    const v = this.values(), w = this.was(), old = !!this.number();
    const need = (k: Field, text: string) => (v[k].trim() || (old && !w[k].trim()) ? undefined : text);
    const link = (k: Field) => (v[k].trim() && v[k] !== w[k] && !isLink(v[k]) ? 'Please paste the whole link, starting with https://' : undefined);
    if (step === 0) return { kind: need('kind', 'Please choose the kind of day'), name: need('name', 'Please write the name') };
    if (step === 1) {
      if (old && !this.moved()) return {};
      return {
        a: !v.a ? 'Please choose the day' : isDay(v.a) ? undefined : 'Please check the year',
        b: !v.b ? undefined : !isDay(v.b) ? 'Please check the year' : v.a && v.b < v.a ? 'This is before the first day' : undefined,
        time: this.one() && v.until && !v.time ? 'Please give the start time too' : undefined,
        until: this.one() && v.time && v.until && v.until < v.time ? 'This is before the start time' : undefined,
      };
    }
    return step === 2 ? { place: need('place', 'Please write the place') } : { invite: link('invite'), photos: link('photos') };
  }
  private all(): Errors { return Object.assign({}, ...[0, 1, 2, 3].map(s => this.problems(s))); }
  private refuse(e: Errors) {
    this.tried.set(true);
    if (e['photos']) this.more.set(true);
    if (e['kind']) { this.ui.live.set(e['kind']); setTimeout(() => (document.querySelector('#ad-kind button') as HTMLElement | null)?.focus()); }
    else afterNextRender(focusFirstError, { injector: this.injector });
  }
  private go(step: number) {
    this.step.set(step);
    this.tried.set(false);
    setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus());
  }
  back() { if (this.step()) this.go(this.step() - 1); else this.router.navigate(['/admin/utsavams']); }

  submit() {
    if (this.busy()) return;
    if (this.ui.desktop() || this.step() === 3) { this.save(); return; }
    const e = this.problems(this.step());
    if (hasErrors(e)) this.refuse(e); else this.go(this.step() + 1);
  }

  private body() {
    const v = this.values(), w = this.was(), out: Partial<AdEvent> = {};
    for (const k of Object.keys(TEXT) as Text[]) if (v[k] !== w[k]) (out as Record<string, string>)[TEXT[k]] = v[k].trim();
    if (this.moved()) {
      out.startDate = this.one() ? toIso(v.a, v.time) : v.a;
      out.endDate = this.one() ? (v.until ? toIso(v.a, v.until) : out.startDate) : v.b;
    }
    return out;
  }

  private async save() {
    const bad = [0, 1, 2, 3].findIndex(s => hasErrors(this.problems(s)));
    if (bad >= 0) { if (!this.ui.desktop()) this.step.set(bad); return this.refuse(this.all()); }
    this.tried.set(false);
    const body = this.body(), n = this.number();
    if (n && !Object.keys(body).length) return this.leave('Nothing was changed.');
    this.busy.set('save');
    try {
      if (n) await this.api.put('/events/' + n, body); else await this.api.post('/events', body);
      await this.data.events.load();
      this.leave(n ? 'Saved. The site is updated.' : 'It is on the site now.');
    } catch (e) { this.ui.say((e as Error).message); }
    this.busy.set('');
  }

  async remove() {
    if (this.busy() || !(await this.ui.ask(`Delete “${this.was().name}”? Its photos stay, but lose their link to it.`, 'Delete'))) return;
    this.busy.set('delete');
    try {
      await this.api.delete('/events/' + this.number());
      await this.data.events.load();
      this.leave('The utsavam is deleted.');
    } catch (e) { this.ui.say((e as Error).message); }
    this.busy.set('');
  }

  /** Back to the list, on the tab where this utsavam is. */
  private leave(text: string) {
    const v = this.values();
    this.router.navigate(['/admin/utsavams'], { queryParams: { tab: (v.b || v.a) < todayYmd() ? 1 : null } });
    this.ui.say(text);
  }
}
