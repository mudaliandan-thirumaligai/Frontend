import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IMG } from '../../site/data/site';
import { AdminApi, ApiError } from '../data/admin-api';
import { FieldComponent } from '../ui/field.component';
import { focusFirstError } from '../ui/form';

/** Ask for a password reset link by email. While email is switched off, the server says so and we say whom to ask. */
@Component({
  selector: 'ad-forgot',
  imports: [RouterLink, FieldComponent],
  host: { style: 'display:contents' },
  template: `
    <form class="card" novalidate autocapitalize="none" (submit)="send($event)">
      <img [src]="IMG + 'logo.png'" alt="">
      @if (sent()) {
        <h1 class="h1" tabindex="-1" style="font-size:28px">Check your email</h1>
        <p>If that account exists, a reset link is on its way to its email.</p>
        <p class="sub">The link works for one hour.</p>
      } @else {
        <div><h1 class="h1" tabindex="-1" style="font-size:28px">Forgot password</h1><p class="sub">We send a link to the email of your account.</p></div>
        <ad-field label="Username" autocomplete="username" [(value)]="username" [error]="err()" />
        <div role="status" style="display:contents">
          @if (off()) { <div class="new" style="display:block"><p>{{ off() }}</p><p>Please ask the person who looks after the website.</p></div> }
        </div>
        @if (problem()) { <p class="err" role="alert">{{ problem() }}</p> }
        <button class="btn pri big" [disabled]="busy()">{{ busy() ? 'Sending…' : 'Send the link' }}</button>
      }
      <a class="textlink" routerLink="/admin/sign-in" style="align-self:flex-start">Back to sign in</a>
    </form>`,
})
export class ForgotPage {
  private api = inject(AdminApi);
  IMG = IMG;
  username = signal('');
  err = signal('');
  /** The server's words when it can't send email. */
  off = signal('');
  problem = signal('');
  busy = signal(false);
  sent = signal(false);

  async send(e: Event) {
    e.preventDefault();
    if (this.busy()) return;
    const username = this.username().trim(), at = document.activeElement as HTMLElement | null;
    this.off.set('');
    this.problem.set('');
    this.err.set(username ? '' : 'Please write your username');
    if (this.err()) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.post('/auth/forgot-password', { username });
      this.sent.set(true);
      setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus());
    } catch (x) {
      const a = x as ApiError;
      (a.status === 503 ? this.off : this.problem).set(a.message);
      setTimeout(() => at?.focus());
    } finally { this.busy.set(false); }
  }
}
