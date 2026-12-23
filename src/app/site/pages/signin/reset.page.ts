import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SiteService } from '../../site.service';
import { AuthService } from '../../../shared/services/Auth/auth.service';

/** Set a new password from the emailed link (?token=). Same rules as the old page: at least 6 characters, typed twice. */
@Component({
  selector: 'nm-reset-page',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">New password</h1>
    @if (!token) {
      <div class="card" style="display:flex;flex-direction:column;gap:8px;max-width:520px;width:100%"><p class="sub">This link is not complete. Open the link from the email again, or ask for a new one.</p><a class="btn pri" routerLink="/forgot-password">Ask for a new link</a></div>
    } @else if (done()) {
      <div class="card" role="status" style="display:flex;flex-direction:column;gap:8px;max-width:520px;width:100%"><h2 style="font-size:19px">Your password is changed</h2><p class="sub">Sign in with the new password.</p><a class="btn pri" routerLink="/signin">Admin login</a></div>
    } @else {
      <p class="sub">At least 6 characters. Write it twice.</p>
      <form class="card" style="display:flex;flex-direction:column;gap:10px;max-width:520px;width:100%" (submit)="$event.preventDefault(); go(a.value, b.value)">
        <div class="field"><label for="ra">New password</label><div style="display:flex;gap:8px"><input id="ra" #a style="flex:1;min-width:0" [type]="show() ? 'text' : 'password'" autocomplete="new-password"><button type="button" class="btn sec" style="flex:none" [attr.aria-pressed]="show()" aria-controls="ra rb" (click)="show.set(!show())">{{ show() ? 'Hide' : 'Show' }}</button></div></div>
        <div class="field"><label for="rb">The same password again</label><input id="rb" #b [type]="show() ? 'text' : 'password'" autocomplete="new-password"></div>
        <button class="btn pri" type="submit" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save the new password' }}</button>
      </form>
    }`,
})
export class ResetPage {
  private site = inject(SiteService);
  private auth = inject(AuthService);
  token: string = inject(ActivatedRoute).snapshot.queryParams['token'] || '';
  show = signal(false);
  busy = signal(false);
  done = signal(false);

  go(a: string, b: string) {
    if (!a || !b) { this.site.say('Please write the new password twice'); return; }
    if (a.length < 6) { this.site.say('The password needs at least 6 characters'); return; }
    if (a !== b) { this.site.say('The two passwords are not the same'); return; }
    this.busy.set(true);
    this.auth.resetPassword(this.token, a).pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => this.done.set(true),
      error: err => this.site.say(err?.error?.message || 'Could not save the password. The link may be old; ask for a new one.'),
    });
  }
}
