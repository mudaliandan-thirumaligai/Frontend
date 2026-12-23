import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IMG } from '../../site/data/site';
import { AdminApi, ApiError } from '../data/admin-api';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Choose a new password, from the link in the reset email (/reset-password?token=…). */
@Component({
  selector: 'ad-reset',
  imports: [RouterLink, FieldComponent],
  host: { style: 'display:contents' },
  template: `
    <form class="card" novalidate (submit)="save($event)">
      <img [src]="IMG + 'logo.png'" alt="">
      @if (done()) {
        <h1 class="h1" tabindex="-1" style="font-size:28px">Your new password is saved</h1>
        <a class="btn pri big" routerLink="/admin/sign-in">Sign in</a>
      } @else if (expired() || !token()) {
        <h1 class="h1" tabindex="-1" style="font-size:28px">This link does not work</h1>
        <p>{{ expired() ? 'It is too old, or it was used already. A link works once, for one hour.' : 'A part of it is missing. Please open the link from the email again, or ask for a new one.' }}</p>
        <a class="btn pri big" routerLink="/admin/forgot">Ask for a new link</a>
        <a class="textlink" routerLink="/admin/sign-in" style="align-self:flex-start">Back to sign in</a>
      } @else {
        <h1 class="h1" tabindex="-1" style="font-size:28px">Choose a new password</h1>
        <ad-field label="New password" [type]="type()" autocomplete="new-password" hint="At least 6 characters" [(value)]="fresh" [error]="err()['fresh']" />
        <ad-field label="The same password again" [type]="type()" autocomplete="new-password" [(value)]="again" [error]="err()['again']" />
        <button class="textlink" type="button" style="align-self:flex-start" (click)="show.set(!show())">{{ show() ? 'Hide' : 'Show' }} the passwords</button>
        @if (problem()) { <p class="err" role="alert">{{ problem() }}</p> }
        <button class="btn pri big" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save the new password' }}</button>
      }
    </form>`,
})
export class ResetPage {
  private api = inject(AdminApi);
  /** From the address. */
  token = input<string>();
  IMG = IMG;
  fresh = signal('');
  again = signal('');
  show = signal(false);
  type = computed(() => (this.show() ? 'text' : 'password'));
  err = signal<Errors>({});
  problem = signal('');
  busy = signal(false);
  expired = signal(false);
  done = signal(false);

  async save(e: Event) {
    e.preventDefault();
    if (this.busy()) return;
    const at = document.activeElement as HTMLElement | null;
    this.problem.set('');
    this.err.set({
      fresh: this.fresh().length < 6 ? 'Please use at least 6 characters' : '',
      again: this.again() !== this.fresh() ? 'The two passwords are not the same' : '',
    });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.post('/auth/reset-password', { token: this.token(), newPassword: this.fresh() });
      this.done.set(true);
      this.toHeading();
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 400) { this.expired.set(true); this.toHeading(); }
      else { this.problem.set(a.message); setTimeout(() => at?.focus()); }
    } finally { this.busy.set(false); }
  }

  private toHeading() { setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }
}
