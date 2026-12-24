import { Component, computed, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { DAILY } from '../../data/content';
import { CONTENT_EN } from '../../data/content.en';
import { ContentService } from '../../data/content.service';
import { IMG, SWAMY_PIC, num } from '../../data/site';
import { ScheduleStore } from '../../data/schedule.store';
import { IconComponent } from '../../ui/icon.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { LocalizedPipe, pick } from '../../../shared/i18n/localized';
import { LanguageService } from '../../../shared/services/language.service';
import { LangTagComponent } from '../../ui/lang-tag.component';

/** swamy() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-swamy-page',
  imports: [NgTemplateOutlet, RouterLink, IconComponent, SegTabsComponent, PagerComponent, LocalizedPipe, LangTagComponent, TranslocoPipe],
  providers: [provideTranslocoScope('swamy')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #where>
      @if (sched.status() === 'loading') {<p class="sub">{{ 'swamy.loading' | transloco }}</p>}
      @if (sched.status() === 'error') {<p class="sub">{{ 'swamy.loadError' | transloco }}</p>}
      @if (sched.status() === 'ok') {
        @if (sched.now(); as s) {
          <div class="dark"><div class="eyebrow"><span>{{ 'swamy.now' | transloco }}</span><span>{{ 'swamy.till' | transloco: { till: s.till } }}</span></div><h2 [attr.lang]="pick(s.place, lang()).lang">{{ s.place | localized }}</h2><nm-lang-tag [of]="s.place" />@if (s.address | localized) {<p [attr.lang]="pick(s.address, lang()).lang">{{ s.address | localized }}</p>}@if (s.info | localized) {<p [attr.lang]="pick(s.info, lang()).lang">{{ s.info | localized }}</p>}@if (s.contact) {<p>{{ 'swamy.toMeet' | transloco: { contact: s.contact } }}</p>}</div>
        } @else {
          <div class="dark"><div class="eyebrow"><span>{{ 'swamy.now' | transloco }}</span></div><h2>{{ 'swamy.noTravelToday' | transloco }}</h2><p>{{ 'swamy.travelsShowHere' | transloco }}</p></div>
        }
      }
      <div class="card"><h2 style="font-size:19px">{{ 'swamy.planning' | transloco }}</h2><p class="sub">{{ 'swamy.callFirst' | transloco }}</p><div class="row" style="margin-top:8px"><a class="btn kum" href="#" (click)="$event.preventDefault(); say('swamy.callToast')"><nm-icon name="phone" />{{ 'swamy.call' | transloco }} <span class="ph">{{ 'swamy.visitContact' | transloco }}</span></a></div></div>
      @if (sched.status() === 'ok') {
        <div class="eyebrow"><span>{{ 'swamy.next' | transloco }}</span></div>
        @for (s of sched.next().slice(0, 2); track s.id) {
          @if (s.home >= 0) {
            <a class="ev" [routerLink]="['/thirumaligais', s.home]"><span class="date"><b>{{ s.dd }}</b><small>{{ s.mon }}</small></span><span><span class="t"><span [attr.lang]="pick(s.place, lang()).lang">{{ s.place | localized }}</span> <nm-lang-tag [of]="s.place" /></span><span class="x">{{ s.short }} · {{ 'swamy.aboutHome' | transloco }}</span></span></a>
          } @else {
            <div class="ev"><span class="date"><b>{{ s.dd }}</b><small>{{ s.mon }}</small></span><span><span class="t"><span [attr.lang]="pick(s.place, lang()).lang">{{ s.place | localized }}</span> <nm-lang-tag [of]="s.place" /></span><span class="x">{{ s.short }}</span></span></div>
          }
        } @empty {<p class="sub">{{ 'swamy.noPlanned' | transloco }}</p>}
      }
      <a class="link" style="font-size:15px;align-self:flex-start" routerLink="/swamy/travels">{{ 'swamy.earlierTravels' | transloco }}</a>
    </ng-template>
    <ng-template #about>
      <div class="card" style="display:flex;gap:14px;align-items:flex-start"><img [src]="IMG + SWAMY_PIC" [alt]="c.ht()[0].name" [style]="'width:' + (d() ? 160 : 96) + 'px;height:' + (d() ? 200 : 120) + 'px;object-fit:cover;object-position:top;border-radius:12px;flex:none'"><div><h2 [style]="'font-size:' + (d() ? 26 : 20) + 'px;line-height:1.3'">{{ c.ht()[0].name }}</h2><p class="sub">{{ 'swamy.place' | transloco: { no: c.ht()[0].no } }}</p></div></div>
      <div class="card"><h2 style="font-size:18px">{{ 'swamy.kainkaryam' | transloco }}</h2><p class="sub">{{ c.swamy().kainkaryam }} <a class="link" routerLink="/swamy/life">{{ 'swamy.readAbout' | transloco }}</a></p></div>
      <div class="card"><h2 style="font-size:18px">{{ 'swamy.life' | transloco }}</h2><p class="sub">{{ 'swamy.lifeText' | transloco }}</p><div class="row" style="margin-top:8px"><a class="btn sec" routerLink="/swamy/biography">{{ 'swamy.readBio' | transloco }}</a><a class="btn sec" routerLink="/swamy/wedding">{{ 'swamy.wedding' | transloco }}</a></div></div>
    </ng-template>
    <ng-template #ach>
      <p class="sub">{{ 'swamy.achIntro' | transloco }}</p>
      @for (a of achPage(); track a.k; let i = $index) {
        <div class="ev"><a style="display:flex;gap:12px;align-items:center;flex:1;text-align:left" [routerLink]="['/acharyas-of-our-house', a.ha]"><span class="date"><b [style.font-size.px]="a.id.length > 3 ? 17 : 22">{{ a.id }}</b><small>{{ 'swamy.acharya' | transloco }}</small></span><span><span class="t">{{ a.n }}</span><span class="x">{{ 'swamy.thirunakshatram' | transloco: { star: a.s } }}</span></span></a><a class="copy" style="display:inline-flex;align-items:center" routerLink="/prayers/today" [queryParams]="{ step: i || null }">{{ 'swamy.thaniyan' | transloco }}</a></div>
      }
      <nm-pager [total]="achs().length" [per]="achPer()" [page]="page()" />
      <a class="link" style="font-size:15px;align-self:flex-start" routerLink="/acharyas-of-our-house">{{ 'swamy.allEarlier' | transloco }}</a>
    </ng-template>

    <h1 class="h1" tabindex="-1">{{ 'swamy.title' | transloco }}</h1>
    @if (d() && lang() !== 'ta') {
      <div class="cols3" style="grid-template-columns:1.1fr 1fr 1.2fr"><div style="display:flex;flex-direction:column;gap:10px"><h2 class="vh">{{ 'swamy.about' | transloco }}</h2><ng-container [ngTemplateOutlet]="about" /></div><div style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:20px">{{ 'swamy.where' | transloco }}</h2><ng-container [ngTemplateOutlet]="where" /></div><div style="display:flex;flex-direction:column;gap:6px"><h2 style="font-size:20px">{{ 'swamy.ourHouse' | transloco }}</h2><ng-container [ngTemplateOutlet]="ach" /></div></div>
    } @else {
      <nm-tabs [names]="[('swamy.where' | transloco), ('swamy.aboutHim' | transloco), ('swamy.ourAcharyas' | transloco)]" [sel]="tab()" />
      @if (d()) {<div class="swt"><ng-container [ngTemplateOutlet]="tab() === 1 ? about : tab() === 2 ? ach : where" /></div>}
      @else {<ng-container [ngTemplateOutlet]="tab() === 1 ? about : tab() === 2 ? ach : where" />}
    }`,
})
export class SwamyPage {
  site = inject(SiteService);
  private tr = inject(TranslocoService);
  say(key: string) { this.site.say(this.tr.translate(key)); }
  lang = inject(LanguageService).lang;
  pick = pick;
  sched = inject(ScheduleStore);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  d = this.site.desktop;
  IMG = IMG;
  SWAMY_PIC = SWAMY_PIC;
  c = inject(ContentService);
  private ha = CONTENT_EN.HT.slice().reverse();
  achs = computed(() => DAILY.map(k => { const id = k.replace('A', '(A)'); return { k, id, ha: this.ha.findIndex(x => x.no === id), n: this.c.th()[k].name, s: this.c.th()[k].star }; }));
  /** 3 per page on phones, where 4 rows of long names did not fit; all 4 on desktop.
   *  Tamil on desktop uses the phone's tabs instead of three columns: the Tamil columns did not fit one screen. */
  achPer = computed(() => (this.site.desktop() ? 4 : 3));
  achPage = computed(() => pageOf(this.achs(), this.achPer(), this.page()));
}
