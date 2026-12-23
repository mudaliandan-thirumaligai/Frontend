import { Component, Injector, OnInit, WritableSignal, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { AdminText, T } from '../data/admin-text';
import { dayOf, dd, mon, span, timeOf, toIso, todayYmd } from '../data/dates';
import { AdEvent, LEVELS, levelName, levelTag } from '../data/types';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { LangPickComponent, Nudge, NudgeComponent, TextComponent } from '../ui/lang.component';
import { Mode, Two, changed, modeOf, pack, text, two, typed } from '../data/lang';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { StepsComponent } from '../ui/steps.component';
import { CONTENT_EN } from '../../site/data/content.en';

/** The text fields of the form and what the backend calls them. */
const TEXT = { kind: 'eventLevel', invite: 'pathirikai', photos: 'googleDriveLink' } as const;
/** The ones written in English, Tamil or both: { en, ta }. */
const LOC = { name: 'name', place: 'location', about: 'description', month: 'tamilMonth', year: 'tamilYear' } as const;
type Text = keyof typeof TEXT;
type Loc = keyof typeof LOC;
type Field = Text | 'a' | 'b' | 'time' | 'until';
type Values = Record<Field, string>;
type Texts = Record<Loc, Two>;
const EMPTY: Values = { kind: '', invite: '', photos: '', a: '', b: '', time: '', until: '' };
const NONE = Object.fromEntries(Object.keys(LOC).map(k => [k, two('')])) as Texts;
/** The phone step of each field. */
const STEP: Record<Loc, number> = { name: 0, about: 1, place: 2, month: 3, year: 3 };
const eq = (a?: Two, b?: Two) => !!a && !!b && a.en === b.en && a.ta === b.ta;

const isDay = (d: string) => /^(19|20)\d\d-\d\d-\d\d$/.test(d);
const isLink = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());
/** "17:00" to "5:00 pm" */
const clock = (t: string, say: T) => (t ? say(t < '12' ? 'time.am' : 'time.pm', { time: `${+t.slice(0, 2) % 12 || 12}${t.slice(2)}` }) : '');
const oneDay = (v: Values) => !v.b || v.b === v.a;
/** The dates as one text, to see whether they were changed. Several days have no times of their own here. */
const when = (v: Values) => (oneDay(v) ? [v.a, v.time, v.until] : [v.a, v.b]).join('|');

