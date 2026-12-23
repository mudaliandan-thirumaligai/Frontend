import { Component, Injector, OnInit, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { dayOf, fmt, span, todayYmd } from '../data/dates';
import { Stay } from '../data/types';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { StepsComponent } from '../ui/steps.component';
import { HOMES } from '../../site/data/content';

type Field = 'place' | 'a' | 'b' | 'address' | 'contact' | 'additionalInfo';
type Values = Record<Field, string>;
const EMPTY: Values = { place: '', a: '', b: '', address: '', contact: '', additionalInfo: '' };
const isDay = (d: string) => /^(19|20)\d\d-\d\d-\d\d$/.test(d);

/** addstay() in docs/prototypes/admin.html: add a stay of Swamy, or change one. */
@Component({
  selector: 'ad-stay-form',
  imports: [NgTemplateOutlet, RouterLink, ChipsComponent, FieldComponent, StateComponent, StepsComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ id() ? 'Change a stay' : "Add Swamy's stay" }}</h1>
    <ng-template #main>
      <ad-chips label="Which Thirumaligai?" [options]="homes" [(value)]="f.place" />
      <ad-field label="Or another place" [(value)]="f.place" [error]="err()['place']" />
      <div class="g2"><ad-field label="From" type="date" [(value)]="f.a" [error]="err()['a']" /><ad-field label="Till" type="date" [(value)]="f.b" [error]="err()['b']" /></div>
      @if (over()) { <p class="sub">This stay is already over. That is fine if you are adding an old one.</p> }
    </ng-template>
    <ng-template #extra>
      <ad-field label="Address, if you like" [(value)]="f.address" />
      <ad-field label="Who to call, if you like" [(value)]="f.contact" hint="Visitors will see this name and number" />
      <ad-field label="Anything else, if you like" [(value)]="f.additionalInfo" />
    </ng-template>
    <ng-template #preview>
      <div class="pv"><span class="stepn">What visitors will see</span><div class="dark"><div class="eyebrow"><span>Where Swamy is</span></div><h2>{{ f.place().trim() || 'The place' }}</h2><p>{{ dates() || 'The dates' }}</p>@if (f.address().trim(); as x) { <p>{{ x }}</p> }@if (f.additionalInfo().trim(); as x) { <p>{{ x }}</p> }@if (f.contact().trim(); as x) { <p>To meet him: {{ x }}</p> }</div></div>
    </ng-template>
    <ng-template #save><button class="btn pri" [class.big]="ui.desktop()" type="submit" [disabled]="busy()">{{ busy() === 'save' ? 'Saving…' : id() ? 'Save the change' : 'Put it on the site' }}</button></ng-template>
    <ng-template #del>@if (id()) { <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove()">{{ busy() === 'delete' ? 'Deleting…' : 'Delete this stay' }}</button> }</ng-template>

    <ad-state [of]="record">
      @if (record.value() !== null) {
        @if (id() && !record.value()) {
          <div class="card col"><b>This stay was not found</b><p class="sub">It may have been deleted.</p><div class="row"><a class="btn sec" routerLink="/admin/swamy">Where Swamy is</a></div></div>
        } @else {
          <form style="display:contents" novalidate (submit)="$event.preventDefault(); submit()">
            @if (ui.desktop()) {
              <div class="cols"><div class="card col"><ng-container [ngTemplateOutlet]="main" /><ng-container [ngTemplateOutlet]="extra" /></div><div class="col"><ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="save" /><ng-container [ngTemplateOutlet]="del" /></div></div>
            } @else {
              <ad-steps [names]="['Where and when', 'Details']" [step]="step()" />
              @if (step()) { <ng-container [ngTemplateOutlet]="extra" /><ng-container [ngTemplateOutlet]="preview" /><ng-container [ngTemplateOutlet]="del" /> } @else { <ng-container [ngTemplateOutlet]="main" /> }
              <div class="g2 mt">
                <button class="btn sec" type="button" [disabled]="busy()" (click)="back()">Back</button>
                @if (step()) { <ng-container [ngTemplateOutlet]="save" /> } @else { <button class="btn pri" type="submit">Next</button> }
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
  id = input('');

  homes = HOMES.map(h => [h[0], h[0]] as const);
  f = Object.fromEntries(Object.keys(EMPTY).map(k => [k, signal('')])) as Record<Field, ReturnType<typeof signal<string>>>;
  /** The fields as they came from the backend; only what differs is sent. */
  private was = EMPTY;
  /** Problems show after the first try, and go away as they are put right. */
  private tried = signal(false);
  err = computed<Errors>(() => (this.tried() ? this.problems() : {}));
  step = signal(0);
  busy = signal<'' | 'save' | 'delete'>('');

  dates = computed(() => { const a = this.f.a(), b = this.f.b(); return isDay(a) ? span(a, isDay(b) ? b : '') : ''; });
  over = computed(() => isDay(this.f.b()) && this.f.b() < todayYmd() && this.moved());

  /** The stay being changed: undefined when it is a new one, or was not found. Needs all stays, to see that they don't overlap. */
  record = new Res<Stay | undefined>(async () => {
    await this.data.stays.load();
    const all = this.data.stays.value();
    if (!all) throw new Error(this.data.stays.error());
    const s = all.find(x => x._id === this.id());
    if (s) {
      this.was = { place: s.place, a: dayOf(s.startDate), b: dayOf(s.endDate), address: s.address ?? '', contact: s.contact ?? '', additionalInfo: s.additionalInfo ?? '' };
      for (const k of Object.keys(EMPTY) as Field[]) this.f[k].set(this.was[k]);
    }
    return s;
  });

  ngOnInit() { this.record.load(); }

  private moved() { return this.f.a() !== this.was.a || this.f.b() !== this.was.b; }

  private problems(): Errors {
    const a = this.f.a(), b = this.f.b(), e: Errors = {};
    if (!this.f.place().trim()) e['place'] = 'Please choose a place';
    if (this.id() && !this.moved()) return e;
    if (!a) e['a'] = 'Please choose the day'; else if (!isDay(a)) e['a'] = 'Please check the year';
    if (!b) e['b'] = 'Please choose the day'; else if (!isDay(b)) e['b'] = 'Please check the year'; else if (a && b < a) e['b'] = 'This is before the first day';
    if (e['a'] || e['b']) return e;
    // Two stays may meet on one day: he travels on it.
    const s = (this.data.stays.value() ?? []).filter(x => x._id !== this.id() && a < dayOf(x.endDate) && b > dayOf(x.startDate)).sort((x, y) => (x.startDate < y.startDate ? -1 : 1))[0];
    if (s && dayOf(s.startDate) <= a) e['a'] = `Swamy is in ${s.place} till ${fmt(dayOf(s.endDate))}`;
    else if (s) e['b'] = `Swamy is in ${s.place} from ${fmt(dayOf(s.startDate))} till ${fmt(dayOf(s.endDate))}`;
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
    const body: Partial<Stay> = {};
    for (const k of ['place', 'address', 'contact', 'additionalInfo'] as const) if (this.f[k]() !== this.was[k]) body[k] = this.f[k]().trim();
    if (this.moved()) { body.startDate = this.f.a(); body.endDate = this.f.b(); }
    if (this.id() && !Object.keys(body).length) return this.leave('Nothing was changed.');
    await this.run('save', () => (this.id() ? this.api.patch('/schedule/' + this.id(), body) : this.api.post('/schedule', body)), this.id() ? 'Saved. The site is updated.' : 'It is on the site now.');
  }

  async remove() {
    if (this.busy() || !(await this.ui.ask(`Delete the stay in ${this.was.place}, ${span(this.was.a, this.was.b)}?`, 'Delete'))) return;
    await this.run('delete', () => this.api.delete('/schedule/' + this.id()), 'The stay is deleted.');
  }

  private async run(what: 'save' | 'delete', call: () => Promise<unknown>, done: string) {
    this.busy.set(what);
    try { await call(); await this.data.stays.load(); this.leave(done); }
    catch (e) { this.ui.say((e as Error).message); }
    this.busy.set('');
  }
  private leave(text: string) { this.router.navigate(['/admin/swamy']); this.ui.say(text); }
}
