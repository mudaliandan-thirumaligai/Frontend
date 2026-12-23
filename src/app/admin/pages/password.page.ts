import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Change the password of the person who is signed in. */
@Component({
  selector: 'ad-password',
  imports: [FieldComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Change my password</h1>
    <form class="card col" style="width:100%;max-width:640px" novalidate (submit)="save($event)">
      <ad-field label="Password you use now" [type]="type()" autocomplete="current-password" [(value)]="old" [error]="err()['old']" />
      <ad-field label="New password" [type]="type()" autocomplete="new-password" hint="At least 6 characters" [(value)]="fresh" [error]="err()['fresh']" />
      <ad-field label="New password again" [type]="type()" autocomplete="new-password" [(value)]="again" [error]="err()['again']" />
      <button class="textlink" type="button" style="align-self:flex-start" (click)="show.set(!show())">{{ show() ? 'Hide' : 'Show' }} the passwords</button>
      <button class="btn pri big" [disabled]="busy()">{{ busy() ? 'Saving…' : 'Save the new password' }}</button>
    </form>`,
})
export class PasswordPage {
  private api = inject(AdminApi);
  private ui = inject(AdminUi);
  private router = inject(Router);
  old = signal('');
  fresh = signal('');
  again = signal('');
  show = signal(false);
  type = computed(() => (this.show() ? 'text' : 'password'));
  err = signal<Errors>({});
  busy = signal(false);

  async save(e: Event) {
    e.preventDefault();
    if (this.busy()) return;
    const at = document.activeElement as HTMLElement | null;
    this.err.set({
      old: this.old() ? '' : 'Please write the password you use now',
      fresh: this.fresh().length < 6 ? 'Please use at least 6 characters' : '',
      again: this.again() !== this.fresh() ? 'The two new passwords are not the same' : '',
    });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.put('/auth/change-password', { oldPassword: this.old(), newPassword: this.fresh() });
      this.ui.say('Your password is changed.');
      this.router.navigateByUrl('/admin/more');
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 400 && /old password/i.test(a.message)) {
        this.err.set({ old: 'This is not the password you use now' });
        focusFirstError();
      } else {
        this.ui.say(a.message);
        setTimeout(() => at?.focus());
      }
    } finally { this.busy.set(false); }
  }
}
