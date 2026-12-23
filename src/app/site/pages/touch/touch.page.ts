import { Component, inject, input, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { num } from '../../data/site';
import { ContactSender, mobileOf, problemOf } from '../../data/contact';

/** touch() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-touch-page',
  imports: [SegTabsComponent, NgTemplateOutlet, TranslocoPipe],
  providers: [provideTranslocoScope('touch')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #join><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">{{ 'touch.joinTitle' | transloco }}</h2><p class="sub">{{ 'touch.joinIntro' | transloco }}</p>@if (joined(); as r) {<div role="status" style="display:flex;flex-direction:column;gap:8px"><p class="sub">{{ 'touch.joinDone' | transloco: { name: r.name, mobile: r.mobile } }}</p><button class="btn sec" (click)="joined.set(null)">{{ 'touch.another' | transloco }}</button></div>} @else {<div class="field"><label for="jn">{{ 'touch.yourName' | transloco }}</label><input id="jn" #jn autocomplete="name" [value]="draft.name"></div><div class="g2"><div class="field"><label for="jt">{{ 'touch.iAm' | transloco }}</label><select id="jt" #jt><option value="shishya" [selected]="draft.type === 'shishya'">{{ 'touch.shishya' | transloco }}</option><option value="abhimani" [selected]="draft.type === 'abhimani'">{{ 'touch.abhimani' | transloco }}</option></select></div><div class="field"><label for="jw">{{ 'touch.whatsapp' | transloco }}</label><input id="jw" #jw type="tel" inputmode="tel" autocomplete="tel" [value]="draft.mobile"></div></div><div class="field"><label for="jc">{{ 'touch.town' | transloco }}</label><input id="jc" #jc [value]="draft.town"></div><button class="btn pri" [disabled]="sending()" (click)="sendJoin(jn.value, jt.value, jw.value, jc.value)">{{ (sending() ? 'touch.sending' : 'touch.askJoin') | transloco }}</button>}</div></ng-template>
    <ng-template #write><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">{{ 'touch.writeTitle' | transloco }}</h2><p class="sub">{{ 'touch.writeIntro' | transloco }}</p>@if (wrote(); as r) {<div role="status" style="display:flex;flex-direction:column;gap:8px"><p class="sub">{{ 'touch.writeDone' | transloco: { name: r.name, mobile: r.mobile } }}</p><button class="btn sec" (click)="wrote.set(null)">{{ 'touch.writeAnother' | transloco }}</button></div>} @else {<div class="field"><label for="wn">{{ 'touch.yourName' | transloco }}</label><input id="wn" #wn autocomplete="name" [value]="wdraft.name"></div><div class="g2"><div class="field"><label for="wt">{{ 'touch.iAm' | transloco }}</label><select id="wt" #wt><option value="shishya" [selected]="wdraft.type === 'shishya'">{{ 'touch.shishya' | transloco }}</option><option value="abhimani" [selected]="wdraft.type === 'abhimani'">{{ 'touch.abhimani' | transloco }}</option></select></div><div class="field"><label for="wp">{{ 'touch.mobile' | transloco }}</label><input id="wp" #wp type="tel" inputmode="tel" autocomplete="tel" [value]="wdraft.mobile"></div></div><div class="field"><label for="wm">{{ 'touch.message' | transloco }}</label><textarea id="wm" #wm [value]="wdraft.text"></textarea></div><button class="btn pri" [disabled]="sending()" (click)="sendWrite(wn.value, wt.value, wp.value, wm.value)">{{ (sending() ? 'touch.sending' : 'touch.send') | transloco }}</button>}</div></ng-template>
    <h1 class="h1" tabindex="-1">{{ 'touch.title' | transloco }}</h1>
    @if (site.desktop()) {
      <div class="cols"><ng-container *ngTemplateOutlet="join" /><ng-container *ngTemplateOutlet="write" /></div>
    } @else {
      <nm-tabs [names]="[('touch.tabJoin' | transloco), ('touch.writeTitle' | transloco)]" [sel]="tab()" />
      <ng-container *ngTemplateOutlet="tab() === 1 ? write : join" />
    }
    <p class="sub">{{ 'touch.follow' | transloco }} <a class="link" href="https://www.instagram.com/mudaliandanswamithirumaligai/" target="_blank" rel="noopener">Instagram</a> · <a class="link" href="https://www.facebook.com/Mudaliandanswamithirumaligai/" target="_blank" rel="noopener">Facebook</a></p>`,
})
export class TouchPage {
  site = inject(SiteService);
  private tr = inject(TranslocoService);
  private tc = (k: string, p?: Record<string, unknown>) => this.tr.translate('contact.' + k, p);
  tab = input(0, { transform: num });
  private api = inject(ContactSender);
  sending = signal(false);
  joined = signal<{ name: string; mobile: string } | null>(null);
  /** What was typed, kept if sending fails or the tab changes. */
  draft = { name: '', type: 'shishya', mobile: '', town: '' };

  wrote = signal<{ name: string; mobile: string } | null>(null);
  wdraft = { name: '', type: 'shishya', mobile: '', text: '' };

  /** A message to Swamy, through POST /contact with the message as the query. */
  sendWrite(name: string, type: string, mobile: string, text: string) {
    this.wdraft = { name, type, mobile, text };
    const p = problemOf(name, mobile, 'mobile', this.tc) || (text.trim() ? '' : this.tr.translate('touch.needMessage'));
    if (p) { this.site.say(p); return; }
    const m = mobileOf(mobile);
    this.sending.set(true);
    this.api.send({ kind: 'message', name: name.trim(), type: type === 'abhimani' ? 'abhimani' : 'shishya', mobile: m, query: 'Message to Swamy: ' + text.trim() }).subscribe({
      next: () => { this.sending.set(false); this.wrote.set({ name: name.trim(), mobile: m.slice(0, 5) + ' ' + m.slice(5) }); this.wdraft = { name: '', type: 'shishya', mobile: '', text: '' }; },
      error: () => { this.sending.set(false); this.site.say(this.tr.translate('touch.sendError')); },
    });
  }

  /** Asks the admin to add a number to the WhatsApp group, through POST /contact. */
  sendJoin(name: string, type: string, mobile: string, town: string) {
    this.draft = { name, type, mobile, town };
    const p = problemOf(name, mobile, 'whatsapp', this.tc);
    if (p) { this.site.say(p); return; }
    const m = mobileOf(mobile);
    this.sending.set(true);
    this.api.send({ kind: 'group', name: name.trim(), type: type === 'abhimani' ? 'abhimani' : 'shishya', mobile: m, whatsappNumber: m, postalAddress: town.trim() || undefined, query: 'Please add me to the WhatsApp group' }).subscribe({
      next: () => { this.sending.set(false); this.joined.set({ name: name.trim(), mobile: m.slice(0, 5) + ' ' + m.slice(5) }); this.draft = { name: '', type: 'shishya', mobile: '', town: '' }; },
      error: () => { this.sending.set(false); this.site.say(this.tr.translate('touch.sendError')); },
    });
  }
}
