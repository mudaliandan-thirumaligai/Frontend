import { Component, inject, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { session } from '../data/session';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Who is signed in, and adding another admin. The server has no list of admins, so none is shown. */
@Component({
  selector: 'ad-admins',
  imports: [FieldComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.admins' | transloco }}</h1>
    <p class="sub">{{ 'admin.admins.intro' | transloco }}</p>
    <div [class]="ui.desktop() ? 'cols' : 'col'">
      <div class="col">
        <div class="ev"><span><span class="t" style="overflow-wrap:anywhere">{{ me }}</span><span class="x">{{ 'admin.admins.you' | transloco }}</span></span></div>
        @if (ui.desktop()) { <p class="sub">{{ 'admin.admins.noList' | transloco }}</p> }
      </div>
      <form class="card col" novalidate autocapitalize="none" (submit)="add($event)">
        <h2 style="font-size:20px">{{ 'admin.admins.addTitle' | transloco }}</h2>
        <ad-field [label]="('admin.common.username' | transloco)" [(value)]="username" [error]="err()['username']" />
        <ad-field [label]="('admin.common.email' | transloco)" type="email" inputmode="email" [(value)]="email" [error]="err()['email']" />
        <ad-field [label]="('admin.admins.firstPassword' | transloco)" [hint]="('admin.admins.passwordHint' | transloco)" [(value)]="password" [error]="err()['password']" />
        <button class="btn pri big" [disabled]="busy()">{{ (busy() ? 'admin.common.adding' : 'admin.admins.addThis') | transloco }}</button>
      </form>
    </div>`,
})
export class AdminsPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  me = session.username();
  username = signal('');
  email = signal('');
  password = signal('');
  err = signal<Errors>({});
  busy = signal(false);

  async add(e: Event) {
    e.preventDefault();
    if (this.busy()) return;
    const username = this.username().trim(), email = this.email().trim(), at = document.activeElement as HTMLElement | null;
    this.err.set({
      username: username ? '' : this.t('admins.writeUsername'),
      email: /^\S+@\S+\.\S+$/.test(email) ? '' : this.t('admins.writeEmail'),
      password: this.password().length < 6 ? this.t('common.useAtLeast6') : '',
    });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.post('/auth/register', { username, email, password: this.password() });
      [this.username, this.email, this.password].forEach(f => f.set(''));
      this.ui.say(this.t('admins.addedOk', { name: username }));
      setTimeout(() => at?.focus());
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 409) {
        this.err.set({ username: this.t('admins.taken') });
        focusFirstError();
      } else {
        this.ui.say(a.message);
        setTimeout(() => at?.focus());
      }
    } finally { this.busy.set(false); }
  }
}
