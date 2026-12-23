import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { Res } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { Video } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { LangPickComponent, Nudge, NudgeComponent, TextComponent } from '../ui/lang.component';
import { Mode, modeOf, pack, two, typed, words } from '../data/lang';
import { LocalizedPipe } from '../../shared/i18n/localized';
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
  imports: [NgTemplateOutlet, AdIconComponent, FieldComponent, LangPickComponent, TextComponent, NudgeComponent, StateComponent, PagerComponent, SegTabsComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.videos' | transloco }}</h1>
    @if (ui.desktop()) {
      <p class="sub">{{ 'admin.videos.intro' | transloco }}</p>
      <div class="cols"><div class="col" style="gap:8px"><ng-container *ngTemplateOutlet="rows" /></div><div class="card"><ng-container *ngTemplateOutlet="form" /></div></div>
    } @else if (cur()) {
      <button class="btn sec" type="button" style="align-self:flex-start" [disabled]="busy()" (click)="close()"><ad-icon name="back" />{{ 'admin.videos.all' | transloco }}</button>
      <ng-container *ngTemplateOutlet="form" />
    } @else {
      <nm-tabs [names]="[('admin.titles.videos' | transloco), ('admin.common.add' | transloco)]" [sel]="tab()" [label]="('admin.titles.videos' | transloco)" />
      <ng-container *ngTemplateOutlet="tab() ? form : rows" />
    }

    <ng-template #rows>
      <ad-state [of]="list">
        @if (list.value()?.length) {
          <ad-field [label]="('admin.common.search' | transloco)" type="search" [value]="q()" (valueChange)="search($event)" />
          @for (v of shown(); track v._id) {
            <div class="ev" [class.sel]="v === cur()">
              <button type="button" [attr.data-id]="v._id" [attr.aria-pressed]="ui.desktop() ? v === cur() : null" style="display:flex;gap:12px;align-items:center;text-align:left;flex:1;min-width:0;min-height:48px" (click)="open(v)">
                <span class="thumb" style="width:72px;height:44px">@if (idOf(v.youtubeLink); as i) { <img [src]="'https://i.ytimg.com/vi/' + i + '/default.jpg'" alt=""> }</span>
                <span style="min-width:0;overflow-wrap:anywhere"><span class="t">{{ v.eventName | localized }}</span><span class="x">{{ (v.description | localized) || (v.location | localized) }}</span></span>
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
        @if (ui.desktop() || cur()) { <h2 id="ad-form" tabindex="-1" style="font-size:20px">{{ (cur() ? 'admin.videos.changeThis' : 'admin.videos.add') | transloco }}</h2> }
        <ad-lang-pick [(value)]="mode" [saved]="cur() ? saved() : ''" />
        <ad-text key="eventName" [label]="('admin.videos.what' | transloco)" [mode]="mode()" [(value)]="name" [error]="err()['name']" />
        <ad-field [label]="('admin.videos.link' | transloco)" inputmode="url" [(value)]="link" [error]="err()['link']" />
        <ad-text key="location" [label]="('admin.videos.where' | transloco)" [mode]="mode()" [(value)]="where" />
        <ad-text key="description" [label]="('admin.videos.about' | transloco)" [mode]="mode()" [area]="true" [(value)]="about" />
        <ad-nudge [n]="nudge" [busy]="busy()" />
        @if (cur(); as v) {
          <div class="g2"><button class="btn sec" type="button" [disabled]="busy()" (click)="close()">{{ 'admin.common.cancel' | transloco }}</button><button class="btn pri" [disabled]="busy()">{{ (busy() === 'save' ? 'admin.common.saving' : 'admin.common.save') | transloco }}</button></div>
          <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove(v)">{{ (busy() === 'delete' ? 'admin.common.deleting' : 'admin.videos.delete') | transloco }}</button>
        } @else { <button class="btn pri" [disabled]="busy()">{{ (busy() ? 'admin.common.adding' : 'admin.videos.add') | transloco }}</button> }
      </form>
    </ng-template>`,
})
export class AdminVideosPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  id = input<string>();
  tab = input(0, { transform: num });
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
  where = signal(two(''));
  about = signal(two(''));
  /** The languages the admin writes in, and those of the stored video. */
  mode = signal<Mode>('en');
  saved = signal<Mode>('en');
  err = signal<Errors>({});
  busy = signal<'' | 'save' | 'delete'>('');
  nudge = new Nudge();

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
      name: typed(this.mode(), this.name()) ? '' : this.t('videos.writeWhat'),
      link: !link ? this.t('videos.pasteLink') : same || videoId(link) ? '' : this.t('videos.badLink'),
    };
    this.err.set(e);
    if (hasErrors(e)) return focusFirstError();
    const was = (k: 'eventName' | 'location' | 'description') => two(cur?.[k]);
    if (this.nudge.ask(this.mode, { eventName: [this.name(), was('eventName')], location: [this.where(), was('location')], description: [this.about(), was('description')] }, () => this.save())) return;
    // A change replaces the whole video, so the language not shown goes back as it was.
    const m = this.mode();
    const body = { eventName: pack(m, this.name(), was('eventName')), youtubeLink: same ? link : full(link), location: pack(m, this.where(), was('location')), description: pack(m, this.about(), was('description')) };
    this.busy.set('save');
    try {
      if (cur) await this.api.put('/media/videos/' + cur._id, body);
      else await this.api.post('/media/videos', body);
      await this.list.load();
      this.ui.say(this.t(cur ? 'common.saved' : 'common.added'));
      if (cur) this.close();
      else { this.fill(); this.q.set(''); this.go({ tab: null, page: null }); this.focus('h1'); }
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
    const t = [two(v?.eventName), two(v?.location), two(v?.description)];
    this.name.set(t[0]);
    this.link.set(v?.youtubeLink ?? '');
    this.where.set(t[1]);
    this.about.set(t[2]);
    const m = modeOf(t);
    this.mode.set(m);
    this.saved.set(m);
    this.err.set({});
    this.nudge.reset();
  }
  private go(queryParams: Record<string, string | null>, back = false) { this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: !back }); }
  private focus(sel: string) { setTimeout(() => (document.querySelector('.nms.ad ' + sel) as HTMLElement | null)?.focus(), 100); }
}
