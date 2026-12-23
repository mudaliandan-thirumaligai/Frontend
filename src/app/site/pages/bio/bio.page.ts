import { Component, computed, inject } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IMG, num } from '../../data/site';
import { IconComponent } from '../../ui/icon.component';

/** bio() in docs/prototypes/review.html. ?page= is the prototype's bp (0..12). */
@Component({
  selector: 'nm-bio-page',
  imports: [RouterLink, IconComponent, TranslocoPipe],
  providers: [provideTranslocoScope('bio')],
  host: { style: 'display:contents' },
  template: `
    <div><div class="eyebrow"><span>{{ 'bio.eyebrow' | transloco }}</span><span>{{ 'bio.pageOf' | transloco: { page: i() + 1, total: n } }}</span></div><h1 class="h1" tabindex="-1">{{ 'bio.title' | transloco }}</h1></div>
    @let prevLabel = (site.desktop() ? 'bio.previousPage' : 'bio.previous') | transloco;
    @let nextLabel = (site.desktop() ? 'bio.nextPage' : 'bio.next') | transloco;
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 1fr">
        <div style="display:flex;flex-direction:column;gap:10px;min-height:0"><div class="thumb" style="flex:1;min-height:0;background:#fff;border:1px solid var(--line2)"><img [src]="src()" [alt]="'bio.imageAlt' | transloco: { page: i() + 1 }" style="object-fit:contain"></div></div>
        <div style="display:flex;flex-direction:column;gap:10px;min-height:0"><div class="card"><h2 style="font-size:18px">{{ 'bio.typed' | transloco }}</h2><p class="sub"><span class="ph">{{ 'bio.phText' | transloco }}</span></p></div><button class="btn sec" (click)="say('bio.downloadToast')"><nm-icon name="down" />{{ 'bio.download' | transloco }}</button></div>
      </div>
    } @else {
      <div class="thumb" style="flex:1;min-height:0;background:#fff;border:1px solid var(--line2)"><img [src]="src()" [alt]="'bio.imageAlt' | transloco: { page: i() + 1 }" style="object-fit:contain"></div>
    }
    <div class="g2">
      @if (i() > 0) {
        <a class="btn sec" routerLink="." [queryParams]="{ page: i() - 1 || null }" replaceUrl><nm-icon name="back" />{{ prevLabel }}</a>
      } @else {
        <button class="btn sec" disabled style="opacity:.4"><nm-icon name="back" />{{ prevLabel }}</button>
      }
      @if (i() < n - 1) {
        <a class="btn sec" routerLink="." [queryParams]="{ page: i() + 1 }" replaceUrl>{{ nextLabel }}<nm-icon name="fwd" /></a>
      } @else {
        <button class="btn sec" disabled style="opacity:.4">{{ nextLabel }}<nm-icon name="fwd" /></button>
      }
    </div>`,
})
export class BioPage {
  site = inject(SiteService);
  private tr = inject(TranslocoService);
  say(key: string) { this.site.say(this.tr.translate(key)); }
  n = 13;
  // Read ?page= directly: the route's data.page ('bio') would win over the query param in input binding.
  private q = toSignal(inject(ActivatedRoute).queryParamMap);
  page = computed(() => num(this.q()?.get('page')));
  i = computed(() => Math.min(Math.max(0, this.page()), this.n - 1));
  src = computed(() => IMG + 'lin/bio-' + (this.i() + 1) + '.jpg');
}
