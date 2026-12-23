import { Component, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { num } from '../../data/site';
import { ContactSender, mobileOf, problemOf } from '../../data/contact';

/** sam() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-sam-page',
  imports: [SegTabsComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #what><div class="card"><h2 style="font-size:19px">What is Samashrayanam?</h2><p class="sub" style="margin-top:4px">Samashrayanam means "to approach the Acharya with all sincerity". The Acharya initiates a person, irrespective of caste, creed or sex, as his sishya. Pancha Samskaram, the five purifications, is performed, and the person becomes a Sri Vaishnava.</p><p class="serif" style="font-size:17px;margin-top:8px;color:var(--deep)">thApa: pundra: tathA nAma: mantrO yAgas cha panchama:</p></div></ng-template>
    <ng-template #five><div style="display:flex;flex-direction:column;gap:6px">@for (x of FIVE; track $index) {<div class="ev" style="cursor:default"><span class="date"><b>{{ $index + 1 }}</b></span><span class="t" style="font-weight:500">{{ x }}</span></div>}</div></ng-template>
    <ng-template #ask>@if (sent(); as r) {<div class="card" style="display:flex;flex-direction:column;gap:8px" role="status"><h2 style="font-size:19px">Your request is with the Thirumaligai</h2><p class="sub">Thank you, {{ r.name }}. They will call you on {{ r.mobile }} about the date and place.</p><p class="sub">If you hear nothing in a week, email <a class="link" href="mailto:sridasarathy&#64;gmail.com">sridasarathy&#64;gmail.com</a>.</p><button class="btn sec" (click)="sent.set(null)">Send another request</button></div>} @else {<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">Ask for Samashrayanam</h2><p class="sub">Tell us who you are. The Thirumaligai will call you about the date and place.</p><div class="field"><label for="sn">Your name</label><input id="sn" #sn autocomplete="name" [value]="draft.name"></div><div class="g2"><div class="field"><label for="st">I am a</label><select id="st" #st><option value="abhimani" [selected]="draft.type === 'abhimani'">Abhimani</option><option value="shishya" [selected]="draft.type === 'shishya'">Shishya</option></select></div><div class="field"><label for="sp">Mobile number</label><input id="sp" #sp type="tel" inputmode="tel" autocomplete="tel" [value]="draft.mobile"></div></div><div class="field"><label for="sc">Your town</label><input id="sc" #sc [value]="draft.town"></div><button class="btn kum" [disabled]="sending()" (click)="sendAsk(sn.value, st.value, sp.value, sc.value)">{{ sending() ? 'Sending…' : 'Send request' }}</button><p class="sub" style="font-size:14px">Or email <a class="link" href="mailto:sridasarathy&#64;gmail.com">sridasarathy&#64;gmail.com</a>. Please come on an empty stomach on the day.</p></div>}</ng-template>
    <h1 class="h1" tabindex="-1">Samashrayanam</h1>
    @if (site.desktop()) {
      <div class="cols3"><div style="display:flex;flex-direction:column;gap:10px"><ng-container *ngTemplateOutlet="what" /></div><div style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:20px">The five samskarams</h2><ng-container *ngTemplateOutlet="five" /></div><ng-container *ngTemplateOutlet="ask" /></div>
    } @else {
      <nm-tabs [names]="['What it is', 'Five samskarams', 'Ask for it']" [sel]="tab()" />
      @switch (tab()) {
        @case (1) { <ng-container *ngTemplateOutlet="five" /> }
        @case (2) { <ng-container *ngTemplateOutlet="ask" /> }
        @default { <ng-container *ngTemplateOutlet="what" /> }
      }
    }`,
})
export class SamPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  private api = inject(ContactSender);
  sending = signal(false);
  sent = signal<{ name: string; mobile: string } | null>(null);
  /** What was typed, kept if sending fails or the tab changes. */
  draft = { name: '', type: 'abhimani', mobile: '', town: '' };

  /** Sends the request to POST /contact. Problems and failures show in the toast; the typed text stays. */
  sendAsk(name: string, type: string, mobile: string, town: string) {
    this.draft = { name, type, mobile, town };
    const p = problemOf(name, mobile);
    if (p) { this.site.say(p); return; }
    const m = mobileOf(mobile);
    this.sending.set(true);
    this.api.send({ kind: 'samashrayanam', name: name.trim(), type: type === 'shishya' ? 'shishya' : 'abhimani', mobile: m, postalAddress: town.trim() || undefined, query: 'Samashrayanam request' + (town.trim() ? ' · ' + town.trim() : '') }).subscribe({
      next: () => { this.sending.set(false); this.sent.set({ name: name.trim(), mobile: m.slice(0, 5) + ' ' + m.slice(5) }); this.draft = { name: '', type: 'abhimani', mobile: '', town: '' }; },
      error: () => { this.sending.set(false); this.site.say('Could not send. Please try again, or email sridasarathy@gmail.com.'); },
    });
  }
  FIVE = ['Thapam: the Sankha and Chakra on the arms', 'Pundram: the Thiruman on twelve places', 'Namam: a dasya name is given', 'Mantram: the three rahasya mantrams', 'Ijyai: how to worship at home'];
}
