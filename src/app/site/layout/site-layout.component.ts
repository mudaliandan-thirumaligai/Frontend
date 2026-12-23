import { Component, ElementRef, HostListener, effect, inject, viewChild, computed } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { filter } from 'rxjs';
import { SiteService, DayType } from '../site.service';
import { IconComponent } from '../ui/icon.component';
import { MENU, PREVIEW, TITLES, IMG } from '../data/site';

/** Phone tab for each page (the prototype's TABMAP); pages not listed light no tab. */
const TABMAP: Record<string, string> = { home: 'home', whatsnew: 'home',cal: 'cal', past: 'cal', event: 'cal', month: 'cal', year: 'home', swamy: 'swamy', bio: 'swamy', wedding: 'swamy', travels: 'swamy', lineage: 'swamy', hach: 'swamy', pray: 'pray', prayers: 'pray', reader: 'pray' };
/** Desktop menu word for each page (the prototype's cur map). */
const CUR: Record<string, string> = { whatsnew: 'home', past: 'cal',event: 'cal', month: 'cal', home1: 'homes', thirumaligai: 'homes', year: 'home', bio: 'swamy', wedding: 'swamy', travels: 'swamy', lineage: 'swamy', hach: 'swamy', prayers: 'pray', reader: 'pray' };

/** The shell of the public site: shell() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-site-layout',
  imports: [RouterOutlet, RouterLink, IconComponent, NgTemplateOutlet],
  templateUrl: './site-layout.component.html',
})
export class SiteLayoutComponent {
  site = inject(SiteService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);
  main = viewChild<ElementRef<HTMLElement>>('main');

  IMG = IMG;
  PREVIEW = PREVIEW;
  MENU = MENU;
  TITLES = TITLES;
  nav: [string, string, string][] = [['Home', '/', 'home'], ['Swamy', '/swamy', 'swamy'], ['Utsavams', '/utsavams', 'cal'], ['Prayers', '/prayers/today', 'pray'], ['Samashrayanam', '/samashrayanam', 'sam'], ['Our Thirumaligais', '/thirumaligais', 'homes'], ['Stay in touch', '/stay-in-touch', 'touch']];
  tabs: [string, string, string][] = [['Home', '/', 'home'], ['Utsavams', '/utsavams', 'cal'], ['Swamy', '/swamy', 'swamy'], ['Prayers', '/prayers/today', 'pray']];
  days: [DayType, string][] = [['norm', 'A normal day'], ['star', 'A thirunakshatram'], ['big', 'A great day']];

  cur = computed(() => CUR[this.site.page()] || this.site.page());
  tab = computed(() => TABMAP[this.site.page()]);
  title = computed(() => TITLES[this.site.page()] || TITLES['notfound']);

  private lastPath = '';

  constructor() {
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
    effect(() => document.title = this.site.page() === 'home' ? 'Sri Mudaliandan Swami Thirumaligai' : this.title() + ' · Sri Mudaliandan Swami Thirumaligai');
  }

  lang(l: 'ta' | 'en') {
    if (l === 'ta') this.site.say('The Tamil page comes after this design is agreed');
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
