import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** notfound() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-notfound-page',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <div class="card" style="text-align:center;padding:24px 16px"><h1 class="h1" tabindex="-1">This page is not here</h1><p class="sub" style="margin-top:4px">The link may be old. Try one of these.</p></div>
    <div class="doors">
      @for (d of doors; track d[1]) {
        <a class="door" [routerLink]="d[1]"><span class="t">{{ d[0] }}</span></a>
      }
    </div>`,
})
export class NotfoundPage {
  doors: [string, string][] = [['Home', '/'], ['Utsavams', '/utsavams'], ["Today's prayers", '/prayers/today'], ['Swamy', '/swamy']];
}
