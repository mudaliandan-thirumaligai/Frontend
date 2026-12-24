import { Injectable, computed, inject, signal } from '@angular/core';
import { LocalizedText } from '../../shared/i18n/localized';
import { AdminApi, ApiError } from '../data/admin-api';
import { AdminText } from '../data/admin-text';
import { Video } from '../data/types';

/** What is saved on our site once YouTube has the video. */
export interface VideoEntry { eventName: LocalizedText; description: LocalizedText; youtubeLink: string; eventId?: string | null }
export type Visibility = 'public' | 'unlisted';

const MB = 1024 * 1024;
/** Google takes pieces of a multiple of 256 KB. */
const PIECE = 8 * MB;
const TRIES = 6;
/** A video that is on YouTube but not on our site yet: kept here, so it is never uploaded twice. */
const PENDING = 'nms_ad_video';

function readPending(): VideoEntry | null {
  try { const v = JSON.parse(localStorage.getItem(PENDING) || 'null'); return v?.youtubeLink ? v : null; } catch { return null; }
}

/**
 * Sends one video from this browser straight to YouTube, in pieces, then saves it on our site.
 * Lives outside the page, so it goes on while the admin looks at other pages.
 */
@Injectable({ providedIn: 'root' })
export class VideoUpload {
  private api = inject(AdminApi);
  private t = inject(AdminText).t;

  /** paused: the internet is gone. unsaved: on YouTube, but not on our site yet. */
  readonly stage = signal<'' | 'opening' | 'sending' | 'paused' | 'saving' | 'unsaved' | 'done' | 'failed'>('');
  readonly sent = signal(0);
  readonly size = signal(0);
  readonly why = signal('');
  readonly entry = signal<VideoEntry | null>(null);
  readonly pct = computed(() => (this.size() ? Math.floor((this.sent() / this.size()) * 100) : 0));

  private file: File | null = null;
  private url = '';
  private offset = 0;
  private xhr: XMLHttpRequest | null = null;
  /** Goes up when an upload is stopped, so what still runs for it ends. */
  private turn = 0;

  constructor() {
    const left = readPending();
    if (left) { this.entry.set(left); this.stage.set('unsaved'); }
  }

  /** Throws an ApiError when YouTube can't be asked; the form then stays as it is. */
  async start(file: File, entry: Omit<VideoEntry, 'youtubeLink'>, visibility: Visibility) {
    const turn = ++this.turn;
    this.stage.set('opening');
    try {
      const type = /^video\/[\w.+-]+$/.test(file.type) ? file.type : 'application/octet-stream';
      const { uploadUrl } = await this.api.post<{ uploadUrl: string }>('/youtube/uploads', { name: entry.eventName, about: entry.description, visibility, size: file.size, type });
      if (turn !== this.turn) return;
      this.url = uploadUrl;
    } catch (e) { if (turn === this.turn) this.stage.set(''); throw e; }
    this.file = file;
    this.offset = 0;
    this.size.set(file.size);
    this.sent.set(0);
    this.entry.set({ ...entry, youtubeLink: '' });
    this.send(false);
  }
  /** Carry on after the internet came back. */
  resume() { if (this.stage() === 'paused') this.send(true); }
  stop() { this.reset(); }
  reset() {
    this.turn++;
    this.xhr?.abort();
    this.guard(false);
    localStorage.removeItem(PENDING);
    this.file = null;
    this.entry.set(null);
    this.why.set('');
    this.stage.set('');
  }

  private async send(ask: boolean) {
    const turn = this.turn, file = this.file!;
    this.stage.set('sending');
    this.guard(true);
    for (let tries = 0; ;) {
      const end = Math.min(this.offset + PIECE, file.size);
      // After a break YouTube is asked first how much it has
      const r = ask ? await this.put(null, `bytes */${file.size}`) : await this.put(file.slice(this.offset, end), `bytes ${this.offset}-${end - 1}/${file.size}`);
      if (turn !== this.turn) return;
      if (r.status === 200 || r.status === 201) {
        this.guard(false);
        const id = this.idOf(r.body);
        if (!id) return this.fail();
        this.sent.set(file.size);
        this.entry.update(e => ({ ...e!, youtubeLink: 'https://www.youtube.com/watch?v=' + id }));
        try { localStorage.setItem(PENDING, JSON.stringify(this.entry())); } catch { /* storage full or blocked */ }
        return this.save();
      }
      if (r.status === 308) {
        // Without a Range YouTube has nothing new after a question, and the whole piece after a piece
        const now = r.range ? +r.range.split('-')[1] + 1 : ask ? this.offset : end;
        if (now > this.offset) tries = 0;
        this.offset = now;
        this.sent.set(now);
        ask = false;
        continue;
      }
      // A refused piece may be one YouTube has a part of already (the browser sends again by itself after a break): ask once
      if (r.status && r.status < 500 && r.status !== 429 && (ask || tries)) return this.fail();
      if (++tries >= TRIES) { this.guard(false); this.stage.set('paused'); return; }
      await new Promise(ok => setTimeout(ok, 1000 * 2 ** (tries - 1)));
      if (turn !== this.turn) return;
      ask = true;
    }
  }

  private fail() { this.guard(false); this.why.set(this.t('videoUpload.refused')); this.stage.set('failed'); }
  private idOf(body: string) { try { const id = JSON.parse(body)?.id; return typeof id === 'string' ? id : ''; } catch { return ''; } }

  /** One request to YouTube; status 0 when it did not get through. */
  private put(piece: Blob | null, range: string) {
    return new Promise<{ status: number; range: string | null; body: string }>(done => {
      const x = (this.xhr = new XMLHttpRequest()), from = this.offset;
      x.open('PUT', this.url);
      x.setRequestHeader('Content-Range', range);
      x.upload.onprogress = e => { if (piece) this.sent.set(from + Math.min(e.loaded, piece.size)); };
      x.onloadend = () => done({ status: x.status, range: x.status === 308 && x.getAllResponseHeaders().toLowerCase().includes('range:') ? x.getResponseHeader('Range') : null, body: x.responseText });
      x.send(piece);
    });
  }

  /** Put it on our site. After a failure, first look whether it got there after all. */
  async save(again = false): Promise<void> {
    const entry = this.entry()!;
    this.stage.set('saving');
    try {
      const there = again && (await this.api.get<Video[]>('/media/videos')).some(v => v.youtubeLink === entry.youtubeLink);
      if (!there) await this.api.post('/media/videos', entry);
      localStorage.removeItem(PENDING);
      this.stage.set('done');
    } catch (e) {
      // Its utsavam was deleted in the meantime: keep the video without it
      if ((e as ApiError).status === 400 && entry.eventId) { this.entry.set({ ...entry, eventId: null }); return this.save(again); }
      this.why.set((e as Error).message);
      this.stage.set('unsaved');
    }
  }

  /** The browser asks before the window is closed in the middle of it. */
  private guard(on: boolean) { on ? addEventListener('beforeunload', this.ask) : removeEventListener('beforeunload', this.ask); }
  private ask = (e: Event) => e.preventDefault();
}
