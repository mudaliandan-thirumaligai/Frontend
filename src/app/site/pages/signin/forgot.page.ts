import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SiteService } from '../../site.service';
import { AuthService } from '../../../shared/services/Auth/auth.service';

/** Forgot password in the new look. Same request as the old page: the backend emails a reset link. */
@Component({
  selector: 'nm-forgot-page',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Forgot password</h1><p class="sub">Write your admin username. A link to set a new password goes to the email saved for it.</p>
    @if (sent()) {
      <div class="card" role="status" style="display:flex;flex-direction:column;gap:8px;max-width:520px;width:100%"><h2 style="font-size:19px">Check your email</h2><p class="sub">{{ sent() }}</p><a class="btn pri" routerLink="/signin">Back to Admin login</a></div>
    } @else {
      <form class="card" style="display:flex;flex-direction:column;gap:10px;max-width:520px;width:100%" (submit)="$event.preventDefault(); go(u.value)">
        <div class="field"><label for="fu">Username</label><input id="fu" #u autocomplete="username" autocapitalize="none" spellcheck="false"></div>
        <button class="btn pri" type="submit" [disabled]="busy()">{{ busy() ? 'Sending…' : 'Send the link' }}</button>
        <a class="link more" routerLink="/signin">Back to Admin login</a>
      </form>
    }`,
})
export class ForgotPage {
  private site = inject(SiteService);
  private auth = inject(AuthService);
  busy = signal(false);
  sent = signal('');

  go(username: string) {
    if (!username.trim()) { this.site.say('Please write your username'); return; }
    this.busy.set(true);
    this.auth.forgotPassword(username.trim()).pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => this.sent.set('If that username exists, a link to set a new password is on its way. It may take a few minutes.'),
      error: err => this.site.say(err?.error?.message || 'Could not send the link. Please try again.'),
    });
  }
}
