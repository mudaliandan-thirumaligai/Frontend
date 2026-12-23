import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { Res } from '../data/admin-data';
import { Video } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { num } from '../../site/data/site';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { SegTabsComponent } from '../../site/ui/seg-tabs.component';

/** A link with its https:// in front. */
const full = (link: string) => (/^https?:\/\//i.test(link) ? link : 'https://' + link);
/** The video id in a YouTube link (watch, youtu.be, live, shorts, embed), or ''. */
function videoId(link: string): string {
  try {
    const u = new URL(full(link)), host = u.hostname.replace(/^(www|m|music)\./, '');
    const id = host === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : host === 'youtube.com' ? (u.searchParams.get('v') ?? u.pathname.match(/^\/(?:live|shorts|embed|v)\/([^/]+)/)?.[1]) : '';
    return /^[\w-]{11}$/.test(id || '') ? id! : '';
  } catch { return ''; }
}

/** Videos: the list, and one form to add a video or change the chosen one (?id=). On a phone the form takes the place of the list. */
@Component({
  selector: 'ad-videos',
  imports: [NgTemplateOutlet, AdIconComponent, FieldComponent, StateComponent, PagerComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Videos</h1>
    @if (ui.desktop()) {
      <p class="sub">Videos play from YouTube.</p>
      <div class="cols"><div class="col" style="gap:8px"><ng-container *ngTemplateOutlet="rows" /></div><div class="card"><ng-container *ngTemplateOutlet="form" /></div></div>
    } @else if (cur()) {
      <button class="btn sec" type="button" style="align-self:flex-start" [disabled]="busy()" (click)="close()"><ad-icon name="back" />All videos</button>
      <ng-container *ngTemplateOutlet="form" />
    } @else {
      <nm-tabs [names]="['Videos', 'Add']" [sel]="tab()" label="Videos" />
      <ng-container *ngTemplateOutlet="tab() ? form : rows" />
    }

    <ng-template #rows>
      <ad-state [of]="list">
        @if (list.value()?.length) {
          <ad-field label="Search" type="search" [value]="q()" (valueChange)="search($event)" />
          @for (v of shown(); track v._id) {
            <div class="ev" [class.sel]="v === cur()">
              <button type="button" [attr.data-id]="v._id" [attr.aria-pressed]="ui.desktop() ? v === cur() : null" style="display:flex;gap:12px;align-items:center;text-align:left;flex:1;min-width:0;min-height:48px" (click)="open(v)">
                <span class="thumb" style="width:72px;height:44px">@if (idOf(v.youtubeLink); as i) { <img [src]="'https://i.ytimg.com/vi/' + i + '/default.jpg'" alt=""> }</span>
                <span style="min-width:0;overflow-wrap:anywhere"><span class="t">{{ v.eventName }}</span><span class="x">{{ v.description || v.location }}</span></span>
              </button>
              <a class="textlink" [href]="full(v.youtubeLink)" target="_blank" rel="noopener" [attr.aria-label]="'Open ' + v.eventName + ' on YouTube'">Open</a>
            </div>
          } @empty { <p class="sub">No video matches “{{ q() }}”.</p> }
          <nm-pager [total]="found().length" [per]="per()" [page]="page()" />
        } @else { <p class="sub">No videos yet.</p> }
      </ad-state>
    </ng-template>

    <ng-template #form>
      <form class="col" novalidate (submit)="$event.preventDefault(); save()">
        @if (ui.desktop() || cur()) { <h2 id="ad-form" tabindex="-1" style="font-size:20px">{{ cur() ? 'Change this video' : 'Add a video' }}</h2> }
        <ad-field label="What does it show?" [(value)]="name" [error]="err()['name']" />
        <ad-field label="YouTube link" inputmode="url" [(value)]="link" [error]="err()['link']" />
        <ad-field label="Where? (optional)" [(value)]="where" />
        <ad-field label="About it (optional)" [area]="true" [(value)]="about" />
        @if (cur(); as v) {
          <div class="g2"><button class="btn sec" type="button" [disabled]="busy()" (click)="close()">Cancel</button><button class="btn pri" [disabled]="busy()">{{ busy() === 'save' ? 'Saving…' : 'Save' }}</button></div>
          <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove(v)">{{ busy() === 'delete' ? 'Deleting…' : 'Delete this video' }}</button>
        } @else { <button class="btn pri" [disabled]="busy()">{{ busy() ? 'Adding…' : 'Add a video' }}</button> }
      </form>
    </ng-template>`,
})
export class AdminVideosPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  id = input<string>();
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  per = computed(() => (this.ui.desktop() ? 6 : 5));
  full = full;
  idOf = videoId;

  list = new Res(() => this.api.get<Video[]>('/media/videos'));
  q = signal('');
  found = computed(() => { const q = this.q().trim().toLowerCase(); return (this.list.value() ?? []).filter(v => `${v.eventName} ${v.description ?? ''} ${v.location ?? ''}`.toLowerCase().includes(q)); });
  shown = computed(() => pageOf(this.found(), this.per(), this.page()));
  /** The video being changed. */
  cur = computed(() => this.list.value()?.find(v => v._id === this.id()));

  name = signal('');
  link = signal('');
  where = signal('');
  about = signal('');
  err = signal<Errors>({});
  busy = signal<'' | 'save' | 'delete'>('');

  constructor() {
    this.list.load();
    effect(() => this.fill(this.cur()));
  }

  search(q: string) { this.q.set(q); if (this.page()) this.go({ page: null }); }
  open(v: Video) { if (this.busy()) return; this.go({ id: v._id }, !this.ui.desktop()); this.focus('#ad-form'); }
  close() { const id = this.id(); this.go({ id: null }); this.focus(`[data-id="${id}"]`); }

  async save() {
    if (this.busy()) return;
    const cur = this.cur(), link = this.link().trim(), same = !!cur && link === cur.youtubeLink;
    const e: Errors = {
      name: this.name().trim() ? '' : 'Please write what it shows',
      link: !link ? 'Please paste the YouTube link' : same || videoId(link) ? '' : 'This is not a link to a YouTube video. It starts with youtube.com or youtu.be.',
    };
    this.err.set(e);
    if (hasErrors(e)) return focusFirstError();
    const body = { eventName: this.name().trim(), youtubeLink: same ? link : full(link), location: this.where().trim(), description: this.about().trim() };
    this.busy.set('save');
    try {
      if (cur) await this.api.put('/media/videos/' + cur._id, body);
      else await this.api.post('/media/videos', body);
      await this.list.load();
      this.ui.say(cur ? 'Saved' : 'Added');
      if (cur) this.close();
      else { this.fill(); this.q.set(''); this.go({ tab: null, page: null }); this.focus('h1'); }
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  async remove(v: Video) {
    if (this.busy() || !(await this.ui.ask(`Delete “${v.eventName}”?`, 'Delete'))) return;
    this.busy.set('delete');
    try {
      await this.api.delete('/media/videos/' + v._id);
      await this.list.load();
      this.ui.say('Deleted');
      this.go({ id: null });
      this.focus('h1');
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  private fill(v?: Video) {
    this.name.set(v?.eventName ?? '');
    this.link.set(v?.youtubeLink ?? '');
    this.where.set(v?.location ?? '');
    this.about.set(v?.description ?? '');
    this.err.set({});
  }
  private go(queryParams: Record<string, string | null>, back = false) { this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: !back }); }
  private focus(sel: string) { setTimeout(() => (document.querySelector('.nms.ad ' + sel) as HTMLElement | null)?.focus(), 100); }
}
