import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { AdIconComponent } from '../ui/ad-icon.component';
import { IMG } from '../../site/data/site';

/** The admin frame: header and menu on a computer, top bar and five tabs on a phone. shell() in docs/prototypes/admin.html. */
@Component({
  selector: 'ad-layout',
  imports: [RouterOutlet, RouterLink, AdIconComponent],
  template: `
    <div class="nms ad" [class.d]="ui.desktop()" [class.m]="!ui.desktop()" lang="en">
      @if (!bare() && ui.desktop()) {
        <header class="dh">
          <a class="brand" routerLink="/admin"><img [src]="IMG + 'logo.png'" alt=""><span><b>Thirumaligai admin</b><small>Sri Mudaliandan Swami</small></span></a>
          <nav class="dnav" aria-label="Main">
            @for (n of nav; track n[2]) { <a [routerLink]="n[1]" [attr.aria-current]="desk() === n[2] ? 'page' : null">{{ n[0] }}@if (n[2] === 'requests' && count()) { <span class="badge">{{ count() }}<span class="vh"> waiting</span></span> }</a> }
            <a class="see" href="/" target="_blank" rel="noopener">See the site</a>
          </nav>
        </header>
      } @else if (!bare()) {
        <header class="top">
          @if (up()) { <button class="ib" type="button" aria-label="Back" (click)="back()"><ad-icon name="back" /></button> }
          <span class="ttl">Thirumaligai admin</span>
          <a class="ib" href="/" target="_blank" rel="noopener" style="font-size:15px;padding:0 8px">See the site</a>
        </header>
      }
      <!-- One outlet for every layout, so turning a tablet keeps a half-filled form -->
      <main [class]="bare() ? 'login' : ui.desktop() ? 'dmain' : 'main'" #main><router-outlet /></main>
      @if (!bare() && !ui.desktop()) {
        <nav class="tabs" aria-label="Main">
          @for (t of tabs; track t[2]) { <a [routerLink]="t[1]" [attr.aria-current]="tab() === t[2] ? 'page' : null"><span class="pill"><ad-icon [name]="t[3]" /></span>{{ t[0] }}@if (t[2] === 'requests' && count()) { <span class="badge">{{ count() }}<span class="vh"> waiting</span></span> }</a> }
        </nav>
      }
      @if (ui.toast(); as t) { <div class="toast"><span>{{ t.text }}</span>@if (t.undo) { <button type="button" (click)="undo(t.undo)">Undo</button> }</div> }
      <p class="vh" role="status" aria-live="polite">{{ ui.live() }}</p>
      <dialog class="ask" #ask aria-labelledby="ad-ask" (cancel)="$event.preventDefault(); answer(false)">
        @if (ui.asking(); as a) {
          <div class="col"><h2 id="ad-ask" style="font-size:22px">{{ a.text }}</h2><div class="g2"><button class="btn sec" type="button" (click)="answer(false)">{{ a.no }}</button><button class="btn kum" type="button" (click)="answer(true)">{{ a.yes }}</button></div></div>
        }
      </dialog>
    </div>`,
})
export class AdminLayoutComponent {
  ui = inject(AdminUi);
  private data = inject(AdminData);
  private router = inject(Router);
  private location = inject(Location);
  private main = viewChild<ElementRef<HTMLElement>>('main');
  private dialog = viewChild<ElementRef<HTMLDialogElement>>('ask');
  IMG = IMG;
  nav = [['Home', '/admin', 'home'], ['Requests', '/admin/requests', 'requests'], ['Utsavams', '/admin/utsavams', 'utsavams'], ['Swamy', '/admin/swamy', 'swamy'], ['Photos', '/admin/photos', 'photos'], ['Documents', '/admin/documents', 'documents'], ['Videos', '/admin/videos', 'videos'], ['More', '/admin/more', 'more']];
  tabs = [['Home', '/admin', 'home', 'home'], ['Requests', '/admin/requests', 'requests', 'inbox'], ['Utsavams', '/admin/utsavams', 'utsavams', 'cal'], ['Photos', '/admin/photos', 'photos', 'photo'], ['More', '/admin/more', 'more', 'menu']];

  /** Route data: key = the menu word; up = where the phone Back goes; bare = no menu (sign-in). */
  private route = signal<{ key?: string; up?: string; bare?: boolean; title?: string }>({});
  bare = computed(() => !!this.route().bare);
  up = computed(() => this.route().up || '');
  desk = computed(() => (this.nav.some(n => n[2] === this.route().key) ? this.route().key : 'more'));
  tab = computed(() => (this.tabs.some(n => n[2] === this.route().key) ? this.route().key : 'more'));
  count = computed(() => this.data.waiting.value()?.total ?? 0);
  private path = '';
  private cameFrom = '';

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.arrived());
    this.arrived();
    effect(() => { const a = this.ui.asking(), d = this.dialog()?.nativeElement; if (a && d && !d.open) d.showModal(); });
  }

  private arrived() {
    let s: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (s.firstChild) s = s.firstChild;
    this.route.set(s.data);
    document.title = (s.data['title'] || 'Home') + ' · Thirumaligai admin';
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
