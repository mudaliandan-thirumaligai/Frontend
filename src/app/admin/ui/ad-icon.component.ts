import { Component, input } from '@angular/core';
import { IconComponent } from '../../site/ui/icon.component';

/** The site's line icons, plus the few only the admin uses. */
@Component({
  selector: 'ad-icon',
  imports: [IconComponent],
  host: { style: 'display:contents' },
  template: `
    @switch (name()) {
      @case ('inbox') { <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l3-8h10l3 8v6H4z"/><path d="M4 13h5l1.5 3h3L15 13h5"/></svg> }
      @case ('photo') { <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M4 18l5.5-5 4 3.5 3-2.5 4 3.5"/></svg> }
      @case ('plus') { <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> }
      @case ('up') { <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg> }
      @case ('ok') { <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg> }
      @case ('chat') { <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-4.5 4V16H4z"/></svg> }
      @default { <nm-icon [name]="name()" /> }
    }`,
})
export class AdIconComponent { name = input.required<string>(); }
