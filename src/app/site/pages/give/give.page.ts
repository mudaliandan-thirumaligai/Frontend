import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { BANK } from '../../data/content';
import { num } from '../../data/site';

/** give() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-give-page',
  imports: [IconComponent, NgTemplateOutlet],
  host: { style: 'display:contents' },
  template: `
    <ng-template #tabs><div class="seg" role="tablist" aria-label="Accounts" style="display:grid">@for (x of BANK; track $index) {<button role="tab" [attr.aria-selected]="$index === k()" (click)="to($index)">{{ x.tab }}</button>}</div></ng-template>
    <ng-template #acc><p class="sub">{{ b().desc }}</p><dl class="kv">@for (r of b().rows; track $index) {<div style="align-items:center"><dt>{{ r[0] }}</dt><dd [style.font-weight]="r[2] ? 600 : 400" style="display:flex;justify-content:space-between;align-items:center;gap:8px">{{ r[1] }}@if (r[2]) {<button class="copy" (click)="copy(r[0], r[1])">Copy<span class="vh"> {{ r[0] }}</span></button>}</dd></div>}</dl><p class="sub" style="font-size:14px">{{ b().note }}</p></ng-template>
    <h1 class="h1" tabindex="-1">Give · Sambhavanai</h1>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 380px"><div style="display:flex;flex-direction:column;gap:10px"><ng-container *ngTemplateOutlet="tabs" /><ng-container *ngTemplateOutlet="acc" /></div><div style="display:flex;flex-direction:column;gap:10px"><div class="card"><h2 style="font-size:18px">Receipts and questions</h2><p class="sub">Sri Lakshmi Narasimhan Swami</p><a class="btn sec" style="margin-top:6px" href="tel:+918925256626"><nm-icon name="phone" />Call 89252 56626</a></div><div class="card" style="display:flex;gap:12px;align-items:center"><span class="ph" style="width:88px;height:88px;display:flex;align-items:center;justify-content:center;flex:none">UPI QR</span><p class="sub">Scan to pay by UPI. The QR code is coming.</p></div></div></div>
    } @else {
      <ng-container *ngTemplateOutlet="tabs" /><ng-container *ngTemplateOutlet="acc" />
    }`,
})
export class GivePage {
  site = inject(SiteService);
  private router = inject(Router);
  BANK = BANK;
  account = input(0, { transform: num });
  k = computed(() => Math.min(Math.max(0, this.account()), BANK.length - 1));
  b = computed(() => BANK[this.k()]);
  /** Switch account without adding history; the pressed tab keeps focus (it is re-used, not re-rendered). */
  to(n: number) {
    this.router.navigate([], { queryParams: { account: n || null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
  async copy(label: string | number, value: string | number) {
    try { await navigator.clipboard.writeText(String(value)); } catch { /* not allowed */ }
    this.site.say(label + ' copied');
  }
}
