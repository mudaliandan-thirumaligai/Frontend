import { Component, computed, inject, input } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { ContentService } from '../../data/content.service';
import { num } from '../../data/site';

/** give() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-give-page',
  imports: [IconComponent, NgTemplateOutlet, TranslocoPipe],
  providers: [provideTranslocoScope('give')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #tabs><div class="seg" role="tablist" [attr.aria-label]="'give.accounts' | transloco" style="display:grid">@for (x of c.bank(); track $index) {<button role="tab" [attr.aria-selected]="$index === k()" (click)="to($index)">{{ x.tab }}</button>}@if (!site.desktop()) {<button role="tab" [attr.aria-selected]="k() === c.bank().length" (click)="to(c.bank().length)">{{ 'give.receiptsTab' | transloco }}</button>}</div></ng-template>
    <ng-template #acc><p class="sub">{{ b().desc }}</p><dl class="kv">@for (r of b().rows; track $index) {<div style="align-items:center"><dt>{{ r.label }}</dt><dd [style.font-weight]="r.copy ? 600 : 400" style="display:flex;justify-content:space-between;align-items:center;gap:8px">{{ r.value }}@if (r.copy) {<button class="copy" (click)="copy(r.label, r.value)">{{ 'give.copy' | transloco }}<span class="vh"> {{ r.label }}</span></button>}</dd></div>}</dl><p class="sub">{{ b().note }}</p></ng-template>
    <ng-template #ask><div class="card"><h2 style="font-size:18px">{{ 'give.receipts' | transloco }}</h2><p class="sub">{{ c.give().post }}</p><p class="sub" style="margin-top:6px">{{ c.give().name }}. {{ c.give().ask }}</p><div class="row" style="margin-top:6px"><a class="btn sec" [href]="'tel:+91' + c.give().phone.replace(' ', '')"><nm-icon name="phone" />{{ 'give.call' | transloco: { number: c.give().phone } }}</a><a class="btn sec" [href]="'mailto:' + c.give().email">{{ 'give.email' | transloco }}</a></div></div></ng-template>
    <h1 class="h1" tabindex="-1">{{ 'give.title' | transloco }}</h1>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 380px"><div style="display:flex;flex-direction:column;gap:10px"><ng-container *ngTemplateOutlet="tabs" /><ng-container *ngTemplateOutlet="acc" /></div><div style="display:flex;flex-direction:column;gap:10px"><ng-container *ngTemplateOutlet="ask" /><div class="card" style="display:flex;gap:12px;align-items:center"><span class="ph" style="width:88px;height:88px;display:flex;align-items:center;justify-content:center;flex:none">UPI QR</span><p class="sub">{{ 'give.upi' | transloco }}</p></div></div></div>
    } @else {
      <ng-container *ngTemplateOutlet="tabs" />@if (k() === c.bank().length) {<ng-container *ngTemplateOutlet="ask" />} @else {<ng-container *ngTemplateOutlet="acc" />}
    }`,
})
export class GivePage {
  site = inject(SiteService);
  private tr = inject(TranslocoService);
  private router = inject(Router);
  c = inject(ContentService);
  account = input(0, { transform: num });
  /** The account shown; on phones one more tab, past the accounts, is receipts and post. */
  k = computed(() => Math.min(Math.max(0, this.account()), this.c.bank().length - (this.site.desktop() ? 1 : 0)));
  b = computed(() => this.c.bank()[Math.min(this.k(), this.c.bank().length - 1)]);
  /** Switch account without adding history; the pressed tab keeps focus (it is re-used, not re-rendered). */
  to(n: number) {
    this.router.navigate([], { queryParams: { account: n || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
  async copy(label: string | number, value: string | number) {
    try { await navigator.clipboard.writeText(String(value)); } catch { /* not allowed */ }
    this.site.say(this.tr.translate('give.copied', { label }));
  }
}
