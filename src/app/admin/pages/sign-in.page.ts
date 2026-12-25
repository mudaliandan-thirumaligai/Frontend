import { Component, inject, input, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { Router, RouterLink } from '@angular/router';
import { IMG } from '../../site/data/site';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { SignedIn, session } from '../data/session';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Chrome, Edge and Android browsers; not in TypeScript's own types. */
type PasswordCredentialType = new (data: { id: string; password: string }) => Credential;
const PasswordCredential = (window as { PasswordCredential?: PasswordCredentialType }).PasswordCredential;

/** Sign in with a username and password, then on to the page that was asked for. */
@Component({
  selector: 'ad-sign-in',
  imports: [RouterLink, FieldComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <form class="card" novalidate autocapitalize="none" (submit)="signIn($event)">
      <img [src]="IMG + 'logo.png'" alt="">
      <div><h1 class="h1" tabindex="-1" style="font-size:28px">{{ 'admin.layout.brand' | transloco }}</h1><p class="sub">{{ 'admin.signIn.intro' | transloco }}</p></div>
      @if (why() === 'ended') { <div class="new">{{ 'admin.api.ended' | transloco }}</div> }
      <ad-field [label]="('admin.common.username' | transloco)" autocomplete="username" [(value)]="username" [error]="err()['username']" />
      <ad-field [label]="('admin.common.password' | transloco)" [type]="show() ? 'text' : 'password'" autocomplete="current-password" [(value)]="password" [error]="err()['password']" />
      <button class="textlink" type="button" style="align-self:flex-start" (click)="show.set(!show())">{{ (show() ? 'admin.signIn.hide' : 'admin.signIn.show') | transloco }}</button>
      @if (canSave) { <label class="row" style="flex-wrap:nowrap;gap:10px;min-height:44px;cursor:pointer"><input class="chk" type="checkbox" [checked]="save()" (change)="save.set(!save())"><span>{{ 'admin.signIn.save' | transloco }}<span class="hint" style="display:block">{{ 'admin.signIn.saveHint' | transloco }}</span></span></label> }
      @if (problem()) { <p class="err" role="alert">{{ problem() }}</p> }
      <button class="btn pri big" [disabled]="busy()">{{ (busy() ? 'admin.signIn.busy' : 'admin.common.signIn') | transloco }}</button>
      @if (slow()) { <p class="sub">{{ 'admin.signIn.slow' | transloco }}</p> }
      <div class="row sp"><a class="textlink" routerLink="/admin/forgot">{{ 'admin.signIn.forgot' | transloco }}</a><a class="textlink" href="/">{{ 'admin.signIn.backToSite' | transloco }}</a></div>
    </form>`,
})
export class SignInPage {
  private api = inject(AdminApi);
  private router = inject(Router);
  private ui = inject(AdminUi);
  private t = inject(AdminText).t;
  /** From the address: the page to go to afterwards, and why we are here. */
  next = input<string>();
  why = input<string>();
  IMG = IMG;
  username = signal('');
  password = signal('');
  show = signal(false);
  /** Save password: the browser's own password manager keeps it, never the site. Browsers without this ask by themselves. */
  canSave = !!PasswordCredential;
  save = signal(false);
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
    this.err.set({ username: username ? '' : this.t('common.writeUsername'), password: this.password() ? '' : this.t('signIn.writePassword') });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    const timer = setTimeout(() => { this.slow.set(true); this.ui.live.set(this.t('signIn.slow')); }, 4000);
    try {
      const s = await this.api.post<SignedIn>('/auth/signin', { username, password: this.password() });
      if (s.role === 'admin') {
        session.start(s);
        // Not awaited: the browser asks the person to confirm, and signing in goes on meanwhile
        if (PasswordCredential && this.save()) navigator.credentials.store(new PasswordCredential({ id: username, password: this.password() })).catch(() => { /* not saved */ });
        const next = this.next() || '';
        await this.router.navigateByUrl(next.startsWith('/admin') ? next : '/admin', { replaceUrl: true });
        return;
      }
      this.problem.set(this.t('signIn.notAdmin'));
      setTimeout(() => at?.focus());
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 401) {
        this.err.set({ password: this.t('signIn.wrong') });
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
