import { Component, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { num } from '../../data/site';
import { ContactSender, mobileOf, problemOf } from '../../data/contact';

/** touch() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-touch-page',
  imports: [SegTabsComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #join><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">Join the WhatsApp group</h2><p class="sub">News of utsavams and Swamy's travels comes through the group. The admin adds you.</p>@if (joined(); as r) {<div role="status" style="display:flex;flex-direction:column;gap:8px"><p class="sub">Thank you, {{ r.name }}. The admin will add {{ r.mobile }} to the group.</p><button class="btn sec" (click)="joined.set(null)">Ask for another number</button></div>} @else {<div class="field"><label for="jn">Your name</label><input id="jn" #jn autocomplete="name" [value]="draft.name"></div><div class="g2"><div class="field"><label for="jt">I am a</label><select id="jt" #jt><option value="shishya" [selected]="draft.type === 'shishya'">Shishya</option><option value="abhimani" [selected]="draft.type === 'abhimani'">Abhimani</option></select></div><div class="field"><label for="jw">WhatsApp number</label><input id="jw" #jw type="tel" inputmode="tel" autocomplete="tel" [value]="draft.mobile"></div></div><div class="field"><label for="jc">Your town</label><input id="jc" #jc [value]="draft.town"></div><button class="btn pri" [disabled]="sending()" (click)="sendJoin(jn.value, jt.value, jw.value, jc.value)">{{ sending() ? 'Sending…' : 'Ask to join' }}</button>}</div></ng-template>
    <ng-template #write><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">Write to Swamy</h2><p class="sub">A short message. The Thirumaligai replies to you.</p>@if (wrote(); as r) {<div role="status" style="display:flex;flex-direction:column;gap:8px"><p class="sub">Thank you, {{ r.name }}. Your message is with the Thirumaligai. They will reply on {{ r.mobile }}.</p><button class="btn sec" (click)="wrote.set(null)">Write another message</button></div>} @else {<div class="field"><label for="wn">Your name</label><input id="wn" #wn autocomplete="name" [value]="wdraft.name"></div><div class="g2"><div class="field"><label for="wt">I am a</label><select id="wt" #wt><option value="shishya" [selected]="wdraft.type === 'shishya'">Shishya</option><option value="abhimani" [selected]="wdraft.type === 'abhimani'">Abhimani</option></select></div><div class="field"><label for="wp">Mobile number</label><input id="wp" #wp type="tel" inputmode="tel" autocomplete="tel" [value]="wdraft.mobile"></div></div><div class="field"><label for="wm">Message</label><textarea id="wm" #wm [value]="wdraft.text"></textarea></div><button class="btn pri" [disabled]="sending()" (click)="sendWrite(wn.value, wt.value, wp.value, wm.value)">{{ sending() ? 'Sending…' : 'Send' }}</button>}</div></ng-template>
    <h1 class="h1" tabindex="-1">Stay in touch</h1>
    @if (site.desktop()) {
      <div class="cols"><ng-container *ngTemplateOutlet="join" /><ng-container *ngTemplateOutlet="write" /></div>
    } @else {
      <nm-tabs [names]="['Join the group', 'Write to Swamy']" [sel]="tab()" />
      <ng-container *ngTemplateOutlet="tab() === 1 ? write : join" />
    }
    <p class="sub">Follow the Thirumaligai: <a class="link" href="https://www.instagram.com/mudaliandanswamithirumaligai/" target="_blank" rel="noopener">Instagram</a> · <a class="link" href="https://www.facebook.com/Mudaliandanswamithirumaligai/" target="_blank" rel="noopener">Facebook</a></p>`,
})
export class TouchPage {
  site = inject(SiteService);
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
    const p = problemOf(name, mobile) || (text.trim() ? '' : 'Please write your message');
    if (p) { this.site.say(p); return; }
    const m = mobileOf(mobile);
    this.sending.set(true);
    this.api.send({ kind: 'message', name: name.trim(), type: type === 'abhimani' ? 'abhimani' : 'shishya', mobile: m, query: 'Message to Swamy: ' + text.trim() }).subscribe({
      next: () => { this.sending.set(false); this.wrote.set({ name: name.trim(), mobile: m.slice(0, 5) + ' ' + m.slice(5) }); this.wdraft = { name: '', type: 'shishya', mobile: '', text: '' }; },
      error: () => { this.sending.set(false); this.site.say('Could not send. Please try again.'); },
    });
  }

  /** Asks the admin to add a number to the WhatsApp group, through POST /contact. */
  sendJoin(name: string, type: string, mobile: string, town: string) {
    this.draft = { name, type, mobile, town };
    const p = problemOf(name, mobile, 'WhatsApp number');
    if (p) { this.site.say(p); return; }
    const m = mobileOf(mobile);
    this.sending.set(true);
    this.api.send({ kind: 'group', name: name.trim(), type: type === 'abhimani' ? 'abhimani' : 'shishya', mobile: m, whatsappNumber: m, postalAddress: town.trim() || undefined, query: 'Please add me to the WhatsApp group' }).subscribe({
      next: () => { this.sending.set(false); this.joined.set({ name: name.trim(), mobile: m.slice(0, 5) + ' ' + m.slice(5) }); this.draft = { name: '', type: 'shishya', mobile: '', town: '' }; },
      error: () => { this.sending.set(false); this.site.say('Could not send. Please try again.'); },
    });
  }
}
