import { Component, computed, inject, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Change the password of the person who is signed in. */
@Component({
  selector: 'ad-password',
  imports: [FieldComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.password' | transloco }}</h1>
    <form class="card col" style="width:100%;max-width:640px" novalidate (submit)="save($event)">
      <ad-field [label]="('admin.password.current' | transloco)" [type]="type()" autocomplete="current-password" [(value)]="old" [error]="err()['old']" />
      <ad-field [label]="('admin.common.newPassword' | transloco)" [type]="type()" autocomplete="new-password" [hint]="('admin.common.atLeast6' | transloco)" [(value)]="fresh" [error]="err()['fresh']" />
      <ad-field [label]="('admin.password.again' | transloco)" [type]="type()" autocomplete="new-password" [(value)]="again" [error]="err()['again']" />
      <button class="textlink" type="button" style="align-self:flex-start" (click)="show.set(!show())">{{ (show() ? 'admin.reset.hide' : 'admin.reset.show') | transloco }}</button>
      <button class="btn pri big" [disabled]="busy()">{{ (busy() ? 'admin.common.saving' : 'admin.common.savePassword') | transloco }}</button>
    </form>`,
})
export class PasswordPage {
  private api = inject(AdminApi);
  private ui = inject(AdminUi);
  private t = inject(AdminText).t;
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
      old: this.old() ? '' : this.t('password.writeCurrent'),
      fresh: this.fresh().length < 6 ? this.t('common.useAtLeast6') : '',
      again: this.again() !== this.fresh() ? this.t('password.mismatch') : '',
    });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.put('/auth/change-password', { oldPassword: this.old(), newPassword: this.fresh() });
      this.ui.say(this.t('password.changed'));
      this.router.navigateByUrl('/admin/more');
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 400 && /old password/i.test(a.message)) {
        this.err.set({ old: this.t('password.notCurrent') });
        focusFirstError();
      } else {
        this.ui.say(a.message);
        setTimeout(() => at?.focus());
      }
    } finally { this.busy.set(false); }
  }
}
