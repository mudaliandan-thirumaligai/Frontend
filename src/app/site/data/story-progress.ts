import { Injectable, computed, signal } from '@angular/core';

/** Where someone stopped in a story: the first line of the part they were on, which part of how many, and how to get back. */
export interface StoryMark {
  key: string;
  name: string;
  link: string;
  q?: Record<string, number>;
  img?: string;
  line: number;
  part: number;
  n: number;
  at: number;
  done: boolean;
}
/** What a story page tells the story pager so it can remember the place (B33, 6A). */
export type StoryRef = Pick<StoryMark, 'key' | 'name' | 'link' | 'q' | 'img'>;

const KEY = 'nms_story';
function read(): Record<string, StoryMark> {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}

/** Remembers, on this device, where each story was left, so it opens there again and Home can offer to continue. */
@Injectable({ providedIn: 'root' })
export class StoryProgress {
  private marks = signal(read());
  /** The story read most recently and not finished. */
  readonly latest = computed(() => Object.values(this.marks()).filter(m => !m.done).sort((a, b) => b.at - a.at)[0]);
  get(key: string): StoryMark | undefined { return this.marks()[key]; }
  save(m: StoryMark) {
    this.marks.update(all => ({ ...all, [m.key]: m }));
    try { localStorage.setItem(KEY, JSON.stringify(this.marks())); } catch { /* storage full or blocked */ }
  }
}
