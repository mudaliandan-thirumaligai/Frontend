import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/** The page's path, without the query: a new tab or page of the same list is not a new page. */
function path(s: ActivatedRouteSnapshot | null): string {
  const parts: string[] = [];
  for (let r = s; r; r = r.firstChild) parts.push(...r.url.map(u => u.path));
  return '/' + parts.join('/');
}

const admin = (p: string) => p.startsWith('/admin') || p.startsWith('/signin');

/** Marks the card that was tapped, so it can grow into the next page. Set by the site layout. */
export const CARD_ATTR = 'data-vt-card';

/**
 * Page changes on the public site (B27). The browser animates them: the header and phone tabs stay,
 * the page eases in, and a tapped card grows into the new page. The CSS is under "Motion" in site.css.
 * Admin pages, changes within one page and reduced motion get no transition.
 */
export function siteTransition({ transition, from, to }: ViewTransitionInfo) {
  const a = path(from), b = path(to);
  const marked = document.querySelector<HTMLElement>(`[${CARD_ATTR}]`);
  // Only a card tapped just now: Back, or a menu link after it, is not that card's page.
  const card = marked && Date.now() - Number(marked.getAttribute(CARD_ATTR)) < 1000 ? marked : null;
  const clear = () => {
    marked?.removeAttribute(CARD_ATTR);
    if (marked) marked.style.viewTransitionName = '';
  };
  const html = document.documentElement;
  if (a === b || admin(a) || admin(b) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Not skipTransition(): Angular logs every skip as an error in development. Zero-length animations instead.
    clear();
    html.dataset['vt'] = 'off';
    transition.finished.finally(() => delete html.dataset['vt']).catch(() => {});
    return;
  }
  const main = document.querySelector<HTMLElement>('.nms .main, .nms .dmain');
  if (!card) clear();
  if (card && main) {
    // The new page takes the card's name, so the browser grows the card into it.
    transition.updateCallbackDone.then(() => (main.style.viewTransitionName = 'nm-card')).catch(() => {});
  }
  transition.finished.finally(() => {
    clear();
    if (main) main.style.viewTransitionName = '';
  }).catch(() => {});
}
