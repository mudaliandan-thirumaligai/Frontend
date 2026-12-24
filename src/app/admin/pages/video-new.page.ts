import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { langErrors, pack, two, typed } from '../data/lang';
import { full, videoId } from '../data/video-link';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { TextComponent } from '../ui/lang.component';
import { StateComponent } from '../ui/state.component';
import { StepsComponent } from '../ui/steps.component';
import { EventPickComponent } from './photo-details.page';
import { VideoUpload, Visibility } from './video-upload';

/** The longest name YouTube takes. */
const NAME_MAX = 100;

/** Add a video: a file that goes to our YouTube channel, or a link to one already there. docs/prototypes/planner. */
@Component({
  selector: 'ad-video-new',
  imports: [NgTemplateOutlet, RouterLink, AdIconComponent, FieldComponent, TextComponent, StateComponent, StepsComponent, EventPickComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.addVideo' | transloco }}</h1>
    @if (up.stage(); as s) {
      <div class="card col" style="width:100%;max-width:640px">
        <h2 style="font-size:22px" role="status">{{ 'admin.videoUpload.' + s | transloco }}</h2>
        @if (up.entry(); as v) { <b>{{ loc(v.eventName) }}</b> }
        @if (s === 'sending' || s === 'paused') {
          <div class="bar" style="flex:none;height:12px" role="progressbar" [attr.aria-label]="('admin.videoUpload.sending' | transloco)" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="up.pct()"><i [style.width.%]="up.pct()"></i></div>
          <p>{{ 'admin.videoUpload.pct' | transloco:{ pct: up.pct(), size: mb(up.size()) } }}</p>
          <p class="sub">{{ (s === 'paused' ? 'admin.videoUpload.pausedNote' : 'admin.videoUpload.keepOpen') | transloco }}</p>
        }
        @if (s === 'done') { <p>{{ (up.entry()?.eventId ? 'admin.videoUpload.doneLinked' : 'admin.videoUpload.doneNote') | transloco }}</p> }
        @if (s === 'unsaved') { <p>{{ 'admin.videoUpload.unsavedNote' | transloco }}</p> }
        @if ((s === 'unsaved' || s === 'failed') && up.why()) { <p class="err">{{ up.why() }}</p> }
        <div class="row">
          @switch (s) {
            @case ('sending') { <button class="btn sec" type="button" (click)="stop()">{{ 'admin.videoUpload.stop' | transloco }}</button> }
            @case ('paused') { <button class="btn pri" type="button" (click)="up.resume()">{{ 'admin.videoUpload.carryOn' | transloco }}</button><button class="btn sec" type="button" (click)="stop()">{{ 'admin.videoUpload.stop' | transloco }}</button> }
            @case ('unsaved') { <button class="btn pri" type="button" (click)="up.save(true)">{{ 'admin.common.tryAgain' | transloco }}</button><button class="btn sec" type="button" (click)="up.reset()">{{ 'admin.videoUpload.leave' | transloco }}</button> }
            @case ('failed') { <button class="btn pri" type="button" (click)="up.reset()">{{ 'admin.videoUpload.backToForm' | transloco }}</button> }
            @case ('done') { <a class="btn pri" routerLink="/admin/videos" (click)="up.reset()">{{ 'admin.videoUpload.seeAll' | transloco }}</a><button class="btn sec" type="button" (click)="another()">{{ 'admin.videoUpload.another' | transloco }}</button> }
          }
        </div>
      </div>
    } @else {
      <ng-template #tabs>
        <div class="seg" role="tablist" style="display:grid" [style.max-width]="ui.desktop() ? '480px' : null" [attr.aria-label]="('admin.titles.addVideo' | transloco)">
          <button type="button" role="tab" [attr.aria-selected]="!online()" (click)="tab(false)">{{ 'admin.videoUpload.file' | transloco }}</button>
          <button type="button" role="tab" [attr.aria-selected]="online()" (click)="tab(true)">{{ 'admin.videoUpload.online' | transloco }}</button>
        </div>
      </ng-template>
      <ng-template #what>
        @if (online()) { <ad-field [label]="('admin.videos.link' | transloco)" inputmode="url" [(value)]="link" [error]="err()['link']" /> }
        @else {
          <input #pick type="file" accept="video/*" hidden (change)="choose(pick)">
          <div class="field" [class.bad]="err()['file']">
            @if (file(); as f) { <div class="ev"><span class="vthumb"><ad-icon name="play" /></span><span style="min-width:0;flex:1;overflow-wrap:anywhere"><span class="t">{{ f.name }}</span><span class="x">{{ mb(f.size) }}</span></span><button class="btn sec" type="button" (click)="pick.click()">{{ 'admin.common.change' | transloco }}</button></div> }
            @else { <button class="drop" type="button" id="vd-choose" [attr.aria-invalid]="err()['file'] ? true : null" (click)="pick.click()"><ad-icon name="up" /><b>{{ 'admin.videoUpload.choose' | transloco }}</b><span class="sub">{{ (ui.desktop() ? 'admin.videoUpload.fromComputer' : 'admin.videoUpload.fromPhone') | transloco }}</span></button> }
            @if (err()['file']; as e) { <span class="err">{{ e }}</span> }
          </div>
        }
        <ad-event-pick [none]="('admin.eventPick.none' | transloco)" [value]="ev()" (valueChange)="link2($event)" />
        @if (!online()) {
          <div class="col" style="gap:6px"><span class="lab" id="vd-see">{{ 'admin.videoUpload.who' | transloco }}</span>
            <div class="g2" role="radiogroup" aria-labelledby="vd-see">
              @for (o of see; track o[0]) { <button type="button" class="opt" role="radio" style="padding:8px 12px" [attr.aria-checked]="visibility() === o[0]" (click)="visibility.set(o[0])"><i></i><span><b>{{ 'admin.videoUpload.' + o[0] | transloco }}</b><span>{{ 'admin.videoUpload.' + o[0] + 'Sub' | transloco }}</span></span></button> }
            </div>
          </div>
        }
      </ng-template>
      <ng-template #texts>
        <ad-text key="name" [label]="('admin.videos.name' | transloco)" [(value)]="name" [errs]="err()" />
        <ad-text key="about" [label]="('admin.videos.about' | transloco)" [area]="true" [(value)]="about" [errs]="err()" />
      </ng-template>
      <ng-template #go><button class="btn pri big" type="submit" [disabled]="busy()">{{ (busy() ? 'admin.common.adding' : online() ? 'admin.videos.add' : ui.desktop() ? 'admin.videoUpload.upload' : 'admin.videoUpload.uploadShort') | transloco }}</button></ng-template>

      <ad-state [of]="youtube">
        @if (youtube.value(); as y) {
          @if (!step()) { <ng-container [ngTemplateOutlet]="tabs" /> }
          @if (!online() && !y.connected) {
            <div class="card col" style="width:100%;max-width:640px">
              @if (y.configured) {
                <h2 style="font-size:22px">{{ 'admin.videoUpload.connectTitle' | transloco }}</h2>
                <p>{{ 'admin.videoUpload.connectNote' | transloco }}</p>
                <p class="sub">{{ 'admin.videoUpload.connectWho' | transloco }}</p>
                <button class="btn pri" type="button" [disabled]="busy()" (click)="connect()">{{ 'admin.videoUpload.connect' | transloco }}</button>
              } @else {
                <h2 style="font-size:22px">{{ 'admin.videoUpload.notSetUp' | transloco }}</h2>
                <p>{{ 'admin.videoUpload.notSetUpNote' | transloco }}</p>
              }
            </div>
          } @else {
            <form style="display:contents" novalidate (submit)="$event.preventDefault(); submit()">
              @if (ui.desktop()) {
                <div class="cols"><div class="card col"><ng-container [ngTemplateOutlet]="what" /></div><div class="card col"><ng-container [ngTemplateOutlet]="texts" /><ng-container [ngTemplateOutlet]="go" /></div></div>
                @if (!online()) { <button class="textlink" style="align-self:flex-start" type="button" (click)="disconnect()">{{ 'admin.videoUpload.disconnect' | transloco }}</button> }
              } @else {
                <ad-steps [names]="[('admin.videoUpload.stepVideo' | transloco), ('admin.videoUpload.stepTexts' | transloco)]" [step]="step()" />
                @if (step()) { <ng-container [ngTemplateOutlet]="texts" /><div class="g2 mt"><button class="btn sec" type="button" [disabled]="busy()" (click)="go2(0)">{{ 'admin.common.back' | transloco }}</button><ng-container [ngTemplateOutlet]="go" /></div> }
                @else { <ng-container [ngTemplateOutlet]="what" /><button class="btn pri mt" type="submit">{{ 'admin.common.next' | transloco }}</button> }
              }
            </form>
          }
        }
      </ad-state>
    }`,
})
export class VideoNewPage implements OnInit {
  ui = inject(AdminUi);
  up = inject(VideoUpload);
  private api = inject(AdminApi);
  private data = inject(AdminData);
  private router = inject(Router);
  private t = inject(AdminText).t;
  loc = inject(AdminText).loc;
  /** ?youtube=connected or failed: back from Google. */
  back = input<string>(undefined, { alias: 'youtube' });

  youtube = new Res(() => this.api.get<{ configured: boolean; connected: boolean }>('/youtube/status'));
  see: [Visibility][] = [['public'], ['unlisted']];
  online = signal(false);
  step = signal(0);
  file = signal<File | null>(null);
  link = signal('');
  ev = signal('');
  visibility = signal<Visibility>('public');
  name = signal(two(''));
  about = signal(two(''));
  busy = signal(false);
  private tried = signal(false);
  err = computed<Errors>(() => (this.tried() ? { ...this.problems(0), ...this.problems(1) } : {}));

  ngOnInit() {
    this.data.events.load();
    this.youtube.load().then(() => { if (this.youtube.value()?.configured === false) this.online.set(true); });
    if (this.up.stage() === 'done') this.up.reset();
    if (this.back()) {
      this.ui.say(this.t(this.back() === 'connected' ? 'videoUpload.connected' : 'videoUpload.notConnected'));
      this.router.navigate([], { queryParams: { youtube: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }
  }

  mb = (n: number) => (n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB');
  tab(online: boolean) { this.online.set(online); this.tried.set(false); }
  choose(input: HTMLInputElement) { const f = input.files?.[0]; input.value = ''; if (f) this.file.set(f); }
  /** Its utsavam's name is a good start for the video's, while nothing is written. */
  link2(id: string) {
    this.ev.set(id);
    const e = this.data.events.value()?.find(x => x._id === id);
    if (e && !typed(this.name())) this.name.set(two(e.name));
  }

  private problems(step: number): Errors {
    if (step === 0) {
      const link = this.link().trim();
      return this.online() ? { link: !link ? this.t('videos.pasteLink') : videoId(link) ? undefined : this.t('videos.badLink') } : { file: this.file() ? undefined : this.t('videoUpload.chooseFirst') };
    }
    const e = { ...langErrors(this.t, 'name', this.name(), null, this.t('common.writeName')), ...langErrors(this.t, 'about', this.about(), null, this.t('videos.writeAbout')) };
    if (!this.online() && this.name().en.trim().length > NAME_MAX) e['name'] = this.t('videoUpload.longName', { max: NAME_MAX });
    return e;
  }

  go2(step: number) { this.step.set(step); this.tried.set(false); setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }

  submit() {
    if (this.busy()) return;
    const both = this.ui.desktop();
    if (hasErrors(this.problems(0)) || ((both || this.step()) && hasErrors(this.problems(1)))) {
      this.tried.set(true);
      if (!both && hasErrors(this.problems(0))) this.step.set(0);
      return focusFirstError();
    }
    if (both || this.step()) this.add(); else this.go2(1);
  }

  private async add() {
    const entry = { eventName: pack(this.name())!, description: pack(this.about())!, eventId: this.ev() || null };
    this.busy.set(true);
    try {
      if (this.online()) {
        await this.api.post('/media/videos', { ...entry, youtubeLink: full(this.link().trim()) });
        this.router.navigate(['/admin/videos']);
        this.ui.say(this.t('common.added'));
      } else await this.up.start(this.file()!, entry, this.visibility());
    } catch (e) {
      this.ui.say((e as ApiError).status === 409 ? this.t('videoUpload.reconnect') : (e as Error).message);
      if ((e as ApiError).status === 409) { this.go2(0); this.youtube.load(); }
    } finally { this.busy.set(false); }
  }

  async stop() { if (await this.ui.ask(this.t('videoUpload.confirmStop'), this.t('videoUpload.stop'))) this.up.stop(); }
  another() { this.up.reset(); this.file.set(null); this.link.set(''); this.ev.set(''); this.name.set(two('')); this.about.set(two('')); this.visibility.set('public'); this.go2(0); }

  async connect() {
    this.busy.set(true);
    try { location.href = (await this.api.post<{ url: string }>('/youtube/connect', {})).url; }
    catch (e) { this.ui.say((e as Error).message); this.busy.set(false); }
  }
  async disconnect() {
    if (!(await this.ui.ask(this.t('videoUpload.confirmDisconnect'), this.t('videoUpload.disconnect')))) return;
    try { await this.api.delete('/youtube'); await this.youtube.load(); }
    catch (e) { this.ui.say((e as Error).message); }
  }
}
