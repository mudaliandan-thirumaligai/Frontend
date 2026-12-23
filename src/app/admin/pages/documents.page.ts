import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { Res } from '../data/admin-data';
import { Doc } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { ChipsComponent } from '../ui/chips.component';
import { FieldComponent } from '../ui/field.component';
import { Errors, focusFirstError, hasErrors } from '../ui/form';
import { StateComponent } from '../ui/state.component';
import { num } from '../../site/data/site';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { SegTabsComponent } from '../../site/ui/seg-tabs.component';

/** Languages are stored in small letters; older entries may have a capital. */
const langOf = (d: Doc) => (d.language ?? '').trim().toLowerCase();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** A web address the backend accepts. */
function isWeb(link: string): boolean {
  try { const u = new URL(link); return /^https?:\/\//i.test(link) && !/\s/.test(link) && /\.[a-z]{2,}$/i.test(u.hostname); } catch { return false; }
}

/** Documents: the list, and one form to add a document or change the chosen one (?id=). On a phone the form takes the place of the list. */
@Component({
  selector: 'ad-documents',
  imports: [NgTemplateOutlet, AdIconComponent, ChipsComponent, FieldComponent, StateComponent, PagerComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Documents</h1>
    @if (ui.desktop()) {
      <p class="sub">Invitations, books and old papers.</p>
      <div class="cols"><div class="col" style="gap:8px"><ng-container *ngTemplateOutlet="rows" /></div><div class="card"><ng-container *ngTemplateOutlet="form" /></div></div>
    } @else if (cur()) {
      <button class="btn sec" type="button" style="align-self:flex-start" [disabled]="busy()" (click)="close()"><ad-icon name="back" />All documents</button>
      <ng-container *ngTemplateOutlet="form" />
    } @else {
      <nm-tabs [names]="['Documents', 'Add']" [sel]="tab()" label="Documents" />
      <ng-container *ngTemplateOutlet="tab() ? form : rows" />
    }

    <ng-template #rows>
      <ad-state [of]="list">
        @if (list.value()?.length) {
          <ad-field label="Search" type="search" [value]="q()" (valueChange)="search($event)" />
          @if (langs().length > 1) {
            <div class="chips" role="group" aria-label="Language">
              <button type="button" [attr.aria-pressed]="!lang()" (click)="filter('')">All</button>
              @for (l of langs(); track l) { <button type="button" [attr.aria-pressed]="lang() === l" (click)="filter(l)">{{ cap(l) }}</button> }
            </div>
          }
          @for (d of shown(); track d._id) {
            <div class="ev" [class.sel]="d === cur()">
              <button type="button" [attr.data-id]="d._id" [attr.aria-pressed]="ui.desktop() ? d === cur() : null" style="text-align:left;flex:1;min-width:0;min-height:48px;overflow-wrap:anywhere" (click)="open(d)">
                <span class="t">{{ d.title }}</span><span class="x">{{ about(d) }}</span>
              </button>
              <a class="textlink" [href]="d.url" target="_blank" rel="noopener" [attr.aria-label]="'Open ' + d.title">Open</a>
            </div>
          } @empty { <p class="sub">No document matches.</p> }
          <nm-pager [total]="found().length" [per]="PER" [page]="page()" />
        } @else { <p class="sub">No documents yet.</p> }
      </ad-state>
    </ng-template>

    <ng-template #form>
      <form class="col" novalidate (submit)="$event.preventDefault(); save()">
        @if (ui.desktop() || cur()) { <h2 id="ad-form" tabindex="-1" style="font-size:20px">{{ cur() ? 'Change this document' : 'Add a document' }}</h2> }
        <ad-field label="Name of the document" [(value)]="title" [error]="err()['title']" />
        <ad-chips label="Language" [options]="choices()" [(value)]="language" [error]="err()['language']" />
        <ad-field label="Google Drive link" inputmode="url" [(value)]="link" [error]="err()['link']" hint="In Google Drive, let anyone with the link see it." />
        @if (cur(); as d) {
          <div class="g2"><button class="btn sec" type="button" [disabled]="busy()" (click)="close()">Cancel</button><button class="btn pri" [disabled]="busy()">{{ busy() === 'save' ? 'Saving…' : 'Save' }}</button></div>
          <button class="btn sec bad" type="button" [disabled]="busy()" (click)="remove(d)">{{ busy() === 'delete' ? 'Deleting…' : 'Delete this document' }}</button>
        } @else { <button class="btn pri" [disabled]="busy()">{{ busy() ? 'Adding…' : 'Add a document' }}</button> }
      </form>
    </ng-template>`,
})
export class AdminDocumentsPage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private router = inject(Router);
  id = input<string>();
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  PER = 5;
  cap = cap;

  list = new Res(() => this.api.get<Doc[]>('/documents'));
  q = signal('');
  lang = signal('');
  langs = computed(() => [...new Set((this.list.value() ?? []).map(langOf).filter(Boolean))].sort());
  choices = computed(() => [...new Set(['tamil', 'english', 'sanskrit', ...this.langs().filter(l => l !== 'others'), 'others'])].map(l => [l, cap(l)] as const));
  found = computed(() => { const q = this.q().trim().toLowerCase(); return (this.list.value() ?? []).filter(d => d.title.toLowerCase().includes(q) && (!this.lang() || langOf(d) === this.lang())); });
  shown = computed(() => pageOf(this.found(), this.PER, this.page()));
  /** Links that more than one document uses. */
  private twice = computed(() => { const all = (this.list.value() ?? []).map(d => d.url); return new Set(all.filter((u, i) => all.indexOf(u) !== i)); });
  /** The document being changed. */
  cur = computed(() => this.list.value()?.find(d => d._id === this.id()));

  title = signal('');
  language = signal('');
  link = signal('');
  err = signal<Errors>({});
  busy = signal<'' | 'save' | 'delete'>('');

  constructor() {
    this.list.load();
    effect(() => this.fill(this.cur()));
  }

  about(d: Doc) { return [cap(langOf(d)), this.twice().has(d.url) && 'same link as another entry'].filter(Boolean).join(' · '); }
  search(q: string) { this.q.set(q); if (this.page()) this.go({ page: null }); }
  filter(l: string) { this.lang.set(l); if (this.page()) this.go({ page: null }); }
  open(d: Doc) { if (this.busy()) return; this.go({ id: d._id }, !this.ui.desktop()); this.focus('#ad-form'); }
  close() { const id = this.id(); this.go({ id: null }); this.focus(`[data-id="${id}"]`); }

  async save() {
    if (this.busy()) return;
    const cur = this.cur(), link = this.link().trim();
    const e: Errors = {
      title: this.title().trim() ? '' : 'Please write the name',
      language: this.language() || (cur && !cur.language) ? '' : 'Please choose the language',
      link: !link ? 'Please paste the Google Drive link' : isWeb(link) ? '' : 'This is not a full link. It starts with https://',
    };
    this.err.set(e);
    if (hasErrors(e)) return focusFirstError();
    const body = { title: this.title().trim(), language: this.language(), url: link };
    this.busy.set('save');
    try {
      if (cur) await this.api.patch('/documents/' + cur._id, body);
      else await this.api.post('/documents', body);
      await this.list.load();
      this.ui.say(cur ? 'Saved' : 'Added');
      if (cur) this.close();
      else { this.fill(); this.q.set(''); this.lang.set(''); this.go({ tab: null, page: null }); this.focus('h1'); }
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  async remove(d: Doc) {
    if (this.busy() || !(await this.ui.ask(`Delete “${d.title}”?`, 'Delete'))) return;
    this.busy.set('delete');
    try {
      await this.api.delete('/documents/' + d._id);
      await this.list.load();
      if (!this.langs().includes(this.lang())) this.lang.set('');
      this.ui.say('Deleted');
      this.go({ id: null });
      this.focus('h1');
    } catch (x) { this.ui.say((x as Error).message); }
    finally { this.busy.set(''); }
  }

  private fill(d?: Doc) {
    this.title.set(d?.title ?? '');
    this.language.set(d ? langOf(d) : '');
    this.link.set(d?.url ?? '');
    this.err.set({});
  }
  private go(queryParams: Record<string, string | null>, back = false) { this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: !back }); }
  private focus(sel: string) { setTimeout(() => (document.querySelector('.nms.ad ' + sel) as HTMLElement | null)?.focus(), 100); }
}
