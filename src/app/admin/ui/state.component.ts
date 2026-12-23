import { Component, input } from '@angular/core';
import { Res } from '../data/admin-data';

/** Loading and "couldn't load, try again" for a shared list; shows its content once there is data. */
@Component({
  selector: 'ad-state',
  host: { style: 'display:contents' },
  template: `
    @if (of().value() !== null) { <ng-content /> }
    @else if (of().status() === 'error') { <div class="card col"><b>This couldn't be loaded.</b><p class="sub">{{ of().error() }}</p><div class="row"><button class="btn sec" type="button" (click)="of().load()">Try again</button></div></div> }
    @else { <p class="sub" role="status">Loading… The first time can take a minute.</p> }`,
})
export class StateComponent { of = input.required<Res<any>>(); }
