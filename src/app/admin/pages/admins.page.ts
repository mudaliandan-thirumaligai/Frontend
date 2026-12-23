import { Component, inject, signal } from '@angular/core';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { session } from '../data/session';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Who is signed in, and adding another admin. The server has no list of admins, so none is shown. */
@Component({
  selector: 'ad-admins',
  imports: [FieldComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Admins</h1>
    <p class="sub">Every admin can do everything here, and can add other admins.</p>
    <div [class]="ui.desktop() ? 'cols' : 'col'">
      <div class="col">
        <div class="ev"><span><span class="t" style="overflow-wrap:anywhere">{{ me }}</span><span class="x">You, signed in now</span></span></div>
        @if (ui.desktop()) { <p class="sub">The other admins can't be listed here yet.</p> }
      </div>
      <form class="card col" novalidate autocapitalize="none" (submit)="add($event)">
        <h2 style="font-size:20px">Add an admin</h2>
        <ad-field label="Username" [(value)]="username" [error]="err()['username']" />
        <ad-field label="Email" type="email" inputmode="email" [(value)]="email" [error]="err()['email']" />
        <ad-field label="First password" hint="At least 6 characters. Tell it to them; they change it later." [(value)]="password" [error]="err()['password']" />
        <button class="btn pri big" [disabled]="busy()">{{ busy() ? 'Adding…' : 'Add this admin' }}</button>
      </form>
    </div>`,
})
export class AdminsPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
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
      username: username ? '' : 'Please write a username',
      email: /^\S+@\S+\.\S+$/.test(email) ? '' : 'Please write their email, like name@example.com',
      password: this.password().length < 6 ? 'Please use at least 6 characters' : '',
    });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.post('/auth/register', { username, email, password: this.password() });
      [this.username, this.email, this.password].forEach(f => f.set(''));
      this.ui.say(`${username} is added and can sign in now.`);
      setTimeout(() => at?.focus());
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 409) {
        this.err.set({ username: 'That username is already taken. Please choose another.' });
        focusFirstError();
      } else {
        this.ui.say(a.message);
        setTimeout(() => at?.focus());
      }
    } finally { this.busy.set(false); }
  }
}
