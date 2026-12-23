import { Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { AdEvent, Photo } from '../data/types';
import { dayOf, mon, todayYmd } from '../data/dates';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { LangPickComponent, Nudge, NudgeComponent, TextComponent } from '../ui/lang.component';
import { Mode, modeOf, pack, realTa, text, two, typed } from '../data/lang';
import { LocalizedPipe } from '../../shared/i18n/localized';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { nPhotos, photosChanged, setKey, sized } from './photos.page';

/** When, where and what: the same questions for new photos, photos without details and an album. */
export class PhotoForm {
  private t = inject(AdminText).t;
  prec = signal('day');
  day = signal('');
  year = signal('');
  place = signal(two(''));
  about = signal(two(''));
  /** The languages the admin writes in; those of the photos as filled in, which stay for the language not shown. */
  mode = signal<Mode>('en');
  saved = signal<Mode | ''>('');
  private was = { place: two(''), about: two('') };
  readonly nudge = new Nudge();
  err = signal<Errors>({});

  fill(p: Photo) {
    const day = dayOf(p.takenOn);
    this.prec.set(day ? 'day' : 'year');
    this.day.set(day);
    this.year.set(String(p.year || ''));
    this.was = { place: two(p.location), about: two(text(p.about) ? p.about : p.utsavamName) };
    this.place.set(this.was.place);
    this.about.set(this.was.about);
    const m = modeOf([this.was.place, this.was.about]);
    this.mode.set(m);
    this.saved.set(m);
    this.err.set({});
    this.nudge.reset();
  }
  check() {
    const now = todayYmd(), exact = this.prec() === 'day', d = this.day(), y = this.year().trim();
    this.err.set({
      when: exact ? (!d ? this.t('common.chooseDay') : d > now ? this.t('photoForm.future') : d < '1900' ? this.t('photoForm.after1900') : '')
        : !/^\d{4}$/.test(y) ? this.t('photoForm.writeYear') : +y < 1900 || y > now.slice(0, 4) ? this.t('photoForm.yearRange', { year: now.slice(0, 4) }) : '',
      place: !typed(this.mode(), this.place()) ? this.t('common.writePlace') : [this.place().en, realTa(this.place().ta) ? this.place().ta : ''].some(s => s.trim().length > 120) ? this.t('photoForm.shorter') : '',
      about: typed(this.mode(), this.about()) ? '' : this.t('photoForm.sayWhat'),
    });
    return !hasErrors(this.err());
  }
  /** The date or the year, never both: the server refuses both. */
  when() { return this.prec() === 'day' ? { takenOn: this.day() } : { year: +this.year() }; }
  /** Where and what, as sent: the language not shown stays as it was. Only after check(), so neither is empty. */
  /** Before saving: true while asking for the other language too. */
  ask(save: () => void) { return !!this.nudge.ask(this.mode, { about: [this.about(), this.was.about], place: [this.place(), this.was.place] }, save); }
  texts() { const m = this.mode(); return { location: pack(m, this.place(), this.was.place)!, about: pack(m, this.about(), this.was.about)! }; }
}

@Component({
  selector: 'ad-photo-form',
  imports: [NgTemplateOutlet, ChipsComponent, FieldComponent, LangPickComponent, TextComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <ad-lang-pick [(value)]="f().mode" [saved]="f().saved()" />
    <ng-template #what><ad-text key="about" [label]="label() || ('admin.photoForm.whatOne' | transloco)" [mode]="f().mode()" [(value)]="f().about" [error]="f().err()['about']" [hint]="hint()" /></ng-template>
    @if (whatFirst()) { <ng-container [ngTemplateOutlet]="what" /> }
    <ad-chips [label]="('admin.photoForm.howWell' | transloco)" [options]="[['day', ('admin.photoForm.exact' | transloco)], ['year', ('admin.photoForm.aboutYear' | transloco)]]" [(value)]="f().prec" />
    <div class="g2" style="align-items:start">
      @if (f().prec() === 'day') { <ad-field [label]="('admin.photoForm.whichDay' | transloco)" type="date" [max]="today" [(value)]="f().day" [error]="f().err()['when']" /> }
      @else { <ad-field [label]="('admin.photoForm.whichYear' | transloco)" inputmode="numeric" [(value)]="f().year" [error]="f().err()['when']" /> }
      @if (f().mode() !== 'both') { <ad-text key="place" [label]="('admin.photoForm.where' | transloco)" [mode]="f().mode()" [(value)]="f().place" [error]="f().err()['place']" /> }
    </div>
    @if (f().mode() === 'both') { <ad-text key="place" [label]="('admin.photoForm.where' | transloco)" [mode]="'both'" [(value)]="f().place" [error]="f().err()['place']" /> }
    @if (!whatFirst()) { <ng-container [ngTemplateOutlet]="what" /> }`,
})
export class PhotoFormComponent {
  f = input.required<PhotoForm>();
  /** Empty: "What does it show?" */
  label = input('');
  hint = input('');
  whatFirst = input(false);
  today = todayYmd();
}

/** Choose an utsavam: a few likely ones as buttons, and all of them by year in a list. */
@Component({
  selector: 'ad-event-pick',
  imports: [ChipsComponent, StateComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <ad-state [of]="data.events">
      @if (chips().length) { <ad-chips [label]="('admin.eventPick.which' | transloco)" [options]="chips()" [(value)]="value" /> }
      <div class="field" [class.bad]="error()">
        <label [for]="id">{{ (chips().length ? 'admin.eventPick.orAll' : 'admin.eventPick.whichUtsavam') | transloco }}</label>
        <select [id]="id" (change)="value.set($any($event.target).value)" [attr.aria-invalid]="error() ? true : null" [attr.aria-describedby]="error() ? id + '-n' : null">
          <option value="" [selected]="!value()">{{ 'admin.eventPick.choose' | transloco }}</option>
          @for (y of years(); track y[0]) { <optgroup [label]="y[0]">@for (e of y[1]; track e._id) { <option [value]="e._id" [selected]="e._id === value()">{{ e.name | localized }} · {{ short(e) }}</option> }</optgroup> }
        </select>
        @if (error()) { <span class="err" [id]="id + '-n'">{{ error() }}</span> }
      </div>
    </ad-state>`,
})
export class EventPickComponent {
  data = inject(AdminData);
  private ui = inject(AdminUi);
  private loc = inject(AdminText).loc;
  id = 'ad-pick';
  value = model('');
  error = input<string | undefined>('');
  /** Suggest utsavams for this photo; without it, the ones on now or just past. */
  like = input<Photo>();
  short = (e: AdEvent) => { const d = dayOf(e.startDate); return `${+d.slice(8)} ${mon(d)}`; };
  chips = computed(() => {
    const today = todayYmd(), p = this.like(), latest = [...(this.data.events.value() ?? [])].sort((a, b) => (a.startDate < b.startDate ? 1 : -1));
    const past = latest.filter(e => dayOf(e.startDate) <= today), later = latest.filter(e => dayOf(e.startDate) > today).reverse();
    const same = (e: AdEvent) => text(e.name).toLowerCase() === text(p!.utsavamName).toLowerCase();
    const list = p ? latest.filter(e => dayOf(e.startDate).slice(0, 4) === String(p.year) && e._id !== p.eventId).sort((a, b) => +same(b) - +same(a)) : [...past, ...later];
    return list.slice(0, this.ui.desktop() ? 4 : 3).map(e => [e._id, `${this.loc(e.name)} · ${this.short(e)}`] as const);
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
  imports: [AdIconComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:block' },
  template: `
    <div style="display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;align-items:center">
      <button class="ib" style="min-width:44px" type="button" [attr.aria-label]="('admin.photoView.previous' | transloco)" [disabled]="!i()" [style.opacity]="i() ? 1 : .4" (click)="i.set(i() - 1)"><ad-icon name="back" /></button>
      <div class="big-photo" [style.height]="height()"><img [src]="sized(photos()[i()].url, 'w_1200,h_1200,c_limit')" [alt]="'admin.photoView.alt' | transloco:{ i: i() + 1, n: photos().length, name: (photos()[i()].utsavamName | localized) }"></div>
      <button class="ib" style="min-width:44px" type="button" [attr.aria-label]="('admin.photoView.next' | transloco)" [disabled]="i() >= photos().length - 1" [style.opacity]="i() < photos().length - 1 ? 1 : .4" (click)="i.set(i() + 1)"><ad-icon name="fwd" /></button>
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
  imports: [NgTemplateOutlet, RouterLink, ChipsComponent, StateComponent, NudgeComponent, PhotoFormComponent, EventPickComponent, PhotoViewComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">{{ 'admin.photoDetails.title' | transloco }}</h1>@if (data.needs().length; as n) { <span class="stepn">{{ 'admin.photoDetails.left' | transloco:{ photos: nPhotos(n) } }}</span> }</div>
    <ad-state [of]="data.photos">
      @if (set(); as s) {
        <ng-template #look>
          <div class="col" style="gap:4px;flex-shrink:0">
            <b style="line-height:1.3">{{ s[0].utsavamName | localized }} · {{ s[0].year }} · {{ s[0].location | localized }}</b>
            <ad-photo-view [photos]="s" [i]="at()" (iChange)="i.set($event)" [height]="ui.desktop() ? '440px' : big() ? 'calc(100dvh - 300px)' : 'clamp(90px,14vh,110px)'" />
            <div class="row sp"><span class="stepn">{{ 'admin.photoDetails.count' | transloco:{ i: at() + 1, n: s.length } }}</span>@if (!ui.desktop()) { <button class="textlink" type="button" (click)="big.set(!big())">{{ (big() ? 'admin.photoDetails.backToDetails' : 'admin.photoDetails.larger') | transloco }}</button> }</div>
          </div>
        </ng-template>
        <ng-template #form>
          @if (listed()) { <ad-event-pick [like]="s[0]" [(value)]="ev" [error]="evErr()" /> }
          @else { <ad-photo-form [f]="f" [hint]="ui.desktop() ? ('admin.photoDetails.whoHint' | transloco) : ''" /> }
          @if (s.length > 1) { <ad-chips [label]="('admin.photoDetails.useFor' | transloco)" [options]="scopes()" [(value)]="scope" /> }
          <button class="textlink" style="align-self:flex-start;text-align:left" type="button" (click)="listed.set(!listed())">{{ (listed() ? 'admin.photoDetails.notListed' : 'admin.photoDetails.listed') | transloco }}</button>
          @if (!listed()) { <ad-nudge [n]="f.nudge" [busy]="busy()" /> }
          <div class="g2 mt"><button class="btn sec" type="button" [disabled]="busy()" (click)="skip()">{{ (sets().length > 1 ? 'admin.photoDetails.skip' : 'admin.photoDetails.notNow') | transloco }}</button><button class="btn pri" type="button" [disabled]="busy()" (click)="save()">{{ (busy() ? 'admin.common.saving' : 'admin.common.save') | transloco }}</button></div>
        </ng-template>
        @if (ui.desktop()) { <div class="cols"><ng-container [ngTemplateOutlet]="look" /><div class="card col"><ng-container [ngTemplateOutlet]="form" /></div></div> }
        @else { <ng-container [ngTemplateOutlet]="look" />@if (!big()) { <ng-container [ngTemplateOutlet]="form" /> } }
      } @else {
        <div class="card col" style="flex-shrink:0"><b>{{ 'admin.photoDetails.allDone' | transloco }}</b><p class="sub">{{ 'admin.photoDetails.nothingLeft' | transloco }}</p><div class="row"><a class="btn sec" routerLink="/admin/photos">{{ 'admin.photoDetails.seeAlbums' | transloco }}</a></div></div>
      }
    </ad-state>`,
})
export class PhotoDetailsPage {
  data = inject(AdminData);
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  private t = inject(AdminText).t;
  nPhotos = (n: number) => nPhotos(this.t, n);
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
  scopes = computed((): [string, string][] => [['all', this.t('photoDetails.allSet', { n: this.set().length })], ['one', this.t('photoDetails.onlyThis')]]);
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
    if (this.listed()) this.evErr.set(this.ev() ? '' : this.t('common.chooseUtsavam'));
    if (this.listed() ? this.evErr() : !this.f.check()) return focusFirstError();
    if (!this.listed() && this.f.ask(() => this.save())) return;
    this.busy.set(true);
    try {
      if (this.listed()) {
        const eventId = this.ev();
        await this.api.post('/gallery/admin/link', { photoIds: ids, eventId });
        photosChanged(this.data, ids, { eventId });
        this.ui.say(this.t('photoDetails.linked', { photos: this.nPhotos(ids.length) }));
      } else {
        await saveDetails(this.api, this.data, ids, this.f);
        this.ui.say(this.t('photoDetails.savedFor', { photos: this.nPhotos(ids.length) }));
        if (one && this.set()) { this.f.about.set(two(this.set()[0].utsavamName)); this.f.nudge.reset(); }
      }
      this.top();
    } catch (e) { this.ui.say((e as Error).message); }
    finally { this.busy.set(false); }
  }

  private top() { setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }
}

/** Save what the form says for these photos. Throws an ApiError when the server says no. */
export async function saveDetails(api: AdminApi, data: AdminData, ids: string[], f: PhotoForm) {
  const when = f.when(), { location, about } = f.texts();
  await api.patch('/gallery/admin/details', { photoIds: ids, ...when, location, about });
  photosChanged(data, ids, { location, about, takenOn: when.takenOn, year: when.year ?? +when.takenOn!.slice(0, 4) });
}
