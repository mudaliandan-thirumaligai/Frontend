import { Component, ElementRef, OnDestroy, computed, effect, input, signal, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';

/**
 * A verse card that never hides text behind a scroll: when the lines do not fit the card,
 * they are split into parts that do ("part 1 of 3"), and a "Next: part 2 of 3" button sits
 * at the foot of the card. Parents can also page through it (hasNext / next / hasPrev / prev),
 * so their own Next button moves through the parts first.
 * Project the heading (h1 or h2) as content.
 * prose: a story, with space between paragraphs, "## " lines as headings, "!! " lines as pictures, and a button back to the part before.
 */
@Component({
  selector: 'nm-verse',
  imports: [NgTemplateOutlet, TranslocoPipe],
  viewProviders: [provideTranslocoScope('ui')],
  host: { style: 'display:contents' },
  template: `
    <div class="verse vpaged" [class.prose]="prose()" #box tabindex="0" role="region" [attr.aria-label]="label() || ('ui.verse' | transloco)" [style.--vs]="vs()">
      <ng-content />
      @if (meta() || n() > 1) {<div class="m">{{ meta() }}@if (n() > 1) {{{ meta() ? ' · ' : '' }}{{ 'ui.partOf' | transloco: { part: p() + 1, total: n() } }}}</div>}
      <div class="vtext" #shown>@for (l of shownLines(); track $index) {<ng-container [ngTemplateOutlet]="line" [ngTemplateOutletContext]="{ l, show: true }" />}</div>
      @if (prose() && n() > 1) {
        <div class="vfoot">@if (hasPrev()) {<button class="vnext" (click)="prev()">{{ 'ui.prevPart' | transloco: { part: p() } }}</button>}@if (hasNext()) {<button class="vnext" (click)="next()">{{ 'ui.nextPart' | transloco: { part: p() + 2, total: n() } }}</button>}</div>
      } @else if (hasNext()) {<button class="vnext" (click)="next()">{{ 'ui.nextPart' | transloco: { part: p() + 2, total: n() } }}</button>}
      <div class="vmeasure vtext" #meas aria-hidden="true">@for (l of lines(); track $index) {<ng-container [ngTemplateOutlet]="line" [ngTemplateOutletContext]="{ l, show: false }" />}</div>
    </div>
    <dialog class="vbig" #dlg (click)="dlg.close()" (close)="big.set('')">@if (big()) {<button autofocus [attr.aria-label]="'ui.close' | transloco"><img [src]="'images/stories/' + big()" [alt]="label()"></button>}</dialog>
    <ng-template #line let-l="l" let-show="show">
      @if (isHead(l)) {<h3>{{ l.slice(3) }}</h3>}
      @else if (pics(l); as r) {<figure><div class="vpics">@if (show) {@for (f of r.files; track f) {<button [attr.aria-label]="'ui.enlarge' | transloco: { name: r.caption || label() }" (click)="big.set(f); dlg.showModal()"><img [src]="'images/stories/' + f" alt=""></button>}}</div>@if (r.caption) {<figcaption>{{ r.caption }}</figcaption>}</figure>}
      @else {<div>{{ l }}</div>}
    </ng-template>`,
})
export class VerseComponent implements OnDestroy {
  lines = input.required<string[]>();
  meta = input('');
  vs = input('19px');
  label = input('');
  prose = input(false);
  isHead = (l: string) => this.prose() && l.startsWith('## ');
  /** "!! a.webp b.webp | caption": pictures in a row of fixed height, so parts can be measured before they load. */
  pics(l: string) {
    if (!this.prose() || !l.startsWith('!! ')) return null;
    const [files, caption = ''] = l.slice(3).split(' | ');
    return { files: files.split(' '), caption };
  }

  /** The picture opened large. */
  big = signal('');

  private box = viewChild.required<ElementRef<HTMLElement>>('box');
  private shown = viewChild.required<ElementRef<HTMLElement>>('shown');
  private meas = viewChild.required<ElementRef<HTMLElement>>('meas');

  private key = computed(() => this.lines().join('\n'));
  /** First line of each part. */
  private starts = signal<number[]>([0]);
  readonly p = signal(0);
  readonly n = computed(() => this.starts().length);
  shownLines = computed(() => { const s = this.starts(), i = Math.min(this.p(), s.length - 1); return this.lines().slice(s[i], s[i + 1]); });
  hasNext = computed(() => this.p() < this.n() - 1);
  hasPrev = computed(() => this.p() > 0);
  next() { if (this.hasNext()) this.p.update(v => v + 1); }
  prev() { if (this.hasPrev()) this.p.update(v => v - 1); }

  private ro = new ResizeObserver(() => this.measure());
  private frame = 0;

  constructor() {
    // A new verse starts at part 1. (Keyed on the text, as parents pass a new array on every check.)
    effect(() => { this.key(); untracked(() => this.p.set(0)); });
    // Re-split when the verse or the text size changes.
    effect(() => { this.key(); this.vs(); this.box(); untracked(() => this.later()); });
    effect(() => { const b = this.box().nativeElement; untracked(() => { this.ro.disconnect(); this.ro.observe(b); }); });
    document.fonts?.ready.then(() => this.later());
  }

  ngOnDestroy() { this.ro.disconnect(); cancelAnimationFrame(this.frame); }

  private later() { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.measure()); }

  /** Packs whole lines into parts that fit the space under the heading; a line taller than the card gets a part of its own. */
  private measure() {
    const box = this.box().nativeElement, shown = this.shown().nativeElement;
    const rows = [...this.meas().nativeElement.children] as HTMLElement[];
    if (!rows.length || !box.clientHeight) return;
    const pad = parseFloat(getComputedStyle(box).paddingBottom) || 0;
    const top = shown.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    const room = box.clientHeight - top - pad;
    const h = rows.map(r => r.getBoundingClientRect().height);
    const all = h.reduce((a, b) => a + b, 0);
    let starts = [0];
    if (all > room + 1) {
      const avail = room - (this.prose() ? 50 : 52); // the "Next: part" button
      let used = 0;
      h.forEach((x, i) => {
        // A heading goes with the text under it
        const j = i > 0 && this.isHead(this.lines()[i - 1]) ? i - 1 : i;
        if (j > starts[starts.length - 1] && used + x > avail) {
          starts.push(j);
          used = j < i ? h[j] : 0;
        }
        used += x;
      });
    }
    const same = starts.length === this.starts().length && starts.every((v, i) => v === this.starts()[i]);
    if (!same) { this.starts.set(starts); this.p.set(Math.min(this.p(), starts.length - 1)); }
  }
}
