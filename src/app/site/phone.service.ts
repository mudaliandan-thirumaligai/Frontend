import { Injectable, NgZone, computed, effect, inject, signal, untracked } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Router } from '@angular/router';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications, LocalNotificationSchema } from '@capacitor/local-notifications';
import type { FirebaseMessagingPlugin } from '@capacitor-firebase/messaging';
import { TranslocoService, translateObjectSignal } from '@jsverse/transloco';
import { environment } from '../environment/environment';
import { QUIET } from '../interceptor/network.interceptor';
import { pick } from '../shared/i18n/localized';
import { LanguageService } from '../shared/services/language.service';
import { CONTENT_EN } from './data/content.en';
import { ContentService } from './data/content.service';
import { StoryProgress } from './data/story-progress';
import { THOUGHTS } from './data/thoughts';
import { ComingDay, mainStar } from './data/today.store';
import { SiteService } from './site.service';

/** Registered by name: the package's own import would pull Firebase's web library into the site. */
const Messaging = registerPlugin<FirebaseMessagingPlugin>('FirebaseMessaging');

/** at: 'HH:MM', or '' for no reminder. news: the admin's alerts. asked: the question after a prayer was answered. */
interface Settings { at: string; news: boolean; asked: boolean }
const KEY = 'nms_phone', COMING = 'nms_coming';
const DAYS = 14;
/** The reminders' own ids: FIRST to FIRST + DAYS - 1. */
const FIRST = 1000;

function read<T>(key: string, none: T): T {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? v : none; } catch { return none; }
}
function write(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ }
}
/** A moment on this phone's own clock, as 'YYYY-MM-DD'. */
const localYmd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Days since 1970 of this date on the phone's calendar. */
const dayNo = (d: Date) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const idOf = (d: Date) => FIRST + dayNo(d) % DAYS;

