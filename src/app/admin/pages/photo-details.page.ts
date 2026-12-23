import { Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { AdEvent, Photo } from '../data/types';
import { dayOf, mon, todayYmd } from '../data/dates';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { nPhotos, photosChanged, setKey, sized } from './photos.page';

/** When, where and what: the same questions for new photos, photos without details and an album. */
export class PhotoForm {
  prec = signal('day');
  day = signal('');
  year = signal('');
  place = signal('');
  about = signal('');
  err = signal<Errors>({});

  fill(p: Photo) {
    const day = dayOf(p.takenOn);
    this.prec.set(day ? 'day' : 'year');
    this.day.set(day);
    this.year.set(String(p.year || ''));
    this.place.set(p.location || '');
    this.about.set(p.about || p.utsavamName || '');
    this.err.set({});
  }
  check() {
    const now = todayYmd(), exact = this.prec() === 'day', d = this.day(), y = this.year().trim();
    this.err.set({
      when: exact ? (!d ? 'Please choose the day' : d > now ? 'This day is still to come' : d < '1900' ? 'Please choose a day after 1900' : '')
        : !/^\d{4}$/.test(y) ? 'Please write the year, like 1985' : +y < 1900 || y > now.slice(0, 4) ? `Please write a year from 1900 to ${now.slice(0, 4)}` : '',
      place: !this.place().trim() ? 'Please write the place' : this.place().trim().length > 120 ? 'Please make this shorter' : '',
      about: this.about().trim() ? '' : 'Please say what the photos show',
    });
    return !hasErrors(this.err());
  }
  /** The date or the year, never both: the server refuses both. */
  when() { return this.prec() === 'day' ? { takenOn: this.day() } : { year: +this.year() }; }
}

@Component({
  selector: 'ad-photo-form',
  imports: [NgTemplateOutlet, ChipsComponent, FieldComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #what><ad-field [label]="label()" [(value)]="f().about" [error]="f().err()['about']" [hint]="hint()" /></ng-template>
    @if (whatFirst()) { <ng-container [ngTemplateOutlet]="what" /> }
    <ad-chips label="How well do you know the date?" [options]="precs" [(value)]="f().prec" />
    <div class="g2" style="align-items:start">
      @if (f().prec() === 'day') { <ad-field label="Which day?" type="date" [max]="today" [(value)]="f().day" [error]="f().err()['when']" /> }
      @else { <ad-field label="About which year?" inputmode="numeric" [(value)]="f().year" [error]="f().err()['when']" /> }
      <ad-field label="Where?" [(value)]="f().place" [error]="f().err()['place']" />
    </div>
    @if (!whatFirst()) { <ng-container [ngTemplateOutlet]="what" /> }`,
})
export class PhotoFormComponent {
  f = input.required<PhotoForm>();
  label = input('What does it show?');
  hint = input('');
  whatFirst = input(false);
  today = todayYmd();
  precs: [string, string][] = [['day', 'The exact day'], ['year', 'About the year']];
}

/** Choose an utsavam: a few likely ones as buttons, and all of them by year in a list. */
@Component({
  selector: 'ad-event-pick',
  imports: [ChipsComponent, StateComponent],
  host: { style: 'display:contents' },
  template: `
    <ad-state [of]="data.events">
      @if (chips().length) { <ad-chips label="Which one?" [options]="chips()" [(value)]="value" /> }
      <div class="field" [class.bad]="error()">
        <label [for]="id">{{ chips().length ? 'Or choose from all utsavams' : 'Which utsavam?' }}</label>
        <select [id]="id" (change)="value.set($any($event.target).value)" [attr.aria-invalid]="error() ? true : null" [attr.aria-describedby]="error() ? id + '-n' : null">
          <option value="" [selected]="!value()">Choose…</option>
          @for (y of years(); track y[0]) { <optgroup [label]="y[0]">@for (e of y[1]; track e._id) { <option [value]="e._id" [selected]="e._id === value()">{{ e.name }} · {{ short(e) }}</option> }</optgroup> }
        </select>
        @if (error()) { <span class="err" [id]="id + '-n'">{{ error() }}</span> }
      </div>
    </ad-state>`,
})
export class EventPickComponent {
  data = inject(AdminData);
  private ui = inject(AdminUi);
  id = 'ad-pick';
  value = model('');
  error = input<string | undefined>('');
  /** Suggest utsavams for this photo; without it, the ones on now or just past. */
  like = input<Photo>();
  short = (e: AdEvent) => { const d = dayOf(e.startDate); return `${+d.slice(8)} ${mon(d)}`; };
  chips = computed(() => {
    const today = todayYmd(), p = this.like(), latest = [...(this.data.events.value() ?? [])].sort((a, b) => (a.startDate < b.startDate ? 1 : -1));
    const past = latest.filter(e => dayOf(e.startDate) <= today), later = latest.filter(e => dayOf(e.startDate) > today).reverse();
    const same = (e: AdEvent) => e.name.trim().toLowerCase() === p!.utsavamName.trim().toLowerCase();
    const list = p ? latest.filter(e => dayOf(e.startDate).slice(0, 4) === String(p.year) && e._id !== p.eventId).sort((a, b) => +same(b) - +same(a)) : [...past, ...later];
    return list.slice(0, this.ui.desktop() ? 4 : 3).map(e => [e._id, `${e.name} · ${this.short(e)}`] as const);
  });
  years = computed(() => {
    const by = new Map<string, AdEvent[]>();
    for (const e of [...(this.data.events.value() ?? [])].sort((a, b) => (a.startDate < b.startDate ? 1 : -1))) { const y = dayOf(e.startDate).slice(0, 4); by.set(y, [...(by.get(y) ?? []), e]); }
    return [...by];
  });
}

/** One large photo with Previous and Next. */
@Component({
  selector: 'ad-photo-view',
  imports: [AdIconComponent],
  host: { style: 'display:block' },
  template: `
    <div style="display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;align-items:center">
      <button class="ib" style="min-width:44px" type="button" aria-label="Previous photo" [disabled]="!i()" [style.opacity]="i() ? 1 : .4" (click)="i.set(i() - 1)"><ad-icon name="back" /></button>
      <div class="big-photo" [style.height]="height()"><img [src]="sized(photos()[i()].url, 'w_1200,h_1200,c_limit')" [alt]="'Photo ' + (i() + 1) + ' of ' + photos().length + ', ' + photos()[i()].utsavamName"></div>
      <button class="ib" style="min-width:44px" type="button" aria-label="Next photo" [disabled]="i() >= photos().length - 1" [style.opacity]="i() < photos().length - 1 ? 1 : .4" (click)="i.set(i() + 1)"><ad-icon name="fwd" /></button>
    </div>`,
})
export class PhotoViewComponent {
  photos = input.required<Photo[]>();
  i = model.required<number>();
  height = input.required<string>();
  sized = sized;
}

/** need() in docs/prototypes/admin.html, one set of photos from the same occasion at a time. */
@Component({
  selector: 'ad-photo-details',
  imports: [NgTemplateOutlet, RouterLink, ChipsComponent, StateComponent, PhotoFormComponent, EventPickComponent, PhotoViewComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">Photo details</h1>@if (data.needs().length; as n) { <span class="stepn">{{ nPhotos(n) }} left</span> }</div>
    <ad-state [of]="data.photos">
      @if (set(); as s) {
        <ng-template #look>
          <div class="col" style="gap:4px;flex-shrink:0">
            <b style="line-height:1.3">{{ s[0].utsavamName }} · {{ s[0].year }} · {{ s[0].location }}</b>
            <ad-photo-view [photos]="s" [i]="at()" (iChange)="i.set($event)" [height]="ui.desktop() ? '440px' : big() ? 'calc(100dvh - 300px)' : 'clamp(90px,14vh,110px)'" />
            <div class="row sp"><span class="stepn">Photo {{ at() + 1 }} of {{ s.length }}</span>@if (!ui.desktop()) { <button class="textlink" type="button" (click)="big.set(!big())">{{ big() ? 'Back to the details' : 'See it larger' }}</button> }</div>
          </div>
        </ng-template>
        <ng-template #form>
          @if (listed()) { <ad-event-pick [like]="s[0]" [(value)]="ev" [error]="evErr()" /> }
          @else { <ad-photo-form [f]="f" [hint]="ui.desktop() ? 'Who is in it, and why it matters' : ''" /> }
          @if (s.length > 1) { <ad-chips label="Use this for" [options]="scopes()" [(value)]="scope" /> }
          <button class="textlink" style="align-self:flex-start;text-align:left" type="button" (click)="listed.set(!listed())">{{ listed() ? 'They are not from a listed utsavam' : 'They are from a listed utsavam' }}</button>
          <div class="g2 mt"><button class="btn sec" type="button" [disabled]="busy()" (click)="skip()">{{ sets().length > 1 ? 'Skip for now' : 'Not now' }}</button><button class="btn pri" type="button" [disabled]="busy()" (click)="save()">{{ busy() ? 'Saving…' : 'Save' }}</button></div>
        </ng-template>
        @if (ui.desktop()) { <div class="cols"><ng-container [ngTemplateOutlet]="look" /><div class="card col"><ng-container [ngTemplateOutlet]="form" /></div></div> }
        @else { <ng-container [ngTemplateOutlet]="look" />@if (!big()) { <ng-container [ngTemplateOutlet]="form" /> } }
      } @else {
        <div class="card col" style="flex-shrink:0"><b>All photos have their details.</b><p class="sub">There is nothing left to fill in.</p><div class="row"><a class="btn sec" routerLink="/admin/photos">See the albums</a></div></div>
      }
    </ad-state>`,
})
export class PhotoDetailsPage {
  data = inject(AdminData);
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  nPhotos = nPhotos;
  f = new PhotoForm();
  i = signal(0);
  big = signal(false);
  scope = signal('all');
  listed = signal(false);
  ev = signal('');
  evErr = signal('');
  busy = signal(false);
  /** Sets put off for now, the latest last. */
  private skipped = signal<string[]>([]);
  sets = computed(() => {
    const by = new Map<string, Photo[]>(), late = this.skipped();
    for (const p of this.data.needs()) by.set(setKey(p), [...(by.get(setKey(p)) ?? []), p]);
    return [...by].sort((a, b) => late.indexOf(a[0]) - late.indexOf(b[0])).map(x => x[1]);
  });
  set = computed(() => this.sets()[0]);
  at = computed(() => Math.min(this.i(), this.set().length - 1));
  scopes = computed((): [string, string][] => [['all', `All ${this.set().length} photos of this set`], ['one', 'Only this photo']]);
  private key = computed(() => (this.set() ? setKey(this.set()[0]) : ''));

  constructor() {
    this.data.photos.load();
    this.data.events.load();
    // A new set starts with what is already stored for it
    effect(() => {
      if (!this.key()) return;
      untracked(() => { this.f.fill(this.set()[0]); this.i.set(0); this.big.set(false); this.scope.set('all'); this.listed.set(false); this.ev.set(''); this.evErr.set(''); });
    });
  }

  skip() {
    const k = this.key();
    if (this.sets().length < 2) { this.router.navigate(['/admin/photos']); return; }
    this.skipped.update(l => [...l.filter(x => x !== k), k]);
    this.top();
  }

  async save() {
    if (this.busy()) return;
    const one = this.scope() === 'one' && this.set().length > 1;
    const ids = (one ? [this.set()[this.at()]] : this.set()).map(p => p._id);
    if (this.listed()) this.evErr.set(this.ev() ? '' : 'Please choose the utsavam');
    if (this.listed() ? this.evErr() : !this.f.check()) return focusFirstError();
    this.busy.set(true);
    try {
      if (this.listed()) {
        const eventId = this.ev();
        await this.api.post('/gallery/admin/link', { photoIds: ids, eventId });
        photosChanged(this.data, ids, { eventId });
        this.ui.say(`${nPhotos(ids.length)} linked to the utsavam`);
      } else {
        await saveDetails(this.api, this.data, ids, this.f);
        this.ui.say(`Saved for ${nPhotos(ids.length)}`);
        if (one && this.set()) this.f.about.set(this.set()[0].utsavamName);
      }
      this.top();
    } catch (e) { this.ui.say((e as Error).message); }
    finally { this.busy.set(false); }
  }

  private top() { setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }
}

/** Save what the form says for these photos. Throws an ApiError when the server says no. */
export async function saveDetails(api: AdminApi, data: AdminData, ids: string[], f: PhotoForm) {
  const when = f.when(), location = f.place().trim(), about = f.about().trim();
  await api.patch('/gallery/admin/details', { photoIds: ids, ...when, location, about });
  photosChanged(data, ids, { location, about, takenOn: when.takenOn, year: when.year ?? +when.takenOn!.slice(0, 4) });
}
