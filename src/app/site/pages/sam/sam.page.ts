import { Component, computed, inject, input, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { KRAMAM_PDF, num } from '../../data/site';
import { RouterLink } from '@angular/router';
import { ContactSender, mobileOf, problemOf } from '../../data/contact';
import { LanguageService } from '../../../shared/services/language.service';

/** sam() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-sam-page',
  imports: [SegTabsComponent, NgTemplateOutlet, RouterLink, TranslocoPipe],
  providers: [provideTranslocoScope('sam')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #what><div class="card"><h2 style="font-size:19px">{{ 'sam.whatTitle' | transloco }}</h2><p class="sub" style="margin-top:4px">{{ 'sam.whatText' | transloco }}</p><p class="serif" style="font-size:17px;margin-top:8px;color:var(--deep)">thApa: pundra: tathA nAma: mantrO yAgas cha panchama:</p><div class="row" style="margin-top:8px"><a class="btn sec" routerLink="/samashrayanam/in-full">{{ 'sam.readFull' | transloco }}</a><a class="btn sec" [href]="KRAMAM_PDF" target="_blank" rel="noopener">{{ 'sam.kramam' | transloco }}</a></div></div></ng-template>
    <ng-template #five><div style="display:flex;flex-direction:column;gap:6px">@for (x of FIVE; track $index) {<div class="ev" style="cursor:default"><span class="date"><b>{{ $index + 1 }}</b></span><span class="t" style="font-weight:500">{{ 'sam.' + x | transloco }}</span></div>}</div></ng-template>
    <ng-template #ask>@if (sent(); as r) {<div class="card" style="display:flex;flex-direction:column;gap:8px" role="status"><h2 style="font-size:19px">{{ 'sam.sentTitle' | transloco }}</h2><p class="sub">{{ 'sam.sentText' | transloco: { name: r.name, mobile: r.mobile } }}</p><p class="sub">{{ 'sam.noReply' | transloco }} <a class="link" href="mailto:sridasarathy&#64;gmail.com">sridasarathy&#64;gmail.com</a>.</p><button class="btn sec" (click)="sent.set(null)">{{ 'sam.another' | transloco }}</button></div>} @else {<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">{{ 'sam.askTitle' | transloco }}</h2><p class="sub">{{ 'sam.askIntro' | transloco }}</p><div class="field"><label for="sn">{{ 'sam.yourName' | transloco }}</label><input id="sn" #sn autocomplete="name" [value]="draft.name"></div><div class="g2"><div class="field"><label for="st">{{ 'sam.iAm' | transloco }}</label><select id="st" #st><option value="abhimani" [selected]="draft.type === 'abhimani'">{{ 'sam.abhimani' | transloco }}</option><option value="shishya" [selected]="draft.type === 'shishya'">{{ 'sam.shishya' | transloco }}</option></select></div><div class="field"><label for="sp">{{ 'sam.mobile' | transloco }}</label><input id="sp" #sp type="tel" inputmode="tel" autocomplete="tel" [value]="draft.mobile"></div></div><div class="field"><label for="sc">{{ 'sam.town' | transloco }}</label><input id="sc" #sc [value]="draft.town"></div><button class="btn kum" [disabled]="sending()" (click)="sendAsk(sn.value, st.value, sp.value, sc.value)">{{ (sending() ? 'sam.sending' : 'sam.sendRequest') | transloco }}</button>@if (!taD()) {<ng-container *ngTemplateOutlet="note" />}</div>}</ng-template>
    <ng-template #note><p class="sub" style="font-size:14px">{{ 'sam.orEmail' | transloco }} <a class="link" href="mailto:sridasarathy&#64;gmail.com">sridasarathy&#64;gmail.com</a>. {{ 'sam.emptyStomach' | transloco }}</p></ng-template>
    <h1 class="h1" tabindex="-1">{{ 'sam.title' | transloco }}</h1>
    @if (site.desktop()) {
      <div class="cols3"><div style="display:flex;flex-direction:column;gap:10px"><ng-container *ngTemplateOutlet="what" />@if (taD() && !sent()) {<div class="card"><ng-container *ngTemplateOutlet="note" /></div>}</div><div style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:20px">{{ 'sam.fiveTitle' | transloco }}</h2><ng-container *ngTemplateOutlet="five" /></div><ng-container *ngTemplateOutlet="ask" /></div>
    } @else {
      <nm-tabs [names]="[('sam.tabWhat' | transloco), ('sam.tabFive' | transloco), ('sam.tabAsk' | transloco)]" [sel]="tab()" />
      @switch (tab()) {
        @case (1) { <ng-container *ngTemplateOutlet="five" /> }
        @case (2) { <ng-container *ngTemplateOutlet="ask" /> }
        @default { <ng-container *ngTemplateOutlet="what" /> }
      }
    }`,
})
export class SamPage {
  site = inject(SiteService);
  KRAMAM_PDF = KRAMAM_PDF;
  private tr = inject(TranslocoService);
  private tc = (k: string, p?: Record<string, unknown>) => this.tr.translate('contact.' + k, p);
  tab = input(0, { transform: num });
  /** Tamil on desktop: the form's email note moves under "What is it?", as the Tamil form column did not fit one screen. */
  private lang = inject(LanguageService).lang;
  taD = computed(() => this.site.desktop() && this.lang() === 'ta');
  private api = inject(ContactSender);
  sending = signal(false);
  sent = signal<{ name: string; mobile: string } | null>(null);
  /** What was typed, kept if sending fails or the tab changes. */
  draft = { name: '', type: 'abhimani', mobile: '', town: '' };

  /** Sends the request to POST /contact. Problems and failures show in the toast; the typed text stays. */
  sendAsk(name: string, type: string, mobile: string, town: string) {
    this.draft = { name, type, mobile, town };
    const p = problemOf(name, mobile, 'mobile', this.tc);
    if (p) { this.site.say(p); return; }
    const m = mobileOf(mobile);
    this.sending.set(true);
    this.api.send({ kind: 'samashrayanam', name: name.trim(), type: type === 'shishya' ? 'shishya' : 'abhimani', mobile: m, postalAddress: town.trim() || undefined, query: 'Samashrayanam request' + (town.trim() ? ' · ' + town.trim() : '') }).subscribe({
      next: () => { this.sending.set(false); this.sent.set({ name: name.trim(), mobile: m.slice(0, 5) + ' ' + m.slice(5) }); this.draft = { name: '', type: 'abhimani', mobile: '', town: '' }; },
      error: () => { this.sending.set(false); this.site.say(this.tr.translate('sam.sendError')); },
    });
  }
  FIVE = ['thapam', 'pundram', 'namam', 'mantram', 'ijyai'];
}
