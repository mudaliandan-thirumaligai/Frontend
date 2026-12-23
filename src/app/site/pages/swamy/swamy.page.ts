import { Component, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY, HA, TH } from '../../data/content';
import { StaysStore, dayNo, monOf, range, short } from '../../data/stays.store';
import { IMG, num } from '../../data/site';
import { IconComponent } from '../../ui/icon.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';

/** swamy() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-swamy-page',
  imports: [NgTemplateOutlet, RouterLink, IconComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #where>
      @if (stays.now(); as s) {
        <div class="dark"><div class="eyebrow"><span>Now</span><span>till {{ short(s.b) }}</span></div><h2>{{ s.place }}</h2>@if (s.address && s.address !== s.place) {<p>{{ s.address }}</p>}@if (s.info) {<p>{{ s.info }}</p>}@if (s.contact) {<p>To meet him: {{ s.contact }}</p>}</div>
      } @else {
        <div class="dark"><div class="eyebrow"><span>Now</span></div><h2>{{ stays.status() === 'loading' ? 'Loading…' : 'Please call and ask' }}</h2>@if (stays.status() !== 'loading') {<p>{{ stays.status() === 'error' ? 'His travels could not be loaded.' : 'His place for today is not listed yet.' }}</p>}</div>
      }
      <div class="card"><h2 style="font-size:19px">Planning to see Swamy?</h2><p class="sub">Call first to check his plans, then come.</p><div class="row" style="margin-top:8px"><a class="btn kum" href="#" (click)="$event.preventDefault(); site.say('This would call the visit contact')"><nm-icon name="phone" />Call <span class="ph">‹visit contact›</span></a></div></div>
      <div class="eyebrow"><span>Next</span></div>
      @for (s of stays.next().slice(0, 2); track s.id) {
        @if (s.home >= 0) {
          <a class="ev" [routerLink]="'/thirumaligais/' + s.home"><span class="date"><b>{{ dayNo(s.a) }}</b><small>{{ monOf(s.a) }}</small></span><span><span class="t">{{ s.place }}</span><span class="x">{{ range(s) }} · about this home</span></span></a>
        } @else {
          <div class="ev"><span class="date"><b>{{ dayNo(s.a) }}</b><small>{{ monOf(s.a) }}</small></span><span><span class="t">{{ s.place }}</span><span class="x">{{ range(s) }}</span></span></div>
        }
      } @empty { <p class="sub">No travels are listed yet.</p> }
      <a class="link" style="font-size:15px;align-self:flex-start" routerLink="/swamy/travels">Earlier travels</a>
    </ng-template>
    <ng-template #about>
      <div class="card" style="display:flex;gap:14px;align-items:flex-start"><img [src]="IMG + 'aachariyan.jpg'" alt="Swamy" [style]="'width:' + (d() ? 160 : 96) + 'px;height:' + (d() ? 200 : 120) + 'px;object-fit:cover;object-position:top;border-radius:12px;flex:none'"><div><h2 [style]="'font-size:' + (d() ? 26 : 20) + 'px;line-height:1.3'"><span class="ph">‹Swamy's name›</span></h2><p class="sub"><span class="ph">‹his place in the Mudaliandan line, e.g. the Nth Acharya›</span></p></div></div>
      <div class="card"><h2 style="font-size:18px">His kainkaryam</h2><p class="sub"><span class="ph">‹2 or 3 lines on his kainkaryam›</span></p></div>
      <div class="card"><h2 style="font-size:18px">His life</h2><p class="sub">A 13-page biography, to be typed out. The original scans stay available.</p><div class="row" style="margin-top:8px"><a class="btn sec" routerLink="/swamy/biography">Read his biography</a><a class="btn sec" routerLink="/swamy/wedding">Swamy's wedding</a></div></div>
    </ng-template>
    <ng-template #ach>
      <p class="sub">The Acharyas of this house, in order. Separate from the great guru parampara.</p>
      @for (a of achs; track a.k; let i = $index) {
        <div class="ev"><a style="display:flex;gap:12px;align-items:center;flex:1;text-align:left" [routerLink]="['/acharyas-of-our-house', a.ha]"><span class="date"><b [style.font-size.px]="a.id.length > 3 ? 17 : 22">{{ a.id }}</b><small>Acharya</small></span><span><span class="t">{{ a.n }}</span><span class="x">Thirunakshatram: {{ a.s }}</span></span></a><a class="copy" style="display:inline-flex;align-items:center" routerLink="/prayers/today" [queryParams]="{ step: i || null }">Thaniyan</a></div>
      }
      <a class="link" style="font-size:15px;align-self:flex-start" routerLink="/acharyas-of-our-house">All earlier Acharyas</a>
    </ng-template>

    <h1 class="h1" tabindex="-1">Swamy</h1>
    @if (d()) {
      <div class="cols3" style="grid-template-columns:1.1fr 1fr 1.2fr"><div style="display:flex;flex-direction:column;gap:10px"><h2 class="vh">About Swamy</h2><ng-container [ngTemplateOutlet]="about" /></div><div style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:20px">Where he is</h2><ng-container [ngTemplateOutlet]="where" /></div><div style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:20px">Acharyas of our house</h2><ng-container [ngTemplateOutlet]="ach" /></div></div>
    } @else {
      <nm-tabs [names]="['Where he is', 'About him', 'Our Acharyas']" [sel]="tab()" />
      <ng-container [ngTemplateOutlet]="tab() === 1 ? about : tab() === 2 ? ach : where" />
    }`,
})
export class SwamyPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  d = this.site.desktop;
  IMG = IMG;
  stays = inject(StaysStore);
  short = short;
  range = range;
  dayNo = dayNo;
  monOf = monOf;
  achs = DAILY.map(k => { const id = k.replace('A', '(A)'); return { k, id, ha: HA.findIndex(x => x[0] === id), n: TH[k].n, s: TH[k].s }; });
}
