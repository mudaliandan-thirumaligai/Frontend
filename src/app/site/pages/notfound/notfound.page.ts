import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';

/** notfound() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-notfound-page',
  imports: [RouterLink, TranslocoPipe],
  providers: [provideTranslocoScope('notfound')],
  host: { style: 'display:contents' },
  template: `
    <div class="card" style="text-align:center;padding:24px 16px"><h1 class="h1" tabindex="-1">{{ 'notfound.title' | transloco }}</h1><p class="sub" style="margin-top:4px">{{ 'notfound.intro' | transloco }}</p></div>
    <div class="doors">
      @for (d of doors; track d[1]) {
        <a class="door" [routerLink]="d[1]"><span class="t">{{ 'notfound.' + d[0] | transloco }}</span></a>
      }
    </div>`,
})
export class NotfoundPage {
  doors: [string, string][] = [['home', '/'], ['utsavams', '/utsavams'], ['prayers', '/prayers/today'], ['swamy', '/swamy']];
}
