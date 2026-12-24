import { Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PhoneService } from '../../phone.service';
import { RemindComponent } from '../../ui/remind.component';

/** The daily reminder and the admin's alerts, from the app's menu. */
@Component({
  selector: 'nm-reminder-page',
  imports: [RemindComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `<h1 class="h1" tabindex="-1">{{ 'titles.reminder' | transloco }}</h1>@if (phone.app) {<nm-remind />} @else {<p class="sub">{{ 'remind.appOnly' | transloco }}</p>}`,
})
export class ReminderPage { phone = inject(PhoneService); }
