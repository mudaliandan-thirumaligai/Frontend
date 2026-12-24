import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Location, NgTemplateOutlet } from '@angular/common';
import { LanguageService } from '../../shared/services/language.service';
import { AdminText } from '../data/admin-text';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { AdIconComponent } from '../ui/ad-icon.component';
import { IMG } from '../../site/data/site';

/** The admin frame: header and menu on a computer, top bar and five tabs on a phone. shell() in docs/prototypes/admin.html. */
@Component({
  selector: 'ad-layout',
  imports: [NgTemplateOutlet, RouterOutlet, RouterLink, AdIconComponent, TranslocoPipe],
  template: `
    <div class="nms ad" [class.d]="ui.desktop()" [class.m]="!ui.desktop()" [attr.lang]="language.lang()">
      @if (!bare() && ui.desktop()) {
        <header class="dh">
          <a class="brand" routerLink="/admin"><img [src]="IMG + 'logo.png'" alt=""><span><b>{{ 'admin.layout.brand' | transloco }}</b><small>{{ 'admin.layout.brandSub' | transloco }}</small></span></a>
          <nav class="dnav" [attr.aria-label]="('admin.layout.main' | transloco)">
            @for (n of nav; track n[2]) { <a [routerLink]="n[1]" [attr.aria-current]="desk() === n[2] ? 'page' : null">{{ 'admin.' + n[0] | transloco }}@if (n[2] === 'requests' && count()) { <span class="badge">{{ count() }}<span class="vh">{{ 'admin.layout.waiting' | transloco }}</span></span> }</a> }
            <a class="see" href="/" target="_blank" rel="noopener">{{ 'admin.common.seeSite' | transloco }}</a>
          </nav>
          <ng-container [ngTemplateOutlet]="langTpl" />
        </header>
      } @else if (!bare()) {
        <header class="top">
          @if (up()) { <button class="ib" type="button" [attr.aria-label]="('admin.common.back' | transloco)" (click)="back()"><ad-icon name="back" /></button> }
          <span class="ttl">{{ 'admin.layout.brand' | transloco }}</span>
          <a class="ib" href="/" target="_blank" rel="noopener" style="font-size:15px;padding:0 8px">{{ 'admin.common.seeSite' | transloco }}</a>
          <ng-container [ngTemplateOutlet]="langTpl" />
        </header>
      }
      <!-- One outlet for every layout, so turning a tablet keeps a half-filled form -->
      <main [class]="bare() ? 'login' : ui.desktop() ? 'dmain' : 'main'" #main><router-outlet /></main>
      @if (!bare() && !ui.desktop()) {
        <nav class="tabs" [attr.aria-label]="('admin.layout.main' | transloco)">
          @for (t of tabs; track t[2]) { <a [routerLink]="t[1]" [attr.aria-current]="tab() === t[2] ? 'page' : null"><span class="pill"><ad-icon [name]="t[3]" /></span>{{ 'admin.' + t[0] | transloco }}@if (t[2] === 'requests' && count()) { <span class="badge">{{ count() }}<span class="vh">{{ 'admin.layout.waiting' | transloco }}</span></span> }</a> }
        </nav>
      }
      @if (ui.toast(); as t) { <div class="toast"><span>{{ t.text }}</span>@if (t.undo) { <button type="button" (click)="undo(t.undo)">{{ 'admin.layout.undo' | transloco }}</button> }</div> }
      <p class="vh" role="status" aria-live="polite">{{ ui.live() }}</p>
      <dialog class="ask" #ask aria-labelledby="ad-ask" (cancel)="$event.preventDefault(); answer(false)">
        @if (ui.asking(); as a) {
          <div class="col"><h2 id="ad-ask" style="font-size:22px">{{ a.text }}</h2><div class="g2"><button class="btn sec" type="button" (click)="answer(false)">{{ a.no }}</button><button class="btn kum" type="button" (click)="answer(true)">{{ a.yes }}</button></div></div>
        }
      </dialog>
      <ng-template #langTpl>
        <span class="lang" role="group" [attr.aria-label]="('admin.common.language' | transloco)"><button type="button" lang="ta" [attr.aria-pressed]="language.lang() === 'ta'" (click)="language.setLang('ta')">தமிழ்</button><button type="button" lang="en" [attr.aria-pressed]="language.lang() === 'en'" (click)="language.setLang('en')">English</button></span>
      </ng-template>
    </div>`,
})
export class AdminLayoutComponent {
  ui = inject(AdminUi);
  language = inject(LanguageService);
  private t = inject(AdminText).t;
  private data = inject(AdminData);
  private router = inject(Router);
  private location = inject(Location);
  private main = viewChild<ElementRef<HTMLElement>>('main');
  private dialog = viewChild<ElementRef<HTMLDialogElement>>('ask');
  IMG = IMG;
  nav = [['nav.home', '/admin', 'home'], ['nav.requests', '/admin/requests', 'requests'], ['nav.utsavams', '/admin/utsavams', 'utsavams'], ['nav.plan', '/admin/utsavams/plan', 'plan'], ['nav.swamy', '/admin/swamy', 'swamy'], ['nav.photos', '/admin/photos', 'photos'], ['nav.videos', '/admin/videos', 'videos'], ['nav.more', '/admin/more', 'more']];
  tabs = [['nav.home', '/admin', 'home', 'home'], ['nav.requests', '/admin/requests', 'requests', 'inbox'], ['nav.utsavams', '/admin/utsavams', 'utsavams', 'cal'], ['nav.photos', '/admin/photos', 'photos', 'photo'], ['nav.more', '/admin/more', 'more', 'menu']];

  /** Route data: key = the menu word; up = where the phone Back goes; bare = no menu (sign-in). */
  private route = signal<{ key?: string; up?: string; bare?: boolean; title?: string }>({});
  bare = computed(() => !!this.route().bare);
  up = computed(() => this.route().up || '');
  desk = computed(() => (this.nav.some(n => n[2] === this.route().key) ? this.route().key : 'more'));
  tab = computed(() => { const k = this.route().key === 'plan' ? 'utsavams' : this.route().key; return this.tabs.some(n => n[2] === k) ? k : 'more'; });
  count = computed(() => this.data.waiting.value()?.total ?? 0);
  private path = '';
  private cameFrom = '';

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.arrived());
    this.arrived();
    effect(() => document.title = this.t(this.route().title || 'titles.home') + ' · ' + this.t('layout.brand'));
    effect(() => { const a = this.ui.asking(), d = this.dialog()?.nativeElement; if (a && d && !d.open) d.showModal(); });
  }

  private arrived() {
    let s: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (s.firstChild) s = s.firstChild;
    this.route.set(s.data);
    const path = this.router.url.split('?')[0];
    if (path === this.path) return;
    const first = !this.path;
    this.cameFrom = this.path;
    this.path = path;
    if (!s.data['bare']) this.data.waiting.load();
    if (!first) setTimeout(() => { this.main()?.nativeElement.scrollTo(0, 0); (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus({ preventScroll: true }); });
  }

  /** Back to the page above; through the history when we came from it, so its tab and page number stay. */
  back() { if (this.cameFrom === this.up()) this.location.back(); else this.router.navigateByUrl(this.up()); }
  undo(f: () => void) { this.ui.toast.set(null); f(); }
  answer(ok: boolean) { const a = this.ui.asking(); this.dialog()?.nativeElement.close(); this.ui.asking.set(null); a?.done(ok); }
}
