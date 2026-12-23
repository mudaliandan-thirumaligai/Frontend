import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { Photo } from '../data/types';
import { dayOf, fmt } from '../data/dates';
import { focusFirstError } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { EventPickComponent, PhotoForm, PhotoFormComponent, PhotoViewComponent, saveDetails } from './photo-details.page';
import { albumsOf, nPhotos, photosChanged, sized } from './photos.page';

/** One album: choose photos, then change their details, link them to an utsavam or delete them. */
@Component({
  selector: 'ad-photo-album',
  imports: [RouterLink, StateComponent, PagerComponent, PhotoFormComponent, EventPickComponent, PhotoViewComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1" [class.clamp]="!ui.desktop()" style="-webkit-line-clamp:2;flex-shrink:0">{{ title() }}</h1>
    <ad-state [of]="data.photos">
      @if (album(); as a) {
        @switch (view()) {
          @case ('large') {
            <h2 class="vh" tabindex="-1" id="al-h">One photo, large</h2>
            <ad-photo-view [photos]="a.photos" [i]="at()" (iChange)="i.set($event)" [height]="ui.desktop() ? 'calc(100dvh - 310px)' : 'calc(100dvh - 320px)'" />
            <p class="sub" style="text-align:center">Photo {{ at() + 1 }} of {{ a.photos.length }} · {{ facts([a.photos[at()]]) }}</p>
            <div class="row" style="justify-content:center"><button class="btn sec" type="button" (click)="close()">Back to the album</button><button class="btn sec" type="button" [attr.aria-pressed]="picked().has(a.photos[at()]._id)" (click)="toggle(a.photos[at()])">{{ picked().has(a.photos[at()]._id) ? 'Chosen' : 'Choose this photo' }}</button></div>
          }
          @case ('details') {
            <div class="card col" style="flex-shrink:0;width:100%;max-width:640px">
              <h2 style="font-size:20px" tabindex="-1" id="al-h">Change the details of {{ nPhotos(chosen().length) }}</h2>
              <ad-photo-form [f]="f" [label]="chosen().length === 1 ? 'What does it show?' : 'What do they show?'" />
              <div class="g2"><button class="btn sec" type="button" [disabled]="!!busy()" (click)="close()">Cancel</button><button class="btn pri" type="button" [disabled]="!!busy()" (click)="saveForm()">{{ busy() || 'Save' }}</button></div>
            </div>
          }
          @case ('link') {
            <div class="card col" style="flex-shrink:0;width:100%;max-width:640px">
              <h2 style="font-size:20px" tabindex="-1" id="al-h">Link {{ nPhotos(chosen().length) }} to {{ a.linked ? 'another' : 'an' }} utsavam</h2>
              <ad-event-pick [like]="chosen()[0]" [(value)]="ev" [error]="evErr()" />
              <div class="g2"><button class="btn sec" type="button" [disabled]="!!busy()" (click)="close()">Cancel</button><button class="btn pri" type="button" [disabled]="!!busy()" (click)="link()">{{ busy() || 'Link them' }}</button></div>
              @if (a.linked) { <button class="textlink" style="align-self:flex-start;text-align:left" type="button" [disabled]="!!busy()" (click)="unlink()">Take {{ chosen().length === 1 ? 'it' : 'them' }} out of this utsavam</button> }
            </div>
          }
          @default {
            <p class="sub">{{ nPhotos(a.photos.length) }} · {{ facts(a.photos) }} · {{ a.linked ? 'Linked to an utsavam' : 'Not from a listed utsavam' }}</p>
            <div class="row" style="align-items:center">
              <button class="btn sec" type="button" [disabled]="!!busy()" (click)="all()">{{ chosen().length === a.photos.length ? 'Choose none' : 'Choose all ' + a.photos.length }}</button>
              <span class="stepn">{{ chosen().length ? chosen().length + ' chosen' : 'Tap to choose' }}</span>
              <button class="btn sec" style="margin-left:auto" id="al-large" type="button" (click)="large()">See large</button>
              @if (ui.desktop()) {
                <button class="btn sec" id="al-details" type="button" [disabled]="off()" (click)="details()">Change details</button>
                <button class="btn sec" id="al-link" type="button" [disabled]="off()" (click)="toLink()">{{ a.linked ? 'Change the utsavam' : 'Link to an utsavam' }}</button>
                <button class="btn sec bad" type="button" [disabled]="off()" (click)="del()">{{ busy() || 'Delete' }}</button>
              }
            </div>
            <div class="pics">
              @for (p of shown(); track p._id) { <button type="button" [attr.aria-pressed]="picked().has(p._id)" [attr.aria-label]="'Photo ' + (a.photos.indexOf(p) + 1)" [disabled]="!!busy()" (click)="toggle(p)"><img [src]="sized(p.url, 'w_300,h_300,c_fill')" alt=""></button> }
            </div>
            <nm-pager [total]="a.photos.length" [per]="per()" [page]="page()" />
            @if (!ui.desktop()) {
              <div class="g3">
                <button class="btn sec" id="al-details" type="button" [disabled]="off()" (click)="details()">Details</button>
                <button class="btn sec" id="al-link" type="button" [disabled]="off()" (click)="toLink()">Utsavam</button>
                <button class="btn sec bad" type="button" style="line-height:1.2;padding:0 6px" [disabled]="off()" (click)="del()">{{ busy() || 'Delete' }}</button>
              </div>
            }
          }
        }
      } @else { <div class="card col" style="flex-shrink:0"><b>There are no photos in this album.</b><div class="row"><a class="btn sec" routerLink="/admin/photos">See all albums</a></div></div> }
    </ad-state>`,
})
export class PhotoAlbumPage {
  data = inject(AdminData);
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  /** Either the _id of an utsavam, or the name, year and place the photos share. */
  event = input<string>();
  name = input<string>();
  year = input<string>();
  place = input<string>();
  page = input(0, { transform: (v: unknown) => +(v || 0) });
  sized = sized;
  nPhotos = nPhotos;

  view = signal<'grid' | 'large' | 'details' | 'link'>('grid');
  picked = signal(new Set<string>());
  i = signal(0);
  f = new PhotoForm();
  ev = signal('');
  evErr = signal('');
  /** What is being done now, as shown on the button; '' when nothing is. */
  busy = signal('');

  album = computed(() => {
    const e = this.event(), same = (p: Photo) => !p.eventId && p.utsavamName === (this.name() ?? '') && String(p.year) === this.year() && p.location === (this.place() ?? '');
    return albumsOf((this.data.photos.value() ?? []).filter(p => (e ? p.eventId === e : same(p))), this.data.events.value() ?? [])[0];
  });
  title = computed(() => this.album()?.name ?? 'Album');
  per = computed(() => (this.ui.desktop() ? 12 : 9));
  shown = computed(() => pageOf(this.album()?.photos ?? [], this.per(), this.page()));
  at = computed(() => Math.min(this.i(), (this.album()?.photos.length ?? 1) - 1));
  chosen = computed(() => (this.album()?.photos ?? []).filter(p => this.picked().has(p._id)));
  off = computed(() => !!this.busy() || !this.chosen().length);

  constructor() {
    this.data.photos.load();
    this.data.events.load();
    // Another album: start fresh
    effect(() => { this.event(); this.name(); this.year(); this.place(); this.picked.set(new Set()); this.view.set('grid'); });
  }

  /** What these photos have in common: the day or year, the place, what they show. */
  facts(l: Photo[]) {
    const one = (get: (p: Photo) => string) => (l.every(p => get(p) === get(l[0])) ? get(l[0]) : '');
    const about = one(p => p.about ?? '');
    return [fmt(one(p => dayOf(p.takenOn))) || one(p => String(p.year)), one(p => p.location), about === l[0].utsavamName ? '' : about].filter(Boolean).join(' · ');
  }

  toggle(p: Photo) { this.picked.update(s => { const n = new Set(s); if (!n.delete(p._id)) n.add(p._id); return n; }); }
  all() { const l = this.album()!.photos; this.picked.set(new Set(this.chosen().length === l.length ? [] : l.map(p => p._id))); }

  large() { this.i.set(this.album()!.photos.indexOf(this.chosen()[0] ?? this.shown()[0])); this.open('large'); }
  details() { this.f.fill(this.chosen()[0]); this.open('details'); }
  toLink() { this.ev.set(''); this.evErr.set(''); this.open('link'); }
  private open(v: 'large' | 'details' | 'link') { this.view.set(v); this.focus('al-h'); }
  close() { const v = this.view(); this.view.set('grid'); this.focus('al-' + v); }
  private focus(id?: string) { setTimeout(() => ((id && document.getElementById(id)) || (document.querySelector('.nms.ad h1') as HTMLElement | null))?.focus()); }

  saveForm() {
    if (!this.f.check()) return focusFirstError();
    this.change('Saving…', ids => saveDetails(this.api, this.data, ids, this.f), n => `Saved for ${n}`);
  }
  link() {
    const eventId = this.ev();
    this.evErr.set(eventId ? '' : 'Please choose the utsavam');
    if (!eventId) return focusFirstError();
    this.change('Linking…', ids => this.linkTo(ids, eventId), n => `${n} linked to the utsavam`);
  }
  unlink() {
    const old = this.event()!;
    this.change('Taking out…', async ids => { await this.api.post('/gallery/admin/unlink', { photoIds: ids }); photosChanged(this.data, ids, { eventId: null }); }, n => `${n} taken out of the utsavam`,
      ids => this.linkTo(ids, old).then(() => { this.ui.say('Undone'); this.follow(ids); }, e => this.ui.say(e.message)));
  }
  private async linkTo(ids: string[], eventId: string) {
    await this.api.post('/gallery/admin/link', { photoIds: ids, eventId });
    photosChanged(this.data, ids, { eventId });
  }

  /** One change for the chosen photos; on failure the form stays as it is. */
  private async change(doing: string, call: (ids: string[]) => Promise<void>, said: (n: string) => string, undo?: (ids: string[]) => void) {
    if (this.busy()) return;
    const ids = this.chosen().map(p => p._id);
    this.busy.set(doing);
    try {
      await call(ids);
      this.ui.say(said(nPhotos(ids.length)), undo && (() => undo(ids)));
      this.picked.set(new Set());
      this.view.set('grid');
      this.follow(ids);
      this.focus();
    } catch (e) { this.ui.say((e as Error).message); }
    finally { this.busy.set(''); }
  }
  /** When the change moved every photo to another album, go there with them. */
  private follow(ids: string[]) {
    const p = this.data.photos.value()?.find(x => x._id === ids[0]);
    if (this.album() || !p || !this.router.url.startsWith('/admin/photos/album')) return;
    this.router.navigate(['/admin/photos/album'], { queryParams: albumsOf([p], this.data.events.value() ?? [])[0].params, replaceUrl: true });
  }

  async del() {
    const list = this.chosen();
    if (this.busy() || !list.length || !(await this.ui.ask(`Delete ${nPhotos(list.length)}? This can't be undone.`, 'Delete'))) return;
    let gone = 0, why = '';
    for (const [k, p] of list.entries()) {
      this.busy.set(`Deleting ${k + 1} of ${list.length}…`);
      try {
        await this.api.delete('/gallery/' + p._id);
        gone++;
        this.data.photos.value.update(l => l && l.filter(x => x._id !== p._id));
      } catch (e) {
        why = (e as Error).message;
        if ((e as ApiError).status === 401) break; // signed out: the rest would fail too
      }
    }
    this.busy.set('');
    this.data.photos.load();
    const left = list.length - gone;
    this.ui.say(left ? `${gone} deleted, ${left} not deleted and still chosen. ${why}` : `${nPhotos(gone)} deleted`);
    if (!this.album() && this.router.url.startsWith('/admin/photos/album')) this.router.navigate(['/admin/photos']);
    else this.focus();
  }
}
