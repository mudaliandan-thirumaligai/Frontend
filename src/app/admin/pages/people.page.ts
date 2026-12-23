import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { dayOf, fmt } from '../data/dates';
import { Paged, Person } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { mobileOf, problemOf } from '../../site/data/contact';
import { num } from '../../site/data/site';
import { SegTabsComponent } from '../../site/ui/seg-tabs.component';
import { exportToExcel } from '../../pages/Admin/Shishya-List/excel.utils';

/** People: the list from the server, the chosen person (?id=), and one form to add or change. On a phone these take turns. */
@Component({
  selector: 'ad-people',
  imports: [NgTemplateOutlet, AdIconComponent, ChipsComponent, FieldComponent, StateComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">People</h1>
    @if (ui.desktop()) {
      <p class="sub">Shishyas and abhimanis who have written to us.</p>
      <div class="cols"><div class="col" style="gap:8px"><ng-container *ngTemplateOutlet="rows" /></div><div class="card"><ng-container *ngTemplateOutlet="cur() && !editing() ? details : form" /></div></div>
    } @else if (cur()) {
      @if (!editing()) { <button class="btn sec" type="button" style="align-self:flex-start" [disabled]="busy()" (click)="close()"><ad-icon name="back" />All people</button> }
      <ng-container *ngTemplateOutlet="editing() ? form : details" />
    } @else {
      <nm-tabs [names]="['People', 'Add']" [sel]="tab()" label="People" />
      <ng-container *ngTemplateOutlet="tab() ? form : rows" />
    }

    <ng-template #rows>
      <ad-field label="Search by name or email" type="search" [value]="typed()" (valueChange)="search($event)" />
      <div class="row sp">
        <div class="chips" role="group" aria-label="Who">
          @for (t of TYPES; track t[0]) { <button type="button" [attr.aria-pressed]="type() === t[0]" (click)="type.set(t[0]); page.set(0)">{{ t[1] }}</button> }
        </div>
        <button class="btn sec" type="button" [disabled]="busy() || !list.value()?.total" (click)="excel()">{{ busy() === 'excel' ? 'Wait…' : 'Excel' }}<span class="vh"> file of these people</span></button>
      </div>
      <ad-state [of]="list">
        @for (p of list.value()?.data; track p._id) {
          <button class="ev" type="button" [class.sel]="p._id === cur()?._id" [attr.data-id]="p._id" [attr.aria-pressed]="ui.desktop() ? p._id === cur()?._id : null" style="min-height:56px" (click)="open(p)">
            <span style="min-width:0;overflow-wrap:anywhere"><span class="t">{{ p.name }}</span><span class="x">{{ typeName(p) }}@if (p.mobile) { · {{ p.mobile }} }</span></span>
          </button>
        } @empty { <p class="sub">{{ q() || type() !== 'all' ? 'No one matches.' : 'No people yet.' }}</p> }
        @if (pages() > 1) {
          <div class="pgr">
            <button class="btn sec" type="button" [disabled]="page() === 0" (click)="page.set(page() - 1)"><ad-icon name="back" />Earlier</button>
            <span>Page {{ page() + 1 }} of {{ pages() }}</span>
            <button class="btn sec" type="button" [disabled]="page() >= pages() - 1" (click)="page.set(page() + 1)">More<ad-icon name="fwd" /></button>
          </div>
        }
      </ad-state>
    </ng-template>

    <ng-template #details>
      @if (cur(); as p) {
        <div class="col">
          <h2 id="ad-form" tabindex="-1" style="font-size:20px;overflow-wrap:anywhere">{{ p.name }}</h2>
          <dl class="kv" style="overflow-wrap:anywhere">
            <div><dt>Who</dt><dd>{{ typeName(p) }}</dd></div>
            <div><dt>Mobile</dt><dd>{{ p.mobile || 'Not given' }}</dd></div>
            @if (p.whatsappNumber) { <div><dt>WhatsApp</dt><dd>{{ p.whatsappNumber }}</dd></div> }
            @if (p.email) { <div><dt>Email</dt><dd><a class="link" [href]="'mailto:' + p.email">{{ p.email }}</a></dd></div> }
            @if (p.postalAddress) { <div><dt>Address</dt><dd style="white-space:pre-line">{{ p.postalAddress }}</dd></div> }
            @if (p.query) { <div><dt>Wrote</dt><dd style="white-space:pre-line">{{ p.query }}</dd></div> }
            @if (p.createdAt) { <div><dt>Since</dt><dd>{{ since(p) }}</dd></div> }
          </dl>
          @if (call(p) || chat(p)) {
            <div class="g2">
              @if (call(p); as n) { <a class="btn pri" [href]="'tel:+91' + n"><ad-icon name="phone" />Call</a> }
              @if (chat(p); as n) { <a class="btn pri" [href]="'https://wa.me/' + n" target="_blank" rel="noopener"><ad-icon name="chat" />WhatsApp</a> }
            </div>
          }
          <div class="g2">
            <button class="btn sec" type="button" [disabled]="busy()" (click)="change(p)">Change</button>
            <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove(p)">{{ busy() === 'delete' ? 'Deleting…' : 'Delete' }}</button>
          </div>
          @if (ui.desktop()) { <button class="btn sec" type="button" [disabled]="busy()" (click)="close()"><ad-icon name="plus" />Add a person instead</button> }
        </div>
      }
    </ng-template>

    <ng-template #form>
      <form class="col" [style.gap.px]="ui.desktop() ? 12 : 6" novalidate (submit)="$event.preventDefault(); save()">
        @if (ui.desktop() || cur()) { <h2 id="ad-form" tabindex="-1" style="font-size:20px">{{ cur() ? 'Change this person' : 'Add a person' }}</h2> }
        <div [class]="ui.desktop() ? 'g2' : 'col'">
          <ad-field label="Name" [(value)]="name" [error]="err()['name']" />
          <ad-chips label="Who are they?" [options]="[['shishya', 'Shishya'], ['abhimani', 'Abhimani']]" [(value)]="kind" [error]="err()['kind']" />
        </div>
        <div class="g2">
          <ad-field label="Mobile" type="tel" inputmode="tel" [(value)]="mobile" [error]="err()['mobile']" />
          <ad-field label="WhatsApp (optional)" type="tel" inputmode="tel" [(value)]="whatsapp" [error]="err()['whatsapp']" />
        </div>
        <div [class]="ui.desktop() ? 'g2' : 'col'">
          <ad-field label="Email (optional)" type="email" inputmode="email" [(value)]="email" [error]="err()['email']" />
          <ad-field label="Address (optional)" [area]="long(cur()?.postalAddress)" [(value)]="address" />
        </div>
        <ad-field label="What they wrote (optional)" [area]="ui.desktop() || long(cur()?.query)" [(value)]="wrote" />
        @if (cur()) {
          <div class="g2"><button class="btn sec" type="button" [disabled]="busy()" (click)="editing.set(false); focus('#ad-form')">Cancel</button><button class="btn pri" [disabled]="busy()">{{ busy() === 'save' ? 'Saving…' : 'Save' }}</button></div>
        } @else { <button class="btn pri" [disabled]="busy()">{{ busy() === 'save' ? 'Adding…' : 'Add a person' }}</button> }
      </form>
    </ng-template>`,
})
export class PeoplePage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private data = inject(AdminData);
  private router = inject(Router);
  id = input<string>();
  tab = input(0, { transform: num });
  TYPES = [['all', 'All'], ['shishya', 'Shishyas'], ['abhimani', 'Abhimanis']];

  typed = signal('');
  /** What is searched for: follows typed after a short pause. */
  q = signal('');
  type = signal('all');
  page = signal(0);
  private asked = 0;
  private pause?: ReturnType<typeof setTimeout>;
  list = new Res(() => this.fetch());
  pages = computed(() => this.list.value()?.totalPages ?? 0);

  /** The person last opened; shown while ?id= names them. */
  private picked = signal<Person | undefined>(undefined);
  cur = computed(() => (this.picked()?._id === this.id() ? this.picked() : undefined));
  editing = signal(false);

  name = signal('');
  kind = signal('');
  mobile = signal('');
  whatsapp = signal('');
  email = signal('');
  address = signal('');
  wrote = signal('');
  err = signal<Errors>({});
  busy = signal<'' | 'save' | 'delete' | 'excel'>('');

  constructor() {
    effect(() => { this.q(); this.type(); this.page(); untracked(() => this.list.load()); });
    effect(() => { this.cur(); untracked(() => { this.editing.set(false); this.fill(); }); });
  }

  /** One page from the server. An answer that a newer question has overtaken is dropped. */
  private async fetch(): Promise<Paged<Person>> {
    const n = ++this.asked;
    try {
      const r = await this.api.get<Paged<Person>>('/contact', { page: this.page() + 1, limit: 6, search: this.q(), type: this.type() });
      if (n === this.asked) return r;
    } catch (e) {
      if (n === this.asked) { this.list.value.set(null); throw e; }
    }
    return new Promise(() => {});
  }

  /** Needs more than one line, also on a phone. */
  long = (s?: string) => (s ?? '').length > 60 || (s ?? '').includes('\n');
  typeName = (p: Person) => (p.type === 'shishya' ? 'Shishya' : 'Abhimani');
  since = (p: Person) => fmt(dayOf(p.createdAt));
  call = (p: Person) => mobileOf(p.mobile ?? '');
  /** The number for wa.me with its country code: the WhatsApp number, else the mobile. */
  chat(p: Person) {
    const w = p.whatsappNumber?.trim() ?? '', n = mobileOf(w);
    if (!n && w.startsWith('+')) return w.replace(/\D/g, '');
    return n || this.call(p) ? '91' + (n || this.call(p)) : '';
  }

  search(v: string) {
    this.typed.set(v);
    clearTimeout(this.pause);
    this.pause = setTimeout(() => { if (v.trim() !== this.q()) { this.q.set(v.trim()); this.page.set(0); } }, 300);
  }
  open(p: Person) { if (this.busy()) return; this.picked.set(p); this.go({ id: p._id }, !this.ui.desktop()); this.focus('#ad-form'); }
  close() { const id = this.id(); this.go({ id: null }); this.focus(`[data-id="${id}"]`); }
  change(p: Person) { this.fill(p); this.editing.set(true); this.focus('#ad-form'); }

  async save() {
    if (this.busy()) return;
    const cur = this.cur(), name = this.name().trim(), m = this.mobile().trim(), w = this.whatsapp().trim(), mail = this.email().trim();
    // Older entries can hold numbers the server would refuse now; what was not touched is not checked and not sent.
    const sameM = !!cur && m === (cur.mobile ?? ''), sameW = w === (cur?.whatsappNumber ?? ''), sameE = mail === (cur?.email ?? '');
    const e: Errors = {
      name: name ? '' : 'Please write the name',
      kind: this.kind() ? '' : 'Please choose one',
      mobile: sameM ? '' : m ? problemOf('x', m) : 'Please write the mobile number',
      whatsapp: sameW || !w || /^[0-9+\-\s()]{6,20}$/.test(w) ? '' : 'Please check this number',
      email: sameE || !mail || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? '' : 'Please check the email address',
    };
    this.err.set(e);
    if (hasErrors(e)) return focusFirstError();
    // The server refuses '' for these two; null empties them.
    const body = {
      name, type: this.kind(), postalAddress: this.address().trim(), query: this.wrote().trim(),
      ...(sameM ? {} : { mobile: mobileOf(m) }), ...(sameW ? {} : { whatsappNumber: w || null }), ...(sameE ? {} : { email: mail || null }),
    };
    this.busy.set('save');
    try {
      if (cur) {
        const saved = await this.api.put<Person>('/contact/' + cur._id, body);
        this.picked.set(saved);
        this.editing.set(false);
        this.ui.say('Saved');
        this.focus('#ad-form');
      } else {
        const added = await this.api.post<Person>('/contact', body);
        // The server treats every new person as a request; this one is not waiting for anything.
        const done = await this.api.patch(`/contact/${added._id}/status`, { status: 'done' }).then(() => true, () => false);
        this.data.waiting.load();
        this.ui.say(done ? 'Added' : `${name} was added, but also shows under Requests. Please mark it done there.`);
        this.fill();
        this.typed.set(''); this.q.set(''); this.type.set('all'); this.page.set(0);
        this.go({ tab: null });
        this.focus('h1');
      }
      this.list.load();
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  async remove(p: Person) {
    if (this.busy() || !(await this.ui.ask(`Delete ${p.name}? What they wrote is deleted too.`, 'Delete'))) return;
    this.busy.set('delete');
    try {
      await this.api.delete('/contact/' + p._id);
      this.ui.say('Deleted');
      this.data.waiting.load();
      if (this.list.value()?.data.length === 1 && this.page()) this.page.set(this.page() - 1);
      else this.list.load();
      this.go({ id: null });
      this.focus('h1');
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  /** Everyone who matches the search and filter, with the columns of the old admin page. */
  async excel() {
    this.busy.set('excel');
    try {
      const { data } = await this.api.get<Paged<Person & { updatedAt?: string }>>('/contact', { page: 1, limit: 10000, search: this.q(), type: this.type() });
      const at = (d?: string) => (d ? new Date(d).toLocaleString() : '');
      await exportToExcel(data.map(c => ({
        'Name': c.name, 'Type': c.type, 'Email': c.email, 'Mobile': c.mobile || '', 'WhatsApp Number': c.whatsappNumber || '', 'Postal Address': c.postalAddress || '',
        'Query / Message': c.query || '', 'Status': c.status || 'open', 'Created At': at(c.createdAt), 'Updated At': at(c.updatedAt),
      })), `shishya-list-${new Date().toISOString().split('T')[0]}`);
      this.ui.say(`The Excel file has ${data.length} ${data.length === 1 ? 'person' : 'people'}`);
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  private fill(p?: Person) {
    this.name.set(p?.name ?? '');
    this.kind.set(p?.type ?? '');
    this.mobile.set(p?.mobile ?? '');
    this.whatsapp.set(p?.whatsappNumber ?? '');
    this.email.set(p?.email ?? '');
    this.address.set(p?.postalAddress ?? '');
    this.wrote.set(p?.query ?? '');
    this.err.set({});
  }
  private go(queryParams: Record<string, string | null>, back = false) { this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: !back }); }
  focus(sel: string) { setTimeout(() => (document.querySelector('.nms.ad ' + sel) as HTMLElement | null)?.focus(), 100); }
}