/** addev() in docs/prototypes/admin.html: add an utsavam, or change one by its number. */
@Component({
  selector: 'ad-utsavam-form',
  imports: [NgTemplateOutlet, RouterLink, ChipsComponent, FieldComponent, LangPickComponent, TextComponent, NudgeComponent, StateComponent, StepsComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ (number() ? 'admin.titles.changeUtsavam' : 'admin.titles.addUtsavam') | transloco }}</h1>

    <ng-template #what>
      <ad-lang-pick [(value)]="mode" [saved]="saved()" />
      <ad-chips id="ad-kind" [label]="('admin.utsavamForm.kind' | transloco)" [options]="levels()" [(value)]="f.kind" [error]="err()['kind']" />
      @if (recent().length) { <ad-chips [label]="('admin.utsavamForm.sameAs' | transloco)" [options]="recent()" [value]="same()" (valueChange)="copy($event)" /> }
      <ad-text key="name" [label]="('admin.common.name' | transloco)" [mode]="mode()" [value]="tx.name()" (valueChange)="named($event)" [options]="names()" [error]="err()['name']" [hint]="ui.desktop() ? '' : ('admin.utsavamForm.nameHint' | transloco)" />
    </ng-template>
    <ng-template #dates>
      <div class="g2" [style.grid-template-columns]="ui.desktop() && one() ? 'repeat(4,1fr)' : null">
        <ad-field [label]="('admin.common.from' | transloco)" type="date" [(value)]="f.a" [error]="err()['a']" />
        <ad-field [label]="('admin.utsavamForm.toLonger' | transloco)" type="date" [(value)]="f.b" [error]="err()['b']" />
        @if (one()) {
          <ad-field [label]="(ui.desktop() ? 'admin.utsavamForm.timeIfKnown' : 'admin.utsavamForm.startTime') | transloco" type="time" [(value)]="f.time" [error]="err()['time']" />
          <ad-field [label]="('admin.utsavamForm.until' | transloco)" type="time" [(value)]="f.until" [error]="err()['until']" />
        }
      </div>
      @if (!ui.desktop() && one()) { <p class="sub">{{ 'admin.utsavamForm.emptyTimes' | transloco }}</p> }
      @if (keptTimes(); as t) { <p class="sub">{{ t }}</p> }
      @if (over()) { <p class="sub">{{ 'admin.utsavamForm.alreadyOver' | transloco }}</p> }
    </ng-template>
    <ng-template #where>
      @if (mode() !== 'ta') { <ad-chips [label]="('admin.utsavamForm.atHome' | transloco)" [options]="homes" [value]="tx.place().en" (valueChange)="tx.place.set({ en: $event, ta: tx.place().ta })" /> }
      <ad-text key="place" [label]="('admin.common.place' | transloco)" [mode]="mode()" [(value)]="tx.place" [error]="err()['place']" [hint]="ui.desktop() ? '' : ('admin.utsavamForm.placeHint' | transloco)" />
    </ng-template>
    <ng-template #about>
      <ad-text key="about" [label]="('admin.utsavamForm.about' | transloco)" [mode]="mode()" [area]="true" [(value)]="tx.about" [hint]="copied() ? ('admin.utsavamForm.copied' | transloco) : ''" />
    </ng-template>
    <ng-template #preview>
      <div class="pv">
        <span class="stepn">{{ 'admin.common.previewTitle' | transloco }}</span>
        <div>
          <div class="ev">
            <span class="date"><b>{{ dd(p().day) }}</b><small>{{ mon(p().day) }}</small></span>
            <span style="min-width:0"><span class="tag" [class]="p().tag">{{ 'admin.' + p().kind | transloco }}</span><span class="t" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ p().name || ('admin.common.theName' | transloco) }}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ p().place || ('admin.common.thePlace' | transloco) }}</span></span>
          </div>
          @if (p().when) { <p class="sub" style="margin-top:8px">{{ p().when }}</p> }
        </div>
      </div>
    </ng-template>
    <ng-template #extra>
      <ad-field [label]="('admin.utsavamForm.invite' | transloco)" type="url" [(value)]="f.invite" [error]="err()['invite']" [hint]="('admin.utsavamForm.inviteHint' | transloco)" />
      <details [open]="more()" (toggle)="more.set($any($event.target).open)">
        <summary class="textlink" style="cursor:pointer">{{ 'admin.utsavamForm.more' | transloco }}</summary>
        <div class="col" style="padding-top:4px">
          <ad-field [label]="('admin.utsavamForm.folder' | transloco)" type="url" [(value)]="f.photos" [error]="err()['photos']" />
          <div class="g2"><ad-text key="month" [label]="('admin.utsavamForm.month' | transloco)" [mode]="mode()" [(value)]="tx.month" /><ad-text key="year" [label]="('admin.utsavamForm.year' | transloco)" [mode]="mode()" [(value)]="tx.year" /></div>
        </div>
      </details>
    </ng-template>
    <ng-template #save><button class="btn pri" [class.big]="ui.desktop()" type="submit" [disabled]="busy()">{{ (busy() === 'save' ? 'admin.common.saving' : number() ? 'admin.common.saveChange' : 'admin.common.publish') | transloco }}</button></ng-template>
    <ng-template #del>@if (number()) { <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove()">{{ (busy() === 'delete' ? 'admin.common.deleting' : 'admin.utsavamForm.delete') | transloco }}</button> }</ng-template>

    <ad-state [of]="record">
      @if (record.value() === undefined && number()) {
        <div class="card col"><b>{{ 'admin.utsavamForm.notFound' | transloco }}</b><p class="sub">{{ 'admin.utsavamForm.mayDeleted' | transloco }}</p><div class="row"><a class="btn sec" routerLink="/admin/utsavams">{{ 'admin.utsavamForm.seeAll' | transloco }}</a></div></div>
      } @else if (record.value() !== null) {
        <form style="display:contents" novalidate (submit)="$event.preventDefault(); submit()">
          @if (ui.desktop()) {
            <div class="cols" style="grid-template-columns:1.4fr 1fr">
              <div class="card col"><ng-container [ngTemplateOutlet]="what" /><ng-container [ngTemplateOutlet]="dates" /><ng-container [ngTemplateOutlet]="where" /></div>
              <div class="col"><ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="about" /><ng-container [ngTemplateOutlet]="extra" /><ad-nudge [n]="nudge" [busy]="busy()" /><ng-container [ngTemplateOutlet]="save" /><ng-container [ngTemplateOutlet]="del" /></div>
            </div>
          } @else {
            <ad-steps [names]="steps()" [step]="step()" />
            @switch (step()) {
              @case (0) { <ng-container [ngTemplateOutlet]="what" /> }
              @case (1) { <ng-container [ngTemplateOutlet]="dates" /><ng-container [ngTemplateOutlet]="about" /> }
              @case (2) { <ng-container [ngTemplateOutlet]="where" /> }
              @default { <ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="extra" /><ng-container [ngTemplateOutlet]="del" /> }
            }
            <ad-nudge [n]="nudge" [busy]="busy()" />
            <div class="g2 mt">
              <button class="btn sec" type="button" [disabled]="busy()" (click)="back()">{{ 'admin.common.back' | transloco }}</button>
              @if (step() === 3) { <ng-container [ngTemplateOutlet]="save" /> } @else { <button class="btn pri" type="submit">{{ 'admin.common.next' | transloco }}</button> }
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

  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  levels = computed(() => LEVELS.map(([v, key]) => [v, this.t(key)] as const));
  steps = computed(() => ['What', 'When', 'Where', 'Check'].map(s => this.t('utsavamForm.step' + s)));
  homes = CONTENT_EN.HOMES.map(h => [`Thirumaligai, ${h.name}`, h.name] as const);
  dd = dd;
  mon = mon;

  f = Object.fromEntries(Object.keys(EMPTY).map(k => [k, signal('')])) as Record<Field, ReturnType<typeof signal<string>>>;
  private values = computed(() => Object.fromEntries(Object.entries(this.f).map(([k, s]) => [k, s()])) as Values);
  /** The fields written in English, Tamil or both, and which of those the admin writes in. */
  tx = Object.fromEntries(Object.keys(LOC).map(k => [k, signal(two(''))])) as Record<Loc, WritableSignal<Two>>;
  mode = signal<Mode>('en');
  /** The languages of the stored utsavam; '' for a new one. */
  saved = signal<Mode | ''>('');
  /** The fields as they came from the backend; only what differs is sent. */
  private was = signal(EMPTY);
  private wasTx = signal(NONE);
  /** Problems show after the first try, and go away as they are put right. */
  private tried = signal(false);
  err = computed<Errors>(() => (this.tried() ? this.all() : {}));
  step = signal(0);
  more = signal(false);
  busy = signal<'' | 'save' | 'delete'>('');
  nudge = new Nudge();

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
  keptTimes = computed(() => (!this.one() && !this.moved() && this.was().time ? this.t(this.was().until ? 'utsavamForm.keptFromTo' : 'utsavamForm.keptFrom', { from: clock(this.was().time, this.t), until: clock(this.was().until, this.t) }) : ''));
  p = computed(() => {
    const v = this.values(), day = isDay(v.a) ? v.a : '', t = this.one() || !this.moved() ? v.time : '';
    return {
      day, name: typed(this.mode(), this.tx.name()), place: typed(this.mode(), this.tx.place()).replace(/https?:\/\/\S+/g, '').trim(),
      tag: levelTag(v.kind), kind: v.kind === 'theerthem' ? 'enums.level.others' : levelName(v.kind),
      when: day && span(day, isDay(v.b) ? v.b : '') + (t ? ' · ' + (v.until ? this.t('time.range', { from: clock(t, this.t), to: clock(v.until, this.t) }) : clock(t, this.t)) : ''),
    };
  });

  names = computed(() => [...new Set((this.data.events.value() ?? []).map(e => text(e.name)))]);
  /** How much of a long name a button shows: three fit in one row on a computer, one in a row on a phone. */
  private short = computed(() => (this.ui.desktop() ? 26 : 34));
  /** The three latest past utsavams with different names, when adding. */
  recent = computed(() => (this.number() ? [] : [...new Set(this.data.past().map(e => text(e.name)))].slice(0, 3).map(n => [n, n.length > this.short() ? n.slice(0, this.short() - 2).trim() + '…' : n] as const)));
  /** The past utsavam the form was filled from, and what it filled in. */
  same = signal('');
  private filled = signal<{ kind?: string } & Partial<Texts>>({});
  copied = computed(() => !!typed('both', this.tx.about()) && eq(this.tx.about(), this.filled().about));

  ngOnInit() { this.data.events.load(); this.record.load(); }

  private fill(e: AdEvent) {
    const v = { ...EMPTY }, end = e.endDate || e.startDate;
    for (const k of Object.keys(TEXT) as Text[]) v[k] = e[TEXT[k]] ?? '';
    const t = Object.fromEntries((Object.keys(LOC) as Loc[]).map(k => [k, two(e[LOC[k]])])) as Texts;
    for (const k of Object.keys(t) as Loc[]) this.tx[k].set(t[k]);
    this.wasTx.set(t);
    const m = modeOf(Object.values(t));
    this.mode.set(m);
    this.saved.set(m);
    v.a = dayOf(e.startDate);
    v.b = dayOf(end) === v.a ? '' : dayOf(end);
    v.time = timeOf(e.startDate);
    v.until = v.time && end > e.startDate ? timeOf(end) || '05:30' : '';
    for (const k of Object.keys(v) as Field[]) this.f[k].set(v[k]);
    this.was.set(v);
  }

  named(v: Two) {
    this.tx.name.set(v);
    const name = this.mode() === 'ta' ? v.ta : v.en;
    if (!this.number() && name !== this.same() && this.data.past().some(e => text(e.name) === name)) this.copy(name);
  }
  /** Fill in from the latest utsavam of that name, but never over something typed here. */
  copy(name: string) {
    const e = this.data.past().find(x => text(x.name) === name);
    if (!e) return;
    this.same.set(name);
    const before = this.filled(), now: typeof before = {}, kind = this.f.kind(), level = e.eventLevel ?? '';
    if (!kind || kind === before.kind || kind === level) { this.f.kind.set(level); now.kind = level; }
    for (const k of ['name', 'place', 'about'] as const) {
      const cur = this.tx[k](), t = two(e[LOC[k]]), v = { en: t.en.trim(), ta: t.ta.trim() };
      if (typed('both', cur) && !eq(cur, before[k]) && !eq(cur, v)) continue;
      this.tx[k].set(v);
      now[k] = v;
    }
    this.filled.set(now);
    // Show the languages the texts are now in, so a bilingual or Tamil-only copy keeps its Tamil boxes
    if (now.name || now.place || now.about) this.mode.set(modeOf([this.tx.name(), this.tx.place(), this.tx.about()]));
  }

  /** The problems of one step. What was already missing in an old utsavam may stay missing. */
  private problems(step: number): Errors {
    const v = this.values(), w = this.was(), old = !!this.number();
    const need = (k: Field, say: string) => (v[k].trim() || (old && !w[k].trim()) ? undefined : say);
    const write = (k: Loc, say: string) => (typed(this.mode(), this.tx[k]()) || (old && !typed('both', this.wasTx()[k])) ? undefined : say);
    const link = (k: Field) => (v[k].trim() && v[k] !== w[k] && !isLink(v[k]) ? this.t('utsavamForm.wholeLink') : undefined);
    if (step === 0) return { kind: need('kind', this.t('utsavamForm.chooseKind')), name: write('name', this.t('common.writeName')) };
    if (step === 1) {
      if (old && !this.moved()) return {};
      return {
        a: !v.a ? this.t('common.chooseDay') : isDay(v.a) ? undefined : this.t('common.checkYear'),
        b: !v.b ? undefined : !isDay(v.b) ? this.t('common.checkYear') : v.a && v.b < v.a ? this.t('common.beforeFirst') : undefined,
        time: this.one() && v.until && !v.time ? this.t('utsavamForm.startToo') : undefined,
        until: this.one() && v.time && v.until && v.until < v.time ? this.t('utsavamForm.beforeStart') : undefined,
      };
    }
    return step === 2 ? { place: write('place', this.t('common.writePlace')) } : { invite: link('invite'), photos: link('photos') };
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
    const v = this.values(), w = this.was(), wt = this.wasTx(), m = this.mode(), out: Record<string, unknown> = {};
    for (const k of Object.keys(TEXT) as Text[]) if (v[k] !== w[k]) out[TEXT[k]] = v[k].trim();
    for (const k of Object.keys(LOC) as Loc[]) if (changed(m, this.tx[k](), wt[k])) out[LOC[k]] = pack(m, this.tx[k](), wt[k]);
    if (this.moved()) {
      out['startDate'] = this.one() ? toIso(v.a, v.time) : v.a;
      out['endDate'] = this.one() ? (v.until ? toIso(v.a, v.until) : out['startDate']) : v.b;
    }
    return out;
  }

  private async save() {
    const bad = [0, 1, 2, 3].findIndex(s => hasErrors(this.problems(s)));
    if (bad >= 0) { if (!this.ui.desktop()) this.step.set(bad); return this.refuse(this.all()); }
    this.tried.set(false);
    const wt = this.wasTx(), k = this.nudge.ask(this.mode, Object.fromEntries((Object.keys(LOC) as Loc[]).map(k => [k, [this.tx[k](), wt[k]]])), () => this.save());
    if (k) { if (k === 'month' || k === 'year') this.more.set(true); if (!this.ui.desktop()) this.step.set(STEP[k as Loc]); return; }
    const body = this.body(), n = this.number();
    if (n && !Object.keys(body).length) return this.leave(this.t('common.nothingChanged'));
    this.busy.set('save');
    try {
      if (n) await this.api.put('/events/' + n, body); else await this.api.post('/events', body);
      await this.data.events.load();
      this.leave(this.t(n ? 'common.savedSite' : 'common.onSite'));
    } catch (e) { this.ui.say((e as Error).message); }
    this.busy.set('');
  }

  async remove() {
    if (this.busy() || !(await this.ui.ask(this.t('utsavamForm.confirmDelete', { name: this.loc(this.wasTx().name) }), this.t('common.delete')))) return;
    this.busy.set('delete');
    try {
      await this.api.delete('/events/' + this.number());
      await this.data.events.load();
      this.leave(this.t('utsavamForm.deleted'));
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
