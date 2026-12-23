import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { session } from '../data/session';

/** The pages that are not in the phone's tabs, the password, and signing out. */
@Component({
  selector: 'ad-more',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">More</h1>
    <div class="doors">
      @for (d of doors; track d[2]) { <a class="door" [routerLink]="d[2]"><span class="t">{{ d[0] }}</span><span class="x">{{ d[1] }}</span></a> }
    </div>
    <div class="row">
      <a class="btn sec" routerLink="/admin/password">Change my password</a>
      <button class="btn sec" type="button" (click)="signOut()">Sign out</button>
      @if (ui.desktop()) { <a class="btn sec" href="/" target="_blank" rel="noopener">See the site</a> }
    </div>`,
})
export class MorePage {
  ui = inject(AdminUi);
  private router = inject(Router);
  doors = [['Swamy', 'Where he is and goes next', '/admin/swamy'], ['Kind of day', 'Normal, thirunakshatram, great day', '/admin/day'], ['Videos', 'YouTube links', '/admin/videos'], ['Documents', 'Invitations, books, papers', '/admin/documents'], ['People', 'Shishyas and abhimanis', '/admin/people'], ['Admins', 'Who can sign in', '/admin/admins']];

  signOut() { session.end(); this.router.navigateByUrl('/admin/sign-in'); }
}