/** What the phone app adds to the site: one reminder a day, which the phone itself keeps for the next 14 days, and the admin's alerts. */
@Injectable({ providedIn: 'root' })
export class PhoneService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private zone = inject(NgZone);
  private site = inject(SiteService);
  private i18n = inject(TranslocoService);
  private words = translateObjectSignal('remind');
  private lang = inject(LanguageService).lang;
  private content = inject(ContentService);
  private story = inject(StoryProgress).latest;

  /** False on the website, where none of this shows. */
  readonly app = Capacitor.isNativePlatform();
  readonly set = signal<Settings>({ at: '', news: true, asked: false, ...read<Partial<Settings>>(KEY, {}) });
  /** Whether the end of a prayer should ask. */
  readonly askNow = computed(() => this.app && !this.set().asked);
  /** Notifications are off for the app in the phone's settings. */
  readonly blocked = signal(false);
  /** Whether the phone lets the app notify; null until it has said. */
  private allowed = signal<boolean | null>(null);
  /** Whether the admin's alerts really come. */
  readonly news = computed(() => this.set().news && !!this.allowed());
  private coming = signal<ComingDay[]>(read<ComingDay[]>(COMING, []));
  private started = false;
  private timer?: ReturnType<typeof setTimeout>;
  private queue: Promise<unknown> = Promise.resolve();

  constructor() {
    if (!this.app) return;
    // Plan again when the time, the language, the star days or the story being read change.
    effect(() => {
      this.set().at; this.allowed(); this.coming(); this.story(); this.content.az(); this.content.ga(); this.lang(); this.words();
      untracked(() => this.later(() => this.plan()));
    });
    effect(() => { const on = this.news(), l = this.lang(); if (this.allowed() !== null) untracked(() => this.join(on, l)); });
  }

  /** Called once by the site's frame. */
  start() {
    if (!this.app || this.started) return;
    this.started = true;
    const open = (url: unknown) => { if (typeof url === 'string' && /^\/(?!\/)/.test(url)) this.zone.run(() => this.router.navigateByUrl(url)); };
    LocalNotifications.addListener('localNotificationActionPerformed', e => open(e.notification.extra?.url));
    // Without Firebase's file in the app (google-services.json) these fail, and there are simply no alerts.
    Promise.resolve(Messaging.addListener('notificationActionPerformed', e => open((e.notification.data as { url?: string } | undefined)?.url))).catch(() => {});
    Promise.resolve(Messaging.addListener('notificationReceived', e => this.zone.run(() => this.site.say(e.notification.body ?? '')))).catch(() => {});
    this.refresh();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.refresh(); });
  }

  /** Whether the phone lets the app notify, and the star days ahead. Also starts a new 14 days. */
  private async refresh() {
    await this.look();
    this.http.get<ComingDay[]>(environment.apiUrl + '/today/coming', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: d => { this.coming.set(d); write(COMING, d); },
      error: () => this.later(() => this.plan()),
    });
  }
  private async look() {
    const ok = (await LocalNotifications.checkPermissions().catch(() => null))?.display === 'granted';
    this.allowed.set(ok);
    // Also when they were switched off later, while a reminder is set
    this.blocked.update(b => !ok && (b || !!this.set().at));
    return ok;
  }

  /** Turns the reminder on for this time, or off with ''. Asks the phone the first time; false when it says no. */
  async remindAt(at: string) {
    if (at && !(await this.allow())) return false;
    this.save({ at, asked: true });
    return true;
  }
  async setNews(news: boolean) {
    if (news && !(await this.allow())) return;
    this.save({ news });
  }
  notNow() { this.save({ asked: true }); }

  private async allow() {
    if (await this.look()) return true;
    const ok = (await LocalNotifications.requestPermissions().catch(() => null))?.display === 'granted';
    this.allowed.set(ok);
    this.blocked.set(!ok);
    return ok;
  }
  private save(s: Partial<Settings>) { this.set.update(v => ({ ...v, ...s })); write(KEY, this.set()); }
  private later(f: () => Promise<unknown>) { clearTimeout(this.timer); this.timer = setTimeout(() => { this.queue = this.queue.then(f).catch(() => {}); }, 800); }

  /** Replaces the reminders the phone holds with those of the next 14 days. A date always has the same id, so the new ones replace the old, and if this fails the old ones still come. */
  private async plan() {
    const on = !!this.set().at;
    // Wait for the phone's answer and the words; both plan again when they arrive
    if (on && (!this.allowed() || !this.i18n.getTranslation(this.lang())['remind.channel'])) return;
    const list = on ? this.messages() : [];
    if (on) {
      await this.channel('daily', this.t('channel'), 3);
      await LocalNotifications.schedule({ notifications: list });
    }
    // Android may bring today's up to an hour late: leave it if its time has only just passed
    const [h, m] = this.set().at.split(':').map(Number), now = new Date(), late = +now - +new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    const keep = on && late >= 0 && late < 2 * 36e5 ? idOf(now) : 0;
    const old = Array.from({ length: DAYS }, (_, i) => ({ id: FIRST + i })).filter(x => x.id !== keep && !list.some(n => n.id === x.id));
    if (old.length) await LocalNotifications.cancel({ notifications: old });
  }
  /** Android before version 8 has no channels, and notifies without them. */
  private channel(id: string, name: string, importance: 3 | 4) { return LocalNotifications.createChannel({ id, name, importance }).catch(() => {}); }

  private t = (key: string, p?: Record<string, unknown>) => this.i18n.translate<string>('remind.' + key, p);

  /** One a day: whose star it is; else, once, the story left half read; else a line from one of the stories, in turn. */
  private messages(): LocalNotificationSchema[] {
    const [h, m] = this.set().at.split(':').map(Number), l = this.lang(), now = new Date();
    const lines = Object.entries(THOUGHTS).map(([key, th]) => {
      const az = key.startsWith('az-'), i = az ? CONTENT_EN.AZ.findIndex(a => 'az-' + a.key === key) : CONTENT_EN.GA.findIndex(a => a.key === key);
      return { name: (az ? this.content.az()[i] : this.content.ga()[i])?.name ?? '', text: pick(th.text, l).text, url: `/${az ? 'azhwars' : 'aacharyas'}/${i}?tab=1` };
    });
    let story = this.story();
    const out: LocalNotificationSchema[] = [];
    for (let i = 0; i < DAYS; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m);
      if (at <= now) continue;
      const star = mainStar(this.coming().find(d => d.date === localYmd(at)));
      let title: string, body: string, url: string;
      if (star) {
        const say = star.thought?.text;
        title = this.t(star.yearly ? 'yearly' : 'monthly', { name: pick(star.name, l).text });
        body = say ? pick(say, l).text : this.t('recite');
        url = this.router.serializeUrl(this.router.createUrlTree([star.thaniyan], { queryParams: star.tq }));
      } else if (story) {
        title = story.name;
        body = this.t('goOn', { part: story.part, n: story.n });
        url = this.router.serializeUrl(this.router.createUrlTree([story.link], { queryParams: story.q }));
        story = undefined!;
      } else {
        const x = lines[dayNo(at) % lines.length];
        ({ name: title, text: body, url } = x);
      }
      // Not to the minute: exact alarms need a permission that Android asks for on a page of its own settings
      out.push({ id: idOf(at), title, body, largeBody: body, channelId: 'daily', isExactNotification: false, schedule: { at, allowWhileIdle: true }, extra: { url } });
    }
    return out;
  }

  /** Follows the admin's alerts in the language of the app only. */
  private async join(on: boolean, l: 'en' | 'ta') {
    if (on) await this.channel('alerts', this.i18n.getTranslation(l)['remind.news'] ?? 'News', 4);
    // Each on its own: offline, Firebase answers only once it is online again. Without Firebase in the app both fail, and there are no alerts.
    for (const x of ['en', 'ta'] as const) (on && x === l ? Messaging.subscribeToTopic({ topic: 'alerts_' + x }) : Messaging.unsubscribeFromTopic({ topic: 'alerts_' + x })).catch(() => {});
  }
}
