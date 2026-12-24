import { Component, ElementRef, HostListener, Injector, effect, inject, viewChild, computed, afterNextRender } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { filter } from 'rxjs';
import { SiteService, DayType } from '../site.service';
import { IconComponent } from '../ui/icon.component';
import { MENU, PREVIEW, TITLES, IMG } from '../data/site';
import { CARD_ATTR } from '../motion';
import { TranslocoPipe, translateObjectSignal } from '@jsverse/transloco';
import { LanguageService } from '../../shared/services/language.service';
import { Capacitor } from '@capacitor/core';

/** Set once the first-visit language question is answered (D4, mock-up 1B). */
const ASKED = 'langAsked';

/** Phone tab for each page (the prototype's TABMAP); pages not listed light no tab. */
const TABMAP: Record<string, string> = { home: 'home', whatsnew: 'home',cal: 'cal', past: 'cal', event: 'cal', month: 'cal', year: 'home', swamy: 'swamy', bio: 'swamy', wedding: 'swamy', travels: 'swamy', lineage: 'swamy', hach: 'swamy', hachlife: 'swamy', swamylife: 'swamy', pray: 'pray', prayers: 'pray', reader: 'pray' };
/** Desktop menu word for each page (the prototype's cur map). */
const CUR: Record<string, string> = { whatsnew: 'home', past: 'cal',event: 'cal', month: 'cal', home1: 'homes', thirumaligai: 'homes', year: 'home', bio: 'swamy', wedding: 'swamy', travels: 'swamy', lineage: 'swamy', hach: 'swamy', hachlife: 'swamy', swamylife: 'swamy', samfull: 'sam', prayers: 'pray', reader: 'pray' };

/** The shell of the public site: shell() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-site-layout',
  imports: [RouterOutlet, RouterLink, IconComponent, NgTemplateOutlet, TranslocoPipe],
  templateUrl: './site-layout.component.html',
})
export class SiteLayoutComponent {
  site = inject(SiteService);
  language = inject(LanguageService);
  /** In the phone app; its reminder and alerts are not loaded on the website. */
  app = Capacitor.isNativePlatform();
  private injector = inject(Injector);
  private titles = translateObjectSignal('titles');
  notice = viewChild<ElementRef<HTMLDialogElement>>('notice');
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);
  main = viewChild<ElementRef<HTMLElement>>('main');

  IMG = IMG;
  PREVIEW = PREVIEW;
  MENU = MENU;
  TITLES = TITLES;
  /** [path, key]: the label is nav.<key> in i18n. */
  nav: [string, string][] = [['/', 'home'], ['/swamy', 'swamy'], ['/utsavams', 'cal'], ['/prayers/today', 'pray'], ['/samashrayanam', 'sam'], ['/thirumaligais', 'homes'], ['/stay-in-touch', 'touch']];
  tabs: [string, string][] = [['/', 'home'], ['/utsavams', 'cal'], ['/swamy', 'swamy'], ['/prayers/today', 'pray']];
  days: [DayType, string][] = [['norm', 'A normal day'], ['star', 'A thirunakshatram'], ['big', 'A great day']];

  cur = computed(() => CUR[this.site.page()] || this.site.page());
  tab = computed(() => TABMAP[this.site.page()]);
  title = computed(() => {
    const t = this.titles() as Record<string, string>, k = this.site.page();
    return t?.[k] || TITLES[k] || t?.['notfound'] || TITLES['notfound'];
  });
  brand = computed(() => (this.titles() as Record<string, string>)?.['brand'] || 'Sri Mudaliandan Swami Thirumaligai');

  private lastPath = '';

  constructor() {
    if (this.app) import('../phone.service').then(m => this.injector.get(m.PhoneService).start());
    // Preview: ?day=star or ?day=big shows Home on that kind of day.
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      const d = this.router.routerState.snapshot.root.queryParamMap.get('day');
      if (d === 'norm' || d === 'star' || d === 'big') this.site.day.set(d);
      // A new page or a new item: focus its heading and scroll to the top, as go() did.
      const path = this.router.url.split('?')[0];
      if (path !== this.lastPath) {
        const first = !this.lastPath;
        this.lastPath = path;
        if (first) return;
        setTimeout(() => {
          const m = this.main()?.nativeElement;
          m?.scrollTo(0, 0);
          (m?.querySelector('h1') as HTMLElement | null)?.focus({ preventScroll: true });
        });
      }
    });
    effect(() => document.title = this.site.page() === 'home' ? this.brand() : this.title() + ' · ' + this.brand());
    // First visit: offer Tamil once (D4). The site stays English until the visitor chooses.
    // A tapped card (a door, an event, a card link, the ring's photo) grows into the next page (B27, motion.ts).
    // Capture: links handle their own clicks before they would bubble here.
    this.host.nativeElement.addEventListener('click', (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.door, a.ev, a.card, a.today, a.face, a.bigc');
      if (!a || a.target === '_blank' || !a.getAttribute('href')?.startsWith('/') || (a.matches('.face') && a.style.transform !== 'none')) return;
      document.querySelectorAll<HTMLElement>(`[${CARD_ATTR}]`).forEach(x => { x.removeAttribute(CARD_ATTR); x.style.viewTransitionName = ''; });
      a.setAttribute(CARD_ATTR, String(Date.now()));
      a.style.viewTransitionName = 'nm-card';
    }, true);
    afterNextRender(() => {
      if (!localStorage.getItem(ASKED) && this.language.lang() === 'en') this.notice()?.nativeElement.showModal();
    });
  }

  lang(l: 'ta' | 'en') {
    this.language.setLang(l);
    localStorage.setItem(ASKED, '1');
  }
  /** The first-visit sheet's answer; closing it any other way (Esc) counts as Keep English. */
  answer(l: 'ta' | 'en') {
    this.lang(l);
    this.notice()?.nativeElement.close();
  }

  toggleMenu() {
    this.site.menu.update(v => !v);
    setTimeout(() => (this.host.nativeElement.querySelector(this.site.menu() ? '.sheet button, .sheet a' : '[data-menu]') as HTMLElement | null)?.focus());
  }
  closeMenu() {
    this.site.menu.set(false);
    setTimeout(() => (this.host.nativeElement.querySelector('[data-menu]') as HTMLElement | null)?.focus());
  }
  /** Click on the dimmed area outside the sheet closes it. */
  wrapClick(e: MouseEvent) {
    if (e.target === e.currentTarget) this.closeMenu();
  }
  setDay(d: DayType, label: string) {
    this.site.day.set(d);
    this.site.menu.set(false);
    this.router.navigate(['/'], { queryParams: { day: d === 'norm' ? null : d }, replaceUrl: this.site.page() === 'home' });
    this.site.say('Home now shows ' + label.toLowerCase(), false);
  }

  @HostListener('document:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if (!this.site.menu()) return;
    if (e.key === 'Escape') { this.closeMenu(); return; }
    const sh = this.host.nativeElement.querySelector('.sheet');
    if (e.key === 'Tab' && sh) {
      const f = [...sh.querySelectorAll('button, a')] as HTMLElement[];
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  }
}
