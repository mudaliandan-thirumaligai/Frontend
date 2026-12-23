import { Component, computed, inject, input, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { IMG } from '../../site/data/site';
import { AdminApi, ApiError } from '../data/admin-api';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';

/** Choose a new password, from the link in the reset email (/reset-password?token=…). */
@Component({
  selector: 'ad-reset',
  imports: [RouterLink, FieldComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <form class="card" novalidate (submit)="save($event)">
      <img [src]="IMG + 'logo.png'" alt="">
      @if (done()) {
        <h1 class="h1" tabindex="-1" style="font-size:28px">{{ 'admin.reset.done' | transloco }}</h1>
        <a class="btn pri big" routerLink="/admin/sign-in">{{ 'admin.common.signIn' | transloco }}</a>
      } @else if (expired() || !token()) {
        <h1 class="h1" tabindex="-1" style="font-size:28px">{{ 'admin.reset.badLink' | transloco }}</h1>
        <p>{{ (expired() ? 'admin.reset.tooOld' : 'admin.reset.missing') | transloco }}</p>
        <a class="btn pri big" routerLink="/admin/forgot">{{ 'admin.reset.askNew' | transloco }}</a>
        <a class="textlink" routerLink="/admin/sign-in" style="align-self:flex-start">{{ 'admin.common.backToSignIn' | transloco }}</a>
      } @else {
        <h1 class="h1" tabindex="-1" style="font-size:28px">{{ 'admin.reset.title' | transloco }}</h1>
        <ad-field [label]="('admin.common.newPassword' | transloco)" [type]="type()" autocomplete="new-password" [hint]="('admin.common.atLeast6' | transloco)" [(value)]="fresh" [error]="err()['fresh']" />
        <ad-field [label]="('admin.reset.again' | transloco)" [type]="type()" autocomplete="new-password" [(value)]="again" [error]="err()['again']" />
        <button class="textlink" type="button" style="align-self:flex-start" (click)="show.set(!show())">{{ (show() ? 'admin.reset.hide' : 'admin.reset.show') | transloco }}</button>
        @if (problem()) { <p class="err" role="alert">{{ problem() }}</p> }
        <button class="btn pri big" [disabled]="busy()">{{ (busy() ? 'admin.common.saving' : 'admin.common.savePassword') | transloco }}</button>
      }
    </form>`,
})
export class ResetPage {
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  /** From the address. */
  token = input<string>();
  IMG = IMG;
  fresh = signal('');
  again = signal('');
  show = signal(false);
  type = computed(() => (this.show() ? 'text' : 'password'));
  err = signal<Errors>({});
  problem = signal('');
  busy = signal(false);
  expired = signal(false);
  done = signal(false);

  async save(e: Event) {
    e.preventDefault();
    if (this.busy()) return;
    const at = document.activeElement as HTMLElement | null;
    this.problem.set('');
    this.err.set({
      fresh: this.fresh().length < 6 ? this.t('common.useAtLeast6') : '',
      again: this.again() !== this.fresh() ? this.t('reset.mismatch') : '',
    });
    if (hasErrors(this.err())) { setTimeout(focusFirstError); return; } // a click is drawn a moment later
    this.busy.set(true);
    try {
      await this.api.post('/auth/reset-password', { token: this.token(), newPassword: this.fresh() });
      this.done.set(true);
      this.toHeading();
    } catch (x) {
      const a = x as ApiError;
      if (a.status === 400) { this.expired.set(true); this.toHeading(); }
      else { this.problem.set(a.message); setTimeout(() => at?.focus()); }
    } finally { this.busy.set(false); }
  }

  private toHeading() { setTimeout(() => (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus()); }
}
