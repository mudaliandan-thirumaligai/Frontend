import { Component, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { num } from '../../data/site';

/** touch() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-touch-page',
  imports: [SegTabsComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #join><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">Join the WhatsApp group</h2><p class="sub">News of utsavams and Swamy's travels comes through the group. The admin adds you.</p><div class="field"><label for="jn">Your name</label><input id="jn" autocomplete="name"></div><div class="g2"><div class="field"><label for="jt">I am a</label><select id="jt"><option>Shishya</option><option>Abhimani</option></select></div><div class="field"><label for="jw">WhatsApp number</label><input id="jw" type="tel" autocomplete="tel"></div></div><div class="field"><label for="jc">Your town</label><input id="jc"></div><button class="btn pri" (click)="site.say('Thank you. The admin will add you to the group.')">Ask to join</button></div></ng-template>
    <ng-template #write><div class="card" style="display:flex;flex-direction:column;gap:8px"><h2 style="font-size:19px">Write to Swamy</h2><p class="sub">A short message. The Thirumaligai replies to you.</p><div class="field"><label for="wn">Your name</label><input id="wn" autocomplete="name"></div><div class="field"><label for="wp">Mobile number</label><input id="wp" type="tel" autocomplete="tel"></div><div class="field"><label for="wm">Message</label><textarea id="wm"></textarea></div><button class="btn pri" (click)="site.say('Message sent. You will get a reply.')">Send</button></div></ng-template>
    <h1 class="h1" tabindex="-1">Stay in touch</h1>
    @if (site.desktop()) {
      <div class="cols"><ng-container *ngTemplateOutlet="join" /><ng-container *ngTemplateOutlet="write" /></div>
    } @else {
      <nm-tabs [names]="['Join the group', 'Write to Swamy']" [sel]="tab()" />
      <ng-container *ngTemplateOutlet="tab() === 1 ? write : join" />
    }`,
})
export class TouchPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
}
