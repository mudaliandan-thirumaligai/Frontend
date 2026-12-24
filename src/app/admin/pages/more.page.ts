import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { session } from '../data/session';

/** The pages that are not in the phone's tabs, the password, and signing out. */
@Component({
  selector: 'ad-more',
  imports: [RouterLink, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'admin.titles.more' | transloco }}</h1>
    <div class="doors">
      @for (d of doors; track d[2]) { <a class="door" [routerLink]="d[2]"><span class="t">{{ 'admin.' + d[0] | transloco }}</span><span class="x">{{ 'admin.' + d[1] | transloco }}</span></a> }
    </div>
    <div class="row">
      <a class="btn sec" routerLink="/admin/password">{{ 'admin.titles.password' | transloco }}</a>
      <button class="btn sec" type="button" (click)="signOut()">{{ 'admin.more.signOut' | transloco }}</button>
      @if (ui.desktop()) { <a class="btn sec" href="/" target="_blank" rel="noopener">{{ 'admin.common.seeSite' | transloco }}</a> }
    </div>`,
})
export class MorePage {
  ui = inject(AdminUi);
  private router = inject(Router);
  doors = [['titles.alerts', 'more.alerts', '/admin/alerts'], ['nav.swamy', 'more.swamy', '/admin/swamy'], ['titles.day', 'more.day', '/admin/day'], ['nav.videos', 'more.videos', '/admin/videos'], ['nav.documents', 'more.documents', '/admin/documents'], ['titles.people', 'more.people', '/admin/people'], ['titles.admins', 'more.admins', '/admin/admins'], ['titles.usage', 'more.usage', '/admin/usage']];

  signOut() { session.end(); this.router.navigateByUrl('/'); }
}
