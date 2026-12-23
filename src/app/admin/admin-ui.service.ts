import { Injectable, inject, signal } from '@angular/core';
import { SiteService } from '../site/site.service';

interface Ask { text: string; yes: string; no: string; done: (ok: boolean) => void }

/** What every admin page shares: the layout size, messages with Undo, and "are you sure". */
@Injectable({ providedIn: 'root' })
export class AdminUi {
  /** Computer layout from 1000px wide, as on the site. */
  readonly desktop = inject(SiteService).desktop;
  readonly toast = signal<{ text: string; undo?: () => void } | null>(null);
  readonly live = signal('');
  readonly asking = signal<Ask | null>(null);
  private t?: ReturnType<typeof setTimeout>;

  /** Show a short message and tell screen readers. It stays longer when it is long, or has an Undo button. */
  say(text: string, undo?: () => void) {
    this.toast.set({ text, undo });
    this.live.set(text);
    clearTimeout(this.t);
    this.t = setTimeout(() => this.toast.set(null), undo ? 8000 : Math.max(4000, text.length * 80));
  }
  /** Ask before something that can't be undone: if (await ui.ask('Delete this video?', 'Delete')) … */
  ask(text: string, yes: string, no = 'Keep it') { return new Promise<boolean>(done => this.asking.set({ text, yes, no, done })); }
}
