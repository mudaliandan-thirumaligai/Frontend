import { Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Res } from '../data/admin-data';

/** Loading and "couldn't load, try again" for a shared list; shows its content once there is data. */
@Component({
  imports: [TranslocoPipe],
  selector: 'ad-state',
  host: { style: 'display:contents' },
  template: `
    @if (of().value() !== null) { <ng-content /> }
    @else if (of().status() === 'error') { <div class="card col"><b>{{ 'admin.common.loadFailed' | transloco }}</b><p class="sub">{{ of().error() }}</p><div class="row"><button class="btn sec" type="button" (click)="of().load()">{{ 'admin.common.tryAgain' | transloco }}</button></div></div> }
    @else { <p class="sub" role="status">{{ 'admin.state.loading' | transloco }}</p> }`,
})
export class StateComponent { of = input.required<Res<any>>(); }
