import { Component, input } from '@angular/core';

/** Line icons from the prototype (svg.i). Decorative unless a label is given. */
@Component({
  selector: 'nm-icon',
  host: { style: 'display:contents' },
  template: `
    <svg class="i" viewBox="0 0 24 24" [attr.role]="label() ? 'img' : null" [attr.aria-label]="label() || null" [attr.aria-hidden]="label() ? null : 'true'">
      @switch (name()) {
        @case ('home') { <path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/> }
        @case ('cal') { <rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/> }
        @case ('swamy') { <circle cx="12" cy="7.5" r="4"/><path d="M4 21c1.2-4.2 4.3-6.5 8-6.5s6.8 2.3 8 6.5"/> }
        @case ('pray') { <path d="M5 4h9a5 5 0 0 1 5 5v11H10a5 5 0 0 1-5-5z"/><path d="M9 9h6M9 13h6"/> }
        @case ('menu') { <path d="M4 7h16M4 12h16M4 17h16"/> }
        @case ('back') { <path d="M15 5l-7 7 7 7"/> }
        @case ('play') { <path d="M8 5v14l11-7z" fill="currentColor"/> }
        @case ('pause') { <path d="M8 5v14M16 5v14"/> }
        @case ('x') { <path d="M6 6l12 12M18 6 6 18"/> }
        @case ('phone') { <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/> }
        @case ('pin') { <path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/> }
        @case ('fwd') { <path d="M9 5l7 7-7 7"/> }
        @case ('down') { <path d="M12 4v11M7 10l5 5 5-5M5 20h14"/> }
      }
    </svg>`,
})
export class IconComponent {
  name = input.required<string>();
  label = input<string>('');
}
