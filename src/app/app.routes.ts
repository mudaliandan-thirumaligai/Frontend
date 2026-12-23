import { Routes } from '@angular/router';
import { SITE_ROUTES } from './site/site.routes';

// Pages are loaded per route (loadComponent) so each page ships in its own chunk.
export const routes: Routes = [

  // ================= ADMIN (its own look and sign-in page) =================
  { path: 'admin', loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES) },
  { path: 'signin', redirectTo: 'admin/sign-in' },
  { path: 'forgot-password', redirectTo: 'admin/forgot' },
  // The link in the password email
  { path: 'reset-password', redirectTo: 'admin/reset' },

  // ================= PUBLIC SITE (Neela megham redesign; last, because it ends in a catch-all "page not found") =================
  ...SITE_ROUTES
];
