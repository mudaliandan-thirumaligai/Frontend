import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { Video } from '../data/types';
import { full, videoId } from '../data/video-link';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { TextComponent } from '../ui/lang.component';
import { halfDone, langErrors, pack, two, words } from '../data/lang';
import { LocalizedPipe } from '../../shared/i18n/localized';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { StepsComponent } from '../ui/steps.component';
import { num } from '../../site/data/site';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { EventPickComponent } from './photo-details.page';

/** Videos: the list, and a form to change the chosen one (?id=). On a phone the form takes the place of the list. New ones: video-new.page.ts. */
@Component({
  selector: 'ad-videos',
  imports: [NgTemplateOutlet, AdIconComponent, RouterLink, FieldComponent, TextComponent, StateComponent, StepsComponent, PagerComponent, EventPickComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">{{ 'admin.titles.videos' | transloco }}</h1>@if (ui.desktop() || !cur()) { <a class="btn pri" routerLink="/admin/videos/new"><ad-icon name="up" />{{ 'admin.videos.add' | transloco }}</a> }</div>
    @if (ui.desktop()) {
      <p class="sub">{{ 'admin.videos.intro' | transloco }}</p>
      @if (cur()) { <div class="cols"><div class="col" style="gap:8px"><ng-container *ngTemplateOutlet="rows" /></div><div class="card"><ng-container *ngTemplateOutlet="form" /></div></div> }
      @else { <ng-container *ngTemplateOutlet="rows" /> }
    } @else if (cur()) {
      <button class="btn sec" type="button" style="align-self:flex-start" [disabled]="busy()" (click)="close()"><ad-icon name="back" />{{ 'admin.videos.all' | transloco }}</button>
      <ng-container *ngTemplateOutlet="form" />
    } @else { <ng-container *ngTemplateOutlet="rows" /> }

    <ng-template #rows>
      <ad-state [of]="list">
        @if (list.value()?.length) {
          <ad-field [label]="('admin.common.search' | transloco)" type="search" [value]="q()" (valueChange)="search($event)" />
          @for (v of shown(); track v._id) {
            <div class="ev" [class.sel]="v === cur()">
              <button type="button" [attr.data-id]="v._id" [attr.aria-pressed]="ui.desktop() ? v === cur() : null" style="display:flex;gap:12px;align-items:center;text-align:left;flex:1;min-width:0;min-height:48px" (click)="open(v)">
                <span class="thumb" style="width:72px;height:44px">@if (idOf(v.youtubeLink); as i) { <img [src]="'https://i.ytimg.com/vi/' + i + '/default.jpg'" alt=""> }</span>
                <span style="min-width:0;overflow-wrap:anywhere"><span class="t">{{ v.eventName | localized }}</span><span class="x one">{{ v.description | localized }}</span>@if (eventOf(v); as e) { <span class="lk"><ad-icon name="ok" />{{ e }}</span> }@if (halfDone('ta', [v.eventName, v.description])) { <span class="flag">{{ 'admin.entry.taMissing' | transloco }}</span> }</span>
              </button>
              <a class="textlink" [href]="full(v.youtubeLink)" target="_blank" rel="noopener" [attr.aria-label]="'admin.videos.openNamed' | transloco:{ name: (v.eventName | localized) }">{{ 'admin.common.open' | transloco }}</a>
            </div>
          } @empty { <p class="sub">{{ 'admin.videos.noMatch' | transloco:{ q: q() } }}</p> }
          <nm-pager [total]="found().length" [per]="per()" [page]="page()" />
        } @else { <p class="sub">{{ 'admin.videos.none' | transloco }}</p> }
      </ad-state>
    </ng-template>

    <ng-template #form>
      <form class="col" novalidate (submit)="$event.preventDefault(); save()">
        <h2 id="ad-form" tabindex="-1" style="font-size:20px">{{ 'admin.videos.changeThis' | transloco }}</h2>
        @if (!ui.desktop()) { <ad-steps [names]="[('admin.videoUpload.stepVideo' | transloco), ('admin.videos.about' | transloco)]" [step]="step()" /> }
        @if (ui.desktop() || !step()) {
        <ad-text key="name" [label]="('admin.videos.name' | transloco)" [(value)]="name" [errs]="err()" />
        <ad-field [label]="('admin.videos.link' | transloco)" inputmode="url" [(value)]="link" [error]="err()['link']" />
        <ad-event-pick [none]="('admin.eventPick.none' | transloco)" [(value)]="ev" />
        }
        @if (ui.desktop() || step()) {
        <ad-text key="about" [label]="('admin.videos.about' | transloco)" [area]="true" [(value)]="about" [errs]="err()" />
        }
        @if (cur(); as v) {
          <div class="g2"><button class="btn sec" type="button" [disabled]="busy()" (click)="step() ? step.set(0) : close()">{{ (step() ? 'admin.common.back' : 'admin.common.cancel') | transloco }}</button><button class="btn pri" type="submit" [disabled]="busy()">{{ (busy() === 'save' ? 'admin.common.saving' : ui.desktop() || step() ? 'admin.common.save' : 'admin.common.next') | transloco }}</button></div>
          @if (ui.desktop() || step()) { <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove(v)">{{ (busy() === 'delete' ? 'admin.common.deleting' : 'admin.videos.delete') | transloco }}</button> }
        }
      </form>
    </ng-template>`,
})
export class AdminVideosPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  private data = inject(AdminData);
  halfDone = halfDone;
  id = input<string>();
  page = input(0, { transform: num });
  per = computed(() => (this.ui.desktop() ? 6 : 5));
  full = full;
  idOf = videoId;

  list = new Res(() => this.api.get<Video[]>('/media/videos'));
  q = signal('');
  found = computed(() => { const q = this.q().trim().toLowerCase(); return (this.list.value() ?? []).filter(v => `${words(v.eventName)} ${words(v.description)} ${words(v.location)}`.toLowerCase().includes(q)); });
  shown = computed(() => pageOf(this.found(), this.per(), this.page()));
  /** The video being changed. */
  cur = computed(() => this.list.value()?.find(v => v._id === this.id()));

  name = signal(two(''));
  link = signal('');
  ev = signal('');
  /** On a phone the form has two steps. */
  step = signal(0);
  about = signal(two(''));
  err = signal<Errors>({});
  busy = signal<'' | 'save' | 'delete'>('');

  constructor() {
    this.list.load();
    this.data.events.load();
    effect(() => this.fill(this.cur()));
  }

  /** The utsavam a video is linked to. */
  eventOf(v: Video) { return v.eventId ? this.loc(this.data.events.value()?.find(e => e._id === v.eventId)?.name) : ''; }
  search(q: string) { this.q.set(q); if (this.page()) this.go({ page: null }); }
  open(v: Video) { if (this.busy()) return; this.go({ id: v._id }, !this.ui.desktop()); this.focus('#ad-form'); }
  close() { const id = this.id(); this.go({ id: null }); this.focus(`[data-id="${id}"]`); }

  async save() {
    const cur = this.cur();
    if (this.busy() || !cur) return;
    const link = this.link().trim(), same = link === cur.youtubeLink;
    const e: Errors = {
      ...langErrors(this.t, 'name', this.name(), two(cur.eventName), this.t('common.writeName')),
      ...langErrors(this.t, 'about', this.about(), two(cur.description), this.t('videos.writeAbout')),
      link: !link ? this.t('videos.pasteLink') : same || videoId(link) ? '' : this.t('videos.badLink'),
    };
    const first = !!(e['name'] || e['nameTa'] || e['link']), small = !this.ui.desktop();
    if (small && !this.step() && !first) { this.err.set({}); return this.step.set(1); }
    this.err.set(e);
    if (hasErrors(e)) { if (small && first) this.step.set(0); setTimeout(focusFirstError); return; }
    this.busy.set('save');
    try {
      await this.api.put('/media/videos/' + cur._id, { eventName: pack(this.name()), youtubeLink: same ? link : full(link), description: pack(this.about()), eventId: this.ev() || null });
      await this.list.load();
      this.ui.say(this.t('common.saved'));
      this.close();
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  async remove(v: Video) {
    if (this.busy() || !(await this.ui.ask(this.t('videos.confirmDelete', { name: this.loc(v.eventName) }), this.t('common.delete')))) return;
    this.busy.set('delete');
    try {
      await this.api.delete('/media/videos/' + v._id);
      await this.list.load();
      this.ui.say(this.t('common.deleted'));
      this.go({ id: null });
      this.focus('h1');
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  private fill(v?: Video) {
    this.name.set(two(v?.eventName));
    this.link.set(v?.youtubeLink ?? '');
    this.ev.set(v?.eventId ?? '');
    this.about.set(two(v?.description));
    this.err.set({});
    this.step.set(0);
  }
  private go(queryParams: Record<string, string | null>, back = false) { this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: !back }); }
  private focus(sel: string) { setTimeout(() => (document.querySelector('.nms.ad ' + sel) as HTMLElement | null)?.focus(), 100); }
}
