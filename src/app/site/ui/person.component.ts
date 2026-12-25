import { Component, DestroyRef, ElementRef, Injector, afterNextRender, effect, inject, input, untracked, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';
import { SiteService } from '../site.service';
import { StoryProgress, StoryRef } from '../data/story-progress';
import { VerseComponent } from './verse.component';

/** A text under Read more. prose: a story, with headings and pictures; else a prayer. */
export interface PersonText { title: string; lines: string[]; prose: boolean }

/**
 * One page for an Azhwar or an Acharya: his facts and thaniyan fit the screen; Read more (?tab=1) opens
 * everything else below them, and then the page scrolls. The first text is his story: it opens where it was left.
 * Project the facts card with [facts], and what comes at the end of everything with [end].
 */
@Component({
  selector: 'nm-person',
  imports: [NgTemplateOutlet, RouterLink, VerseComponent, TranslocoPipe],
  viewProviders: [provideTranslocoScope('ui')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #facts><ng-content select="[facts]" /></ng-template>
    <ng-template #thaniyan>@if (verse().length) {<nm-verse [lines]="verse()" [meta]="meta()" [vs]="'19px'" [label]="label()" [whole]="more()" [hi]="true" />}</ng-template>
    <ng-template #open>@if (!more() && texts().length) {<a class="btn pri" style="flex:none" routerLink="." [queryParams]="{ tab: 1 }" replaceUrl>{{ 'ui.readMore' | transloco }}</a>}</ng-template>
    @if (site.desktop()) {
      <div class="cols" [style.flex]="more() ? 'none' : null"><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="facts" /><ng-container *ngTemplateOutlet="open" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container *ngTemplateOutlet="thaniyan" /></div></div>
    } @else {
      <ng-container *ngTemplateOutlet="facts" /><ng-container *ngTemplateOutlet="thaniyan" /><ng-container *ngTemplateOutlet="open" />
    }
    <div #all style="display:contents">
      @if (more()) {
        @for (t of texts(); track t.title) {<nm-verse [whole]="true" [prose]="t.prose" [vs]="t.prose ? '17px' : '19px'" [lines]="t.lines" [label]="t.title"><h2>{{ t.title }}</h2></nm-verse>}
        <ng-content select="[end]" />
        <a class="btn sec" style="flex:none" routerLink="." [queryParams]="{ tab: null }" replaceUrl (click)="top()">{{ 'ui.showLess' | transloco }}</a>
      }
    </div>`,
})
export class PersonComponent {
  site = inject(SiteService);
  private progress = inject(StoryProgress);
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  verse = input.required<string[]>();
  meta = input('');
  label = input('');
  texts = input.required<PersonText[]>();
  more = input(false);
  /** How to get back to the story, once the full story has loaded. */
  ref = input<StoryRef | null>(null);
  private all = viewChild.required<ElementRef<HTMLElement>>('all');
  /** The story whose place has been restored, or that was opened from the top; until then nothing is saved over it. */
  private ready = '';
  private frame = 0;

  private scroller = () => this.host.closest<HTMLElement>('.main, .dmain');
  top() { this.scroller()?.scrollTo(0, 0); }

  constructor() {
    const injector = inject(Injector);
    // Closed on this page first: then Read more was tapped, and the story opens from its top.
    let closed = '';
    effect(() => {
      const r = this.ref(), more = this.more();
      untracked(() => {
        if (!r) return;
        if (!more) { closed = r.key; this.ready = ''; return; }
        if (this.ready === r.key) return;
        afterNextRender(() => {
          const m = this.progress.get(r.key);
          // After the layout has scrolled a new page to its top
          setTimeout(() => {
            if (m && !m.done && closed !== r.key) this.rows()[m.line]?.scrollIntoView();
            this.ready = r.key;
          }, 50);
        }, { injector });
      });
    });
    let el: HTMLElement | null = null;
    const onScroll = () => { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.save()); };
    afterNextRender(() => { el = this.scroller(); el?.addEventListener('scroll', onScroll, { passive: true }); });
    inject(DestroyRef).onDestroy(() => { el?.removeEventListener('scroll', onScroll); cancelAnimationFrame(this.frame); });
  }

  /** The story's lines on the page. */
  private rows() { return [...(this.all().nativeElement.querySelector('.vtext')?.children ?? [])] as HTMLElement[]; }

  /** Keeps the place, once someone has read past the first screen of the story. A part is one screen of it. */
  private save() {
    const r = this.ref(), box = this.scroller(), rows = this.rows();
    if (!r || !box || !rows.length || !this.more() || this.ready !== r.key) return;
    const view = box.getBoundingClientRect(), start = rows[0].getBoundingClientRect().top, end = rows[rows.length - 1].getBoundingClientRect().bottom;
    const n = Math.max(1, Math.ceil((end - start) / view.height)), part = Math.min(n, Math.max(1, Math.floor((view.top - start) / view.height) + 1));
    const done = end <= view.bottom, m = this.progress.get(r.key);
    if ((part === 1 && !done && !m) || (m?.done && !done && part === 1)) return;
    const line = Math.max(0, rows.findIndex(x => x.getBoundingClientRect().bottom > view.top + 1));
    this.progress.save({ ...r, line, part, n, at: Date.now(), done });
  }
}
