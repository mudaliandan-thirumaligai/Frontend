import { Component, Injector, OnInit, WritableSignal, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { dayOf, fmt, span, todayYmd } from '../data/dates';
import { Stay } from '../data/types';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { LangPickComponent, Nudge, NudgeComponent, TextComponent } from '../ui/lang.component';
import { Mode, Two, changed, modeOf, pack, two, typed } from '../data/lang';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { StepsComponent } from '../ui/steps.component';
import { CONTENT_EN } from '../../site/data/content.en';

type Field = 'a' | 'b' | 'contact';
type Values = Record<Field, string>;
const EMPTY: Values = { a: '', b: '', contact: '' };
/** Written in English, Tamil or both: { en, ta }. */
const LOC = ['place', 'address', 'additionalInfo'] as const;
type Loc = (typeof LOC)[number];
type Texts = Record<Loc, Two>;
const NONE: Texts = { place: two(''), address: two(''), additionalInfo: two('') };
const isDay = (d: string) => /^(19|20)\d\d-\d\d-\d\d$/.test(d);

/** addstay() in docs/prototypes/admin.html: add a stay of Swamy, or change one. */
@Component({
  selector: 'ad-stay-form',
  imports: [NgTemplateOutlet, RouterLink, ChipsComponent, FieldComponent, LangPickComponent, TextComponent, NudgeComponent, StateComponent, StepsComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ (id() ? 'admin.titles.changeStay' : 'admin.titles.addStay') | transloco }}</h1>
    <ng-template #main>
      <ad-lang-pick [(value)]="mode" [saved]="saved()" />
      @if (mode() !== 'ta') { <ad-chips [label]="('admin.stayForm.which' | transloco)" [options]="homes" [value]="tx.place().en" (valueChange)="tx.place.set({ en: $event, ta: tx.place().ta })" /> }
      <ad-text key="place" [label]="('admin.stayForm.other' | transloco)" [mode]="mode()" [(value)]="tx.place" [error]="err()['place']" />
      <div class="g2"><ad-field [label]="('admin.common.from' | transloco)" type="date" [(value)]="f.a" [error]="err()['a']" /><ad-field [label]="('admin.common.till' | transloco)" type="date" [(value)]="f.b" [error]="err()['b']" /></div>
      @if (over()) { <p class="sub">{{ 'admin.stayForm.alreadyOver' | transloco }}</p> }
    </ng-template>
    <ng-template #extra>
      <ad-text key="address" [label]="('admin.stayForm.address' | transloco)" [mode]="mode()" [(value)]="tx.address" />
      <ad-field [label]="('admin.stayForm.contact' | transloco)" [(value)]="f.contact" [hint]="('admin.stayForm.contactHint' | transloco)" />
      <ad-text key="additionalInfo" [label]="('admin.stayForm.else' | transloco)" [mode]="mode()" [(value)]="tx.additionalInfo" />
    </ng-template>
    <ng-template #preview>
      <div class="pv"><span class="stepn">{{ 'admin.common.previewTitle' | transloco }}</span><div class="dark"><div class="eyebrow"><span>{{ 'admin.common.whereSwamy' | transloco }}</span></div><h2>{{ typed(mode(), tx.place()) || ('admin.common.thePlace' | transloco) }}</h2><p>{{ dates() || ('admin.stayForm.dates' | transloco) }}</p>@if (typed(mode(), tx.address()); as x) { <p>{{ x }}</p> }@if (typed(mode(), tx.additionalInfo()); as x) { <p>{{ x }}</p> }@if (f.contact().trim(); as x) { <p>{{ 'admin.stayForm.meet' | transloco:{ name: x } }}</p> }</div></div>
    </ng-template>
    <ng-template #save><button class="btn pri" [class.big]="ui.desktop()" type="submit" [disabled]="busy()">{{ (busy() === 'save' ? 'admin.common.saving' : id() ? 'admin.common.saveChange' : 'admin.common.publish') | transloco }}</button></ng-template>
    <ng-template #del>@if (id()) { <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove()">{{ (busy() === 'delete' ? 'admin.common.deleting' : 'admin.stayForm.delete') | transloco }}</button> }</ng-template>

    <ad-state [of]="record">
      @if (record.value() !== null) {
        @if (id() && !record.value()) {
          <div class="card col"><b>{{ 'admin.stayForm.notFound' | transloco }}</b><p class="sub">{{ 'admin.utsavamForm.mayDeleted' | transloco }}</p><div class="row"><a class="btn sec" routerLink="/admin/swamy">{{ 'admin.common.whereSwamy' | transloco }}</a></div></div>
        } @else {
          <form style="display:contents" novalidate (submit)="$event.preventDefault(); submit()">
            @if (ui.desktop()) {
              <div class="cols"><div class="card col"><ng-container [ngTemplateOutlet]="main" /><ng-container [ngTemplateOutlet]="extra" /></div><div class="col"><ng-container [ngTemplateOutlet]="preview" /><ad-nudge [n]="nudge" [busy]="busy()" /><ng-container [ngTemplateOutlet]="save" /><ng-container [ngTemplateOutlet]="del" /></div></div>
            } @else {
              <ad-steps [names]="[('admin.stayForm.whereWhen' | transloco), ('admin.stayForm.details' | transloco)]" [step]="step()" />
              @if (step()) { <ng-container [ngTemplateOutlet]="extra" /><ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="del" /> } @else { <ng-container [ngTemplateOutlet]="main" /> }
              <ad-nudge [n]="nudge" [busy]="busy()" />
              <div class="g2 mt">
                <button class="btn sec" type="button" [disabled]="busy()" (click)="back()">{{ 'admin.common.back' | transloco }}</button>
                @if (step()) { <ng-container [ngTemplateOutlet]="save" /> } @else { <button class="btn pri" type="submit">{{ 'admin.common.next' | transloco }}</button> }
              </div>
            }
          </form>
        }
      }
    </ad-state>`,
})
export class StayFormPage implements OnInit {
  ui = inject(AdminUi);
  private data = inject(AdminData);
  private api = inject(AdminApi);
  private router = inject(Router);
  private injector = inject(Injector);
  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  id = input('');
  typed = typed;

  homes = CONTENT_EN.HOMES.map(h => [h.name, h.name] as const);
  f = Object.fromEntries(Object.keys(EMPTY).map(k => [k, signal('')])) as Record<Field, ReturnType<typeof signal<string>>>;
  /** The fields written in English, Tamil or both, and which of those the admin writes in. */
  tx = Object.fromEntries(LOC.map(k => [k, signal(two(''))])) as Record<Loc, WritableSignal<Two>>;
  mode = signal<Mode>('en');
  /** The languages of the stored stay; '' for a new one. */
  saved = signal<Mode | ''>('');
  /** The fields as they came from the backend; only what differs is sent. */
  private was = EMPTY;
  private wasTx = NONE;
  /** Problems show after the first try, and go away as they are put right. */
  private tried = signal(false);
  err = computed<Errors>(() => (this.tried() ? this.problems() : {}));
  step = signal(0);
  busy = signal<'' | 'save' | 'delete'>('');
  nudge = new Nudge();

  dates = computed(() => { const a = this.f.a(), b = this.f.b(); return isDay(a) ? span(a, isDay(b) ? b : '') : ''; });
  over = computed(() => isDay(this.f.b()) && this.f.b() < todayYmd() && this.moved());

  /** The stay being changed: undefined when it is a new one, or was not found. Needs all stays, to see that they don't overlap. */
  record = new Res<Stay | undefined>(async () => {
    await this.data.stays.load();
    const all = this.data.stays.value();
    if (!all) throw new Error(this.data.stays.error());
    const s = all.find(x => x._id === this.id());
    if (s) {
      this.was = { a: dayOf(s.startDate), b: dayOf(s.endDate), contact: s.contact ?? '' };
      for (const k of Object.keys(EMPTY) as Field[]) this.f[k].set(this.was[k]);
      this.wasTx = { place: two(s.place), address: two(s.address), additionalInfo: two(s.additionalInfo) };
      for (const k of LOC) this.tx[k].set(this.wasTx[k]);
      const m = modeOf(Object.values(this.wasTx));
      this.mode.set(m);
      this.saved.set(m);
    }
    return s;
  });

  ngOnInit() { this.record.load(); }

  private moved() { return this.f.a() !== this.was.a || this.f.b() !== this.was.b; }

  private problems(): Errors {
    const a = this.f.a(), b = this.f.b(), e: Errors = {};
    if (!typed(this.mode(), this.tx.place())) e['place'] = this.t('stayForm.choosePlace');
    if (this.id() && !this.moved()) return e;
    if (!a) e['a'] = this.t('common.chooseDay'); else if (!isDay(a)) e['a'] = this.t('common.checkYear');
    if (!b) e['b'] = this.t('common.chooseDay'); else if (!isDay(b)) e['b'] = this.t('common.checkYear'); else if (a && b < a) e['b'] = this.t('common.beforeFirst');
    if (e['a'] || e['b']) return e;
    // Two stays may meet on one day: he travels on it.
    const s = (this.data.stays.value() ?? []).filter(x => x._id !== this.id() && a < dayOf(x.endDate) && b > dayOf(x.startDate)).sort((x, y) => (x.startDate < y.startDate ? -1 : 1))[0];
    if (s && dayOf(s.startDate) <= a) e['a'] = this.t('stayForm.inTill', { place: this.loc(s.place), date: fmt(dayOf(s.endDate)) });
    else if (s) e['b'] = this.t('stayForm.inFromTill', { place: this.loc(s.place), from: fmt(dayOf(s.startDate)), till: fmt(dayOf(s.endDate)) });
    return e;
  }

  private go(step: number) {
    this.step.set(step);
    this.tried.set(false);
    setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus());
  }
  back() { if (this.step()) this.go(0); else this.router.navigate(['/admin/swamy']); }

  submit() {
    if (this.busy()) return;
    const bad = hasErrors(this.problems());
    this.tried.set(bad);
    if (bad) { this.step.set(0); afterNextRender(focusFirstError, { injector: this.injector }); }
    else if (this.ui.desktop() || this.step()) this.save();
    else this.go(1);
  }

  private async save() {
    const k = this.nudge.ask(this.mode, Object.fromEntries(LOC.map(k => [k, [this.tx[k](), this.wasTx[k]]])), () => this.save());
    if (k) { if (!this.ui.desktop()) this.step.set(k === 'place' ? 0 : 1); return; }
    const body: Record<string, unknown> = {}, m = this.mode();
    if (this.f.contact() !== this.was.contact) body['contact'] = this.f.contact().trim();
    for (const k of LOC) if (changed(m, this.tx[k](), this.wasTx[k])) body[k] = pack(m, this.tx[k](), this.wasTx[k]);
    if (this.moved()) { body['startDate'] = this.f.a(); body['endDate'] = this.f.b(); }
    if (this.id() && !Object.keys(body).length) return this.leave(this.t('common.nothingChanged'));
    await this.run('save', () => (this.id() ? this.api.patch('/schedule/' + this.id(), body) : this.api.post('/schedule', body)), this.t(this.id() ? 'common.savedSite' : 'common.onSite'));
  }

  async remove() {
    if (this.busy() || !(await this.ui.ask(this.t('stayForm.confirmDelete', { place: this.loc(this.wasTx.place), dates: span(this.was.a, this.was.b) }), this.t('common.delete')))) return;
    await this.run('delete', () => this.api.delete('/schedule/' + this.id()), this.t('stayForm.deleted'));
  }

  private async run(what: 'save' | 'delete', call: () => Promise<unknown>, done: string) {
    this.busy.set(what);
    try { await call(); await this.data.stays.load(); this.leave(done); }
    catch (e) { this.ui.say((e as Error).message); }
    this.busy.set('');
  }
  private leave(text: string) { this.router.navigate(['/admin/swamy']); this.ui.say(text); }
}
