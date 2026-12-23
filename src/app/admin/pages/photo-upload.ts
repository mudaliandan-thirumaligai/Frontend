import { Injectable, computed, inject, signal } from '@angular/core';
import { AdminUi } from '../admin-ui.service';
import { AdminApi, ApiError } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { Photo } from '../data/types';
import { CloudinaryResult, GalleryAdminService, SignatureResponse } from '../../service/gallery-admin.service';
import { nPhotos } from './photos.page';
import { LocalizedText } from '../../shared/i18n/localized';
import { text } from '../data/lang';

const AT_ONCE = 3;
const RETRIES = 2; // so up to 3 tries for each photo

export interface Pick { id: number; file: File; url: string }
export interface Job extends Pick { stage: 'waiting' | 'shrinking' | 'sending' | 'sent' | 'done' | 'failed'; pct: number; why: string }
export interface UploadMeta { utsavamName: LocalizedText; year: number; location: LocalizedText; takenOn?: string; about?: LocalizedText; eventId?: string }

/**
 * Puts photos in the gallery: make smaller, send to Cloudinary (3 at a time), save them all in one call,
 * then link them to their utsavam. Lives outside the page, so it goes on while the admin looks at other pages.
 */
@Injectable({ providedIn: 'root' })
export class PhotoUpload {
  private api = inject(AdminApi);
  private images = inject(GalleryAdminService); // only its image functions
  private data = inject(AdminData);
  private ui = inject(AdminUi);
  private t = inject(AdminText).t;

  readonly jobs = signal<Job[]>([]);
  readonly busy = signal<'' | 'send' | 'save' | 'link'>('');
  readonly linkError = signal('');
  readonly failed = computed(() => this.jobs().filter(j => j.stage === 'failed'));
  readonly added = computed(() => this.jobs().filter(j => j.stage === 'done').length);
  readonly complete = computed(() => !this.busy() && this.jobs().length > 0 && !this.failed().length && !this.linkError());
  meta!: UploadMeta;

  private small = new Map<number, File>();
  private sent = new Map<number, CloudinaryResult>();
  private sig: Promise<SignatureResponse> | null = null;
  /** Saved but not linked yet: address of the image, and its id when the server gave it. */
  private toLink = new Map<string, string | undefined>();

  start(picks: Pick[], meta: UploadMeta) {
    this.reset(false);
    this.meta = meta;
    this.jobs.set(picks.map(p => ({ ...p, stage: 'waiting', pct: 0, why: '' })));
    return this.run(this.jobs());
  }
  /** Try the failed ones again; what is already saved stays as it is. */
  retry() { return this.run(this.failed()); }
  async linkAgain() {
    if (this.busy()) return;
    this.guard(true);
    await this.link();
    this.finish();
  }
  reset(free = true) {
    if (free) this.jobs().forEach(j => URL.revokeObjectURL(j.url));
    this.jobs.set([]);
    this.linkError.set('');
    this.small.clear();
    this.sent.clear();
    this.toLink.clear();
  }

  private async run(jobs: Job[]) {
    if (this.busy() || !jobs.length) return;
    this.busy.set('send');
    this.guard(true);
    this.sig = null; // a fresh signature for each run
    const queue = jobs.map(j => j.id);
    queue.forEach(id => this.patch(id, { stage: 'waiting', pct: 0, why: '' }));
    const ids = [...queue];
    await Promise.all(Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => { while (queue.length) await this.sendWithRetry(queue.shift()!); }));
    const sent = this.jobs().filter(j => ids.includes(j.id) && j.stage === 'sent');
    if (sent.length) await this.save(sent);
    if (this.toLink.size) await this.link();
    this.finish();
  }

  private finish() {
    this.busy.set('');
    this.guard(false);
    const bad = this.failed().length;
    this.ui.say(bad ? this.t('upload.couldNot', { photos: nPhotos(this.t, bad) }) : this.linkError() ? this.t('upload.notLinked') : this.t('upload.added', { photos: nPhotos(this.t, this.added()) }));
    this.data.photos.load();
  }

  private async sendWithRetry(id: number) {
    for (let n = 0; ; n++) {
      try { return await this.send(id); }
      catch (e) {
        this.sig = null; // it may have gone stale
        const status = (e as { status?: number }).status;
        const hopeless = status === 401 || status === 403 || (e instanceof ApiError && status === 400);
        if (n >= RETRIES || hopeless) return this.patch(id, { stage: 'failed', pct: 0, why: (e as Error).message || this.t('upload.notSent') });
        this.patch(id, { stage: 'waiting', pct: 0 });
        await new Promise(r => setTimeout(r, 1000 * (n + 1)));
      }
    }
  }

  private async send(id: number) {
    const original = this.jobs().find(j => j.id === id)!.file;
    if (!this.small.has(id)) {
      this.patch(id, { stage: 'shrinking' });
      this.small.set(id, this.images.shouldCompress(original) ? await this.images.compress(original, p => this.patch(id, { pct: Math.round(p * 0.3) })) : original);
    }
    if (!this.sent.has(id)) {
      this.patch(id, { stage: 'sending', pct: 30 });
      this.sig ??= this.api.post<SignatureResponse>('/gallery/admin/upload-signature', { utsavamName: text(this.meta.utsavamName), year: this.meta.year });
      this.sent.set(id, await this.images.uploadToCloudinary(this.small.get(id)!, await this.sig, p => this.patch(id, { pct: 30 + Math.round(p * 0.7) })));
    }
    this.patch(id, { stage: 'sent', pct: 100 });
  }

  private async save(jobs: Job[]) {
    this.busy.set('save');
    const { eventId, ...meta } = this.meta;
    const photos = jobs.map(j => { const c = this.sent.get(j.id)!; return { name: { en: j.file.name.replace(/\.[^.]+$/, '') }, url: c.secure_url, publicId: c.public_id }; });
    try {
      const res = await this.api.post<{ photos?: Photo[] }>('/gallery/admin/bulk', { ...meta, photos });
      jobs.forEach(j => this.patch(j.id, { stage: 'done' }));
      if (eventId) photos.forEach(p => this.toLink.set(p.url, res.photos?.find(x => x.url === p.url)?._id));
    } catch (e) {
      // The server removes the images when a save fails, so trying again must send them again
      jobs.forEach(j => { this.sent.delete(j.id); this.patch(j.id, { stage: 'failed', pct: 0, why: (e as Error).message }); });
    }
  }

  private async link() {
    this.busy.set('link');
    this.linkError.set('');
    try {
      let ids = [...this.toLink.values()];
      if (ids.includes(undefined)) {
        // The answer to the save had no ids: find the photos in the gallery by their address
        const all = await this.api.get<Photo[]>('/gallery');
        ids = [...this.toLink.keys()].map(url => all.find(p => p.url === url)?._id);
        if (ids.includes(undefined)) throw new Error(this.t('upload.notInList'));
      }
      await this.api.post('/gallery/admin/link', { photoIds: ids, eventId: this.meta.eventId });
      this.toLink.clear();
    } catch (e) { this.linkError.set((e as Error).message); }
  }

  private patch(id: number, change: Partial<Job>) { this.jobs.update(l => l.map(j => (j.id === id ? { ...j, ...change } : j))); }

  /** The browser asks before the window is closed in the middle of it. */
  private guard(on: boolean) { on ? addEventListener('beforeunload', this.ask) : removeEventListener('beforeunload', this.ask); }
  private ask = (e: Event) => e.preventDefault();
}
