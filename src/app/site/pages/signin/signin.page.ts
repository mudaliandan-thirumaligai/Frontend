import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SiteService } from '../../site.service';
import { AuthService } from '../../../shared/services/Auth/auth.service';

/** Admin sign-in in the new look. Same login as the old page (AuthService.login goes to /admin/calendar). */
@Component({
  selector: 'nm-signin-page',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Admin login</h1><p class="sub">For the Thirumaligai's admins only.</p>
    <form class="card" style="display:flex;flex-direction:column;gap:10px;max-width:520px;width:100%" (submit)="$event.preventDefault(); go(u.value, p.value)">
      <div class="field"><label for="au">Username</label><input id="au" #u autocomplete="username" autocapitalize="none" spellcheck="false"></div>
      <div class="field"><label for="ap">Password</label><div style="display:flex;gap:8px"><input id="ap" #p style="flex:1;min-width:0" [type]="show() ? 'text' : 'password'" autocomplete="current-password"><button type="button" class="btn sec" style="flex:none" [attr.aria-pressed]="show()" aria-controls="ap" (click)="show.set(!show())">{{ show() ? 'Hide' : 'Show' }}</button></div></div>
      <button class="btn pri" type="submit" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
      <a class="link more" routerLink="/forgot-password">Forgot password?</a>
    </form>`,
})
export class SigninPage {
  site = inject(SiteService);
  private auth = inject(AuthService);
  show = signal(false);
  busy = signal(false);

  go(username: string, password: string) {
    if (!username.trim() || !password) { this.site.say('Please write your username and password'); return; }
    this.busy.set(true);
    this.auth.login(username.trim(), password).pipe(finalize(() => this.busy.set(false))).subscribe({
      error: err => this.site.say(err?.status === 401 || err?.status === 400 ? 'That username or password is not right' : 'Could not sign in. Please try again.'),
    });
  }
}
