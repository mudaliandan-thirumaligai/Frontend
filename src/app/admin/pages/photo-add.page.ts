import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { dayOf } from '../data/dates';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { LangPickComponent, NudgeComponent, TextComponent } from '../ui/lang.component';
import { pack, text, two, typed } from '../data/lang';
import { LocalizedPipe } from '../../shared/i18n/localized';
import { focusFirstError } from '../ui/form';
import { StepsComponent } from '../ui/steps.component';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { EventPickComponent, PhotoForm, PhotoFormComponent } from './photo-details.page';
import { Job, PhotoUpload, Pick } from './photo-upload';
import { nPhotos } from './photos.page';

const MAX = 100; // the server saves at most this many at a time
let n = 0;

/** addph() in docs/prototypes/admin.html: what they are, then the files, then the upload. */
@Component({
  selector: 'ad-photo-add',
  imports: [NgTemplateOutlet, AdIconComponent, ChipsComponent, LangPickComponent, TextComponent, NudgeComponent, LocalizedPipe, StepsComponent, PagerComponent, PhotoFormComponent, EventPickComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.addPhotos' | transloco }}</h1>
    <ng-template #about>
      <ad-chips [label]="('admin.photoAdd.from' | transloco)" [options]="[['yes', ('admin.photoAdd.yes' | transloco)], ['no', ('admin.photoAdd.no' | transloco)]]" [(value)]="from" />
      @if (from() === 'yes') {
        <ad-event-pick [(value)]="ev" [error]="evErr()" />
        @if (event() && !hasPlace()) { <ad-lang-pick [(value)]="f.mode" /><ad-text key="place" [label]="('admin.photoAdd.where' | transloco)" [mode]="f.mode()" [hint]="('admin.photoAdd.noPlace' | transloco)" [(value)]="place" [error]="placeErr()" /> }
        @else { <p class="sub">{{ 'admin.photoAdd.fromUtsavam' | transloco }}</p> }
      } @else { <ad-photo-form [f]="f" [label]="('admin.photoForm.whatMany' | transloco)" [whatFirst]="true" /> }
      <ad-nudge [n]="f.nudge" />
    </ng-template>
    <ng-template #pick>
      <input #file type="file" accept="image/*" multiple hidden (change)="choose(file)">
      <div class="row sp"><span class="lab">{{ (picks().length ? 'admin.photoAdd.nChosen' : 'admin.photoAdd.choose') | transloco:{ n: picks().length } }}</span><button class="btn sec" type="button" id="ph-choose" (click)="file.click()"><ad-icon name="photo" />{{ (picks().length ? 'admin.photoAdd.chooseMore' : 'admin.photoAdd.choose') | transloco }}</button></div>
      @if (pickErr()) { <span class="err" role="alert">{{ pickErr() }}</span> }
      @if (picks().length) {
        <div class="pics" [style.grid-template-columns]="ui.desktop() ? 'repeat(5,1fr)' : null">
          @for (p of shown(); track p.id) {
            <span style="position:relative"><img [src]="p.url" [alt]="p.file.name"><button type="button" [attr.aria-label]="'admin.photoAdd.remove' | transloco:{ name: p.file.name }" (click)="remove(p)" style="position:absolute;top:0;right:0;width:44px;height:44px;aspect-ratio:auto;border:0;border-radius:0 0 0 10px;background:#0b2533c0;color:#fff;display:flex;align-items:center;justify-content:center"><ad-icon name="x" /></button></span>
          }
        </div>
        <nm-pager [total]="picks().length" [per]="per()" [page]="page()" />
      } @else { <p class="sub">{{ 'admin.photoAdd.upTo' | transloco:{ max: ${MAX} } }}</p> }
    </ng-template>
    <ng-template #add><button class="btn pri" style="min-height:56px" type="button" (click)="save()">{{ picks().length ? (('admin.photoAdd.addN' | transloco:{ photos: nPhotos(picks().length) })) : ('admin.titles.addPhotos' | transloco) }}</button></ng-template>

    @if (up.jobs().length) {
      <div class="card col" style="flex-shrink:0;width:100%;max-width:760px">
        @if (up.busy()) {
          <h2 style="font-size:22px">{{ (up.busy() === 'send' ? 'admin.photoAdd.sending' : up.busy() === 'save' ? 'admin.photoAdd.savingPhotos' : 'admin.photoAdd.linkingPhotos') | transloco:{ sent: sent(), photos: nPhotos(up.jobs().length) } }}</h2>
          <div class="bar" style="flex:none;height:10px" role="progressbar" [attr.aria-label]="('admin.photoAdd.all' | transloco)" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="total()"><i [style.width.%]="total()"></i></div>
          <p class="sub">{{ 'admin.photoAdd.keepOpen' | transloco }}</p>
          <ng-container [ngTemplateOutlet]="tiles" [ngTemplateOutletContext]="{ $implicit: working() }" />
        } @else {
          @if (up.failed().length; as bad) {
            <h2 style="font-size:22px">{{ 'admin.photoAdd.couldNot' | transloco:{ photos: nPhotos(bad) } }}</h2>
            @if (up.added()) { <p class="sub">{{ (up.added() === 1 ? 'admin.photoAdd.savedOne' : 'admin.photoAdd.savedMany') | transloco:{ photos: nPhotos(up.added()) } }}</p> }
            @for (w of reasons(); track w) { <p class="err">{{ w }}</p> }
            <ng-container [ngTemplateOutlet]="tiles" [ngTemplateOutletContext]="{ $implicit: up.failed() }" />
          }
          @if (up.linkError()) {
            <h2 style="font-size:22px">{{ 'admin.photoAdd.notLinked' | transloco }}</h2>
            <p class="sub">{{ up.meta.utsavamName | localized }}</p>
            <p class="err">{{ up.linkError() }}</p>
          }
          <div class="row">
            @if (up.failed().length; as bad) { <button class="btn pri" type="button" (click)="up.retry()">{{ 'admin.photoAdd.retry' | transloco:{ photos: nPhotos(bad) } }}</button> }
            @else if (up.linkError()) { <button class="btn pri" type="button" (click)="up.linkAgain()">{{ 'admin.photoAdd.linkAgain' | transloco }}</button> }
            <button class="btn sec" type="button" (click)="leave()">{{ (up.failed().length ? (up.failed().length === 1 ? 'admin.photoAdd.leaveOne' : 'admin.photoAdd.leaveMany') : 'admin.photoAdd.leaveUnlinked') | transloco }}</button>
          </div>
        }
      </div>
    } @else if (ui.desktop()) {
      <div class="cols"><div class="card col"><ng-container [ngTemplateOutlet]="about" /></div><div class="card col"><ng-container [ngTemplateOutlet]="pick" /><ng-container [ngTemplateOutlet]="add" /></div></div>
    } @else {
      <ad-steps [names]="[('admin.photoAdd.stepAbout' | transloco), ('admin.photoAdd.stepPhotos' | transloco)]" [step]="step()" />
      @if (step() === 0) { <ng-container [ngTemplateOutlet]="about" /><button class="btn pri mt" type="button" (click)="next()">{{ 'admin.common.next' | transloco }}</button> }
      @else { <ng-container [ngTemplateOutlet]="pick" /><div class="mt" style="display:grid;grid-template-columns:auto 1fr;gap:8px"><button class="btn sec" type="button" (click)="go(0)">{{ 'admin.common.back' | transloco }}</button><ng-container [ngTemplateOutlet]="add" /></div> }
    }

    <ng-template #tiles let-list>
      <div class="pics">
        @for (j of list.slice(0, 6); track j.id) { <div style="min-width:0"><span class="thumb" style="display:block;aspect-ratio:1"><img [src]="j.url" [alt]="j.file.name"></span><div class="bar" style="margin-top:4px"><i [style.width.%]="j.pct"></i></div><span class="stepn">{{ 'admin.' + words[$any(j.stage)] | transloco }}</span></div> }
      </div>
      @if (list.length > 6) { <p class="sub">{{ 'admin.photoAdd.andMore' | transloco:{ n: list.length - 6 } }}</p> }
    </ng-template>`,
})
export class PhotoAddPage {
  ui = inject(AdminUi);
  up = inject(PhotoUpload);
  private data = inject(AdminData);
  private router = inject(Router);
  page = input(0, { transform: (v: unknown) => +(v || 0) });
  private t = inject(AdminText).t;
  nPhotos = (n: number) => nPhotos(this.t, n);
  words: Record<string, string> = { waiting: 'photoAdd.waiting', shrinking: 'photoAdd.shrinking', sending: 'photoAdd.sendingOne', sent: 'photoAdd.sent', done: 'photoAdd.done', failed: 'photoAdd.failed' };

  from = signal('yes');
  ev = signal('');
  evErr = signal('');
  place = signal(two(''));
  placeErr = signal('');
  f = new PhotoForm();
  picks = signal<Pick[]>([]);
  pickErr = signal('');
  step = signal(0);
  event = computed(() => (this.data.events.value() ?? []).find(e => e._id === this.ev()));
  hasPlace = computed(() => !!text(this.event()?.location));
  per = computed(() => (this.ui.desktop() ? 15 : 9));
  shown = computed(() => pageOf(this.picks(), this.per(), this.page()));

  private isSent = (j: Job) => j.stage === 'sent' || j.stage === 'done';
  sent = computed(() => this.up.jobs().filter(this.isSent).length);
  total = computed(() => Math.round(this.up.jobs().reduce((s, j) => s + (this.isSent(j) ? 100 : j.pct), 0) / this.up.jobs().length));
  /** The ones being sent first, then the ones still waiting. */
  working = computed(() => this.up.jobs().filter(j => !this.isSent(j)).sort((a, b) => b.pct - a.pct || a.id - b.id));
  reasons = computed(() => [...new Set(this.up.failed().map(j => j.why))]);

  constructor() {
    this.data.events.load();
    if (this.up.complete()) this.up.reset();
    effect(() => { if (this.up.complete()) untracked(() => this.leave()); });
  }

  choose(input: HTMLInputElement) {
    const files = [...(input.files ?? [])], images = files.filter(f => f.type.startsWith('image/'));
    input.value = '';
    if (!files.length) return;
    const room = MAX - this.picks().length;
    this.picks.update(l => [...l, ...images.slice(0, room).map(file => ({ id: ++n, file, url: URL.createObjectURL(file) }))]);
    this.pickErr.set(images.length > room ? this.t('photoAdd.onlyMax', { max: MAX }) : images.length < files.length ? this.t('photoAdd.notPhotos') : '');
  }
  remove(p: Pick) {
    URL.revokeObjectURL(p.url);
    this.picks.update(l => l.filter(x => x !== p));
    this.pickErr.set('');
    setTimeout(() => document.getElementById('ph-choose')?.focus());
  }

  next() { if (this.aboutOk()) this.go(1); else focusFirstError(); }
  go(step: number) { this.step.set(step); this.top(); }

  save() {
    const ok = this.aboutOk();
    if (!this.picks().length) this.pickErr.set(this.t('photoAdd.chooseOne'));
    if (!ok) return focusFirstError();
    if (!this.picks().length) return document.getElementById('ph-choose')?.focus();
    const asks = this.from() === 'yes' ? !this.hasPlace() && !!this.f.nudge.ask(this.f.mode, { place: [this.place(), two('')] }, () => this.save()) : this.f.ask(() => this.save());
    if (asks) { if (!this.ui.desktop()) this.step.set(0); return; }
    const e = this.from() === 'yes' ? this.event() : undefined, when = this.f.when(), none = two('');
    if (e) { this.up.start(this.picks(), { utsavamName: { en: two(e.name).en.slice(0, 120), ta: two(e.name).ta.slice(0, 120) }, year: +dayOf(e.startDate).slice(0, 4), location: this.hasPlace() ? e.location! : pack(this.f.mode(), this.place(), none)!, eventId: e._id }); }
    else {
      const { location, about } = this.f.texts();
      this.up.start(this.picks(), { utsavamName: { en: (about.en ?? '').slice(0, 120), ta: (about.ta ?? '').slice(0, 120) }, year: when.year ?? +when.takenOn!.slice(0, 4), location, takenOn: when.takenOn, about });
    }
    this.top();
  }

  leave() { this.up.reset(); this.router.navigate(['/admin/photos']); }

  private aboutOk() {
    if (this.from() === 'yes') {
      const e = this.event();
      this.evErr.set(e ? '' : this.t('common.chooseUtsavam'));
      this.placeErr.set(!e || this.hasPlace() || typed(this.f.mode(), this.place()) ? '' : this.t('common.writePlace'));
      return !this.evErr() && !this.placeErr();
    }
    const ok = this.f.check();
    // The server names the folder after this: it needs a letter or a number (Tamil is fine)
    const about = typed(this.f.mode(), this.f.about());
    if (about && !/[\p{L}\p{N}]/u.test(about)) { this.f.err.update(x => ({ ...x, about: this.t('photoForm.sayWhat') })); return false; }
    return ok;
  }
  private top() { setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }
}
