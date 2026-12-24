import { Component, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PhoneService } from '../phone.service';

/** The times to choose from, and their words. */
const TIMES = [['06:30', 'morning'], ['12:00', 'midday'], ['19:00', 'evening']] as const;

/** The daily reminder in the app (mock-up 2 in docs/prototypes/notify). ask: the question after a prayer; otherwise the settings, where a tap is enough. */
@Component({
  selector: 'nm-remind',
  imports: [TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <div class="card remind">
      <div><h2>{{ (ask() ? 'remind.askTitle' : 'remind.title') | transloco }}</h2><p class="sub">{{ (ask() ? 'remind.about' : 'remind.setAbout') | transloco }}</p></div>
      <div class="rts" role="group" [attr.aria-label]="'remind.title' | transloco">
        @for (t of times; track t[0]) {<button class="rt" [attr.aria-pressed]="at() === t[0]" (click)="choose(t[0])"><span>{{ 'remind.' + t[1] | transloco }}</span><b>{{ 'remind.' + t[1] + 'At' | transloco }}</b></button>}
        @if (!ask()) {<button class="rt" [attr.aria-pressed]="!at()" (click)="choose('')"><span>{{ 'remind.off' | transloco }}</span></button>}
      </div>
      @if (ask()) {
        <p class="sub">{{ 'remind.newsToo' | transloco }}</p>
        <div class="row"><button class="btn pri" (click)="phone.remindAt(at())">{{ 'remind.yes' | transloco }}</button><button class="btn sec" (click)="phone.notNow()">{{ 'remind.notNow' | transloco }}</button></div>
      } @else {
        <button class="rt" role="switch" [attr.aria-checked]="phone.news()" (click)="phone.setNews(!phone.news())"><span>{{ 'remind.news' | transloco }}</span><b>{{ (phone.news() ? 'remind.on' : 'remind.offShort') | transloco }}</b></button>
      }
      @if (phone.blocked()) {<p class="err" role="alert">{{ 'remind.blocked' | transloco }}</p>}
    </div>`,
})
export class RemindComponent {
  phone = inject(PhoneService);
  ask = input(false);
  times = TIMES;
  /** While asking, the time is only marked; Yes turns it on. */
  private marked = signal<string>(TIMES[0][0]);
  at = () => (this.ask() ? this.marked() : this.phone.set().at);
  choose(at: string) { if (this.ask()) this.marked.set(at); else this.phone.remindAt(at); }
}
