import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IMG } from '../../site/data/site';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { SignedIn, session } from '../data/session';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Sign in with a username and password, then on to the page that was asked for. */
@Component({
  selector: 'ad-sign-in',
  imports: [RouterLink, FieldComponent],
  host: { style: 'display:contents' },
  template: `
    <form class="card" novalidate autocapitalize="none" (submit)="signIn($event)">
      <img [src]="IMG + 'logo.png'" alt="">
      <div><h1 class="h1" tabindex="-1" style="font-size:28px">Thirumaligai admin</h1><p class="sub">For the people who look after the site.</p></div>
      @if (why() === 'ended') { <div class="new">Your sign-in ended. Please sign in again.</div> }
      <ad-field label="Username" autocomplete="username" [(value)]="username" [error]="err()['username']" />
      <ad-field label="Password" [type]="show() ? 'text' : 'password'" autocomplete="current-password" [(value)]="password" [error]="err()['password']" />
      <button class="textlink" type="button" style="align-self:flex-start" (click)="show.set(!show())">{{ show() ? 'Hide' : 'Show' }} the password</button>
      @if (problem()) { <p class="err" role="alert">{{ problem() }}</p> }
      <button class="btn pri big" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
      @if (slow()) { <p class="sub">{{ SLOW }}</p> }
      <div class="row sp"><a class="textlink" routerLink="/admin/forgot">Forgot password?</a><a class="textlink" href="/">Back to the site</a></div>
    </form>`,
})
export class SignInPage {
  private api = inject(AdminApi);
  private router = inject(Router);
  private ui = inject(AdminUi);
  /** From the address: the page to go to afterwards, and why we are here. */
  next = input<string>();
  why = input<string>();
  IMG = IMG;
  SLOW = 'Still trying. The first time can take a minute.';
  username = signal('');
  password = signal('');
  show = signal(false);
  err = signal<Errors>({});
  problem = signal('');
  busy = signal(false);
  slow = signal(false);

  constructor() {
    if (session.live()) this.router.navigateByUrl('/admin', { replaceUrl: true });
    // An old token must not travel with the new sign-in
    else session.end();
  }

  async signIn(e: Event) {
    e.preventDefault();
    if (this.busy()) return;
    const username = this.username().trim(), at = document.activeElement as HTMLElement | null;
    this.problem.set('');
    this.err.set({ username: username ? '' : 'Please write your username', password: this.password() ? '' : 'Please write your password' });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    const timer = setTimeout(() => { this.slow.set(true); this.ui.live.set(this.SLOW); }, 4000);
    try {
      const s = await this.api.post<SignedIn>('/auth/signin', { username, password: this.password() });
      if (s.role === 'admin') {
        session.start(s);
        const next = this.next() || '';
        await this.router.navigateByUrl(next.startsWith('/admin') ? next : '/admin', { replaceUrl: true });
        return;
      }
      this.problem.set("This account can't open the admin pages. Please use an admin's username.");
      setTimeout(() => at?.focus());
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 401) {
        this.err.set({ password: 'The username or password is not right.' });
        focusFirstError();
      } else {
        this.problem.set(a.message);
        setTimeout(() => at?.focus());
      }
    } finally {
      clearTimeout(timer);
      this.ui.live.set('');
      this.slow.set(false);
      this.busy.set(false);
    }
  }
}
