import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { IconComponent } from './icon.component';

/** One photo on the ring. */
export interface RingItem { img: string; name: string; link: string }

/**
 * The 3D ring of Acharyas (round 3, design 2, docs/prototypes/lively/round-3.html).
 * The front one turns every few seconds; swipe, the arrows or a side photo turn it by hand.
 * Tapping the front photo opens his page. It stays still for reduced motion, while hovered or focused, and when paused.
 */
@Component({
  selector: 'nm-ring',
  imports: [IconComponent, TranslocoPipe],
  host: { class: 'ring', '(mouseenter)': 'hover.set(true)', '(mouseleave)': 'hover.set(false)', '(focusin)': 'hover.set(true)', '(focusout)': 'hover.set(false)' },
  template: `
    <div class="bg" aria-hidden="true">@for (it of items(); track it.img; let i = $index) {<img [src]="it.img" alt="" [class.on]="i === cur()">}</div>
    <div class="cf" (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up($event)" (pointercancel)="x0 = null">
      @for (it of items(); track it.img; let i = $index) {
        @let p = pos(i);
        <a class="face" [attr.href]="it.link" [attr.aria-label]="it.name" [style.transform]="p.t" [style.opacity]="p.o" [style.z-index]="p.z"
           [style.--k]="p.a" [style.pointer-events]="p.show ? null : 'none'" [attr.tabindex]="p.show ? null : -1" [attr.aria-hidden]="p.show ? null : 'true'"
           (click)="face($event, i)"><img [src]="it.img" alt="" draggable="false"></a>
      }
    </div>
    <!-- The name of the one in front, as a title over the ring; it changes with him, so people know whom they are looking at. -->
    @for (it of [items()[cur()]]; track it.img) {
      <a class="rname" [attr.href]="it.link" (click)="face($event, cur())">{{ it.name }}</a>
    }
    <button class="arrow l" (click)="turn(-1)" [attr.aria-label]="'home.ringPrev' | transloco"><nm-icon name="back" /></button>
    <button class="arrow r" (click)="turn(1)" [attr.aria-label]="'home.ringNext' | transloco"><nm-icon name="fwd" /></button>
    <button class="rp" (click)="paused.set(!paused())" [attr.aria-label]="(paused() ? 'home.ringPlay' : 'home.ringPause') | transloco"><nm-icon [name]="paused() ? 'play' : 'pause'" /></button>`,
})
export class RingComponent {
  items = input.required<RingItem[]>();
  /** Show two photos on each side (desktop) instead of one. */
  wide = input(false);
  cur = signal(0);
  paused = signal(false);
  hover = signal(false);
  x0: number | null = null;
  private dragged = false;
  private still = matchMedia('(prefers-reduced-motion: reduce)');
  private router = inject(Router);

  constructor() {
    const t = setInterval(() => {
      if (!this.paused() && !this.hover() && !this.still.matches && !document.hidden) this.turn(1);
    }, 5000);
    inject(DestroyRef).onDestroy(() => clearInterval(t));
  }

  turn(by: number) {
    const n = this.items().length;
    this.cur.set((this.cur() + by + n) % n);
  }

  /** Where photo i stands: in front, beside it, or hidden behind. */
  pos(i: number) {
    const n = this.items().length;
    let k = i - this.cur();
    if (k > n / 2) k -= n;
    if (k < -n / 2) k += n;
    const a = Math.abs(k), s = Math.sign(k), show = a <= (this.wide() ? 2 : 1);
    const t = a === 0 ? 'none' : `translateX(${s * (a === 1 ? 80 : 138)}%) translateZ(${a === 1 ? -170 : -340}px) rotateY(${-s * (a === 1 ? 42 : 58)}deg)`;
    return { t, a, show, o: show ? (a === 2 ? 0.6 : 1) : 0, z: 5 - a };
  }

  /** A side photo turns the ring; only the front one opens his page. */
  face(e: MouseEvent, i: number) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (this.dragged) return;
    if (i === this.cur()) this.router.navigateByUrl(this.items()[i].link);
    else this.cur.set(i);
  }

  down(e: PointerEvent) { this.x0 = e.clientX; this.dragged = false; }
  move(e: PointerEvent) { if (this.x0 !== null && Math.abs(e.clientX - this.x0) > 12) this.dragged = true; }
  up(e: PointerEvent) {
    if (this.dragged && this.x0 !== null) this.turn(e.clientX < this.x0 ? 1 : -1);
    this.x0 = null;
    setTimeout(() => (this.dragged = false));
  }
}
