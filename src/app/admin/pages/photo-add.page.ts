import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { dayOf } from '../data/dates';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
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
  imports: [NgTemplateOutlet, AdIconComponent, ChipsComponent, FieldComponent, StepsComponent, PagerComponent, PhotoFormComponent, EventPickComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Add photos</h1>
    <ng-template #about>
      <ad-chips label="Are they from an utsavam?" [options]="yesNo" [(value)]="from" />
      @if (from() === 'yes') {
        <ad-event-pick [(value)]="ev" [error]="evErr()" />
        @if (event() && !event()!.location) { <ad-field label="Where was it?" hint="This utsavam has no place yet" [(value)]="place" [error]="placeErr()" /> }
        @else { <p class="sub">The date and place come from the utsavam.</p> }
      } @else { <ad-photo-form [f]="f" label="What do they show?" [whatFirst]="true" /> }
    </ng-template>
    <ng-template #pick>
      <input #file type="file" accept="image/*" multiple hidden (change)="choose(file)">
      <div class="row sp"><span class="lab">{{ picks().length ? picks().length + ' chosen' : 'Choose photos' }}</span><button class="btn sec" type="button" id="ph-choose" (click)="file.click()"><ad-icon name="photo" />{{ picks().length ? 'Choose more' : 'Choose photos' }}</button></div>
      @if (pickErr()) { <span class="err" role="alert">{{ pickErr() }}</span> }
      @if (picks().length) {
        <div class="pics" [style.grid-template-columns]="ui.desktop() ? 'repeat(5,1fr)' : null">
          @for (p of shown(); track p.id) {
            <span style="position:relative"><img [src]="p.url" [alt]="p.file.name"><button type="button" [attr.aria-label]="'Remove ' + p.file.name" (click)="remove(p)" style="position:absolute;top:0;right:0;width:44px;height:44px;aspect-ratio:auto;border:0;border-radius:0 0 0 10px;background:#0b2533c0;color:#fff;display:flex;align-items:center;justify-content:center"><ad-icon name="x" /></button></span>
          }
        </div>
        <nm-pager [total]="picks().length" [per]="per()" [page]="page()" />
      } @else { <p class="sub">You can choose up to ${MAX} at a time. Large photos are made smaller before they are sent.</p> }
    </ng-template>
    <ng-template #add><button class="btn pri" style="min-height:56px" type="button" (click)="save()">{{ picks().length ? 'Add ' + nPhotos(picks().length) : 'Add photos' }}</button></ng-template>

    @if (up.jobs().length) {
      <div class="card col" style="flex-shrink:0;width:100%;max-width:760px">
        @if (up.busy()) {
          <h2 style="font-size:22px">{{ up.busy() === 'send' ? 'Sending ' + sent() + ' of ' + nPhotos(up.jobs().length) : up.busy() === 'save' ? 'Saving the photos…' : 'Linking them to the utsavam…' }}</h2>
          <div class="bar" style="flex:none;height:10px" role="progressbar" aria-label="All photos" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="total()"><i [style.width.%]="total()"></i></div>
          <p class="sub">Please keep this window open till they are all added.</p>
          <ng-container [ngTemplateOutlet]="tiles" [ngTemplateOutletContext]="{ $implicit: working() }" />
        } @else {
          @if (up.failed().length; as bad) {
            <h2 style="font-size:22px">{{ nPhotos(bad) }} could not be added</h2>
            @if (up.added()) { <p class="sub">{{ nPhotos(up.added()) }} {{ up.added() === 1 ? 'is' : 'are' }} already saved.</p> }
            @for (w of reasons(); track w) { <p class="err">{{ w }}</p> }
            <ng-container [ngTemplateOutlet]="tiles" [ngTemplateOutletContext]="{ $implicit: up.failed() }" />
          }
          @if (up.linkError()) {
            <h2 style="font-size:22px">The photos are saved, but not linked to the utsavam</h2>
            <p class="sub">{{ up.meta.utsavamName }}</p>
            <p class="err">{{ up.linkError() }}</p>
          }
          <div class="row">
            @if (up.failed().length; as bad) { <button class="btn pri" type="button" (click)="up.retry()">Try again with {{ nPhotos(bad) }}</button> }
            @else if (up.linkError()) { <button class="btn pri" type="button" (click)="up.linkAgain()">Link them again</button> }
            <button class="btn sec" type="button" (click)="leave()">{{ up.failed().length ? (up.failed().length === 1 ? 'Leave it out' : 'Leave them out') : 'Leave them unlinked' }}</button>
          </div>
        }
      </div>
    } @else if (ui.desktop()) {
      <div class="cols"><div class="card col"><ng-container [ngTemplateOutlet]="about" /></div><div class="card col"><ng-container [ngTemplateOutlet]="pick" /><ng-container [ngTemplateOutlet]="add" /></div></div>
    } @else {
      <ad-steps [names]="['About them', 'Photos']" [step]="step()" />
      @if (step() === 0) { <ng-container [ngTemplateOutlet]="about" /><button class="btn pri mt" type="button" (click)="next()">Next</button> }
      @else { <ng-container [ngTemplateOutlet]="pick" /><div class="mt" style="display:grid;grid-template-columns:auto 1fr;gap:8px"><button class="btn sec" type="button" (click)="go(0)">Back</button><ng-container [ngTemplateOutlet]="add" /></div> }
    }

    <ng-template #tiles let-list>
      <div class="pics">
        @for (j of list.slice(0, 6); track j.id) { <div style="min-width:0"><span class="thumb" style="display:block;aspect-ratio:1"><img [src]="j.url" [alt]="j.file.name"></span><div class="bar" style="margin-top:4px"><i [style.width.%]="j.pct"></i></div><span class="stepn">{{ words[$any(j.stage)] }}</span></div> }
      </div>
      @if (list.length > 6) { <p class="sub">and {{ list.length - 6 }} more</p> }
    </ng-template>`,
})
export class PhotoAddPage {
  ui = inject(AdminUi);
  up = inject(PhotoUpload);
  private data = inject(AdminData);
  private router = inject(Router);
  page = input(0, { transform: (v: unknown) => +(v || 0) });
  nPhotos = nPhotos;
  yesNo: [string, string][] = [['yes', 'Yes'], ['no', 'No']];
  words: Record<string, string> = { waiting: 'Waiting', shrinking: 'Resizing', sending: 'Sending', sent: 'Sent', done: 'Added', failed: 'Not added' };

  from = signal('yes');
  ev = signal('');
  evErr = signal('');
  place = signal('');
  placeErr = signal('');
  f = new PhotoForm();
  picks = signal<Pick[]>([]);
  pickErr = signal('');
  step = signal(0);
  event = computed(() => (this.data.events.value() ?? []).find(e => e._id === this.ev()));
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
    this.pickErr.set(images.length > room ? `Only ${MAX} photos can be added at a time. The rest were left out.` : images.length < files.length ? 'Files that are not photos were left out.' : '');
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
    if (!this.picks().length) this.pickErr.set('Please choose at least one photo');
    if (!ok) return focusFirstError();
    if (!this.picks().length) return document.getElementById('ph-choose')?.focus();
    const e = this.from() === 'yes' ? this.event() : undefined, about = this.f.about().trim(), when = this.f.when();
    this.up.start(this.picks(), e
      ? { utsavamName: e.name, year: +dayOf(e.startDate).slice(0, 4), location: e.location || this.place().trim(), eventId: e._id }
      : { utsavamName: about.slice(0, 120), year: when.year ?? +when.takenOn!.slice(0, 4), location: this.f.place().trim(), takenOn: when.takenOn, about });
    this.top();
  }

  leave() { this.up.reset(); this.router.navigate(['/admin/photos']); }

  private aboutOk() {
    if (this.from() === 'yes') {
      const e = this.event();
      this.evErr.set(e ? '' : 'Please choose the utsavam');
      this.placeErr.set(!e || e.location || this.place().trim() ? '' : 'Please write the place');
      return !this.evErr() && !this.placeErr();
    }
    const ok = this.f.check();
    // The server names the folder after this, from English letters and numbers
    if (this.f.about().trim() && !/[a-z0-9]/i.test(this.f.about())) { this.f.err.update(x => ({ ...x, about: 'Please write at least a word in English letters' })); return false; }
    return ok;
  }
  private top() { setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }
}
