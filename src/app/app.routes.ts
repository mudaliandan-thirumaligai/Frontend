import { Routes } from '@angular/router';
import { SITE_ROUTES } from './site/site.routes';
import { adminGuard } from './guards/admin.guard';

// Pages are loaded per route (loadComponent) so each page ships in its own chunk.
export const routes: Routes = [

  // ================= ADMIN LAYOUT =================
  {
    path: 'admin',
    loadComponent: () => import('./pages/Admin/Layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminGuard],
    children: [
      { path: 'calendar', loadComponent: () => import('./pages/Admin/calender/admin-calender.component').then(m => m.AdminCalenderComponent) },
      { path: 'addUser', loadComponent: () => import('./pages/Admin/Auth/Add-New-Admin/new-admin.component').then(m => m.AddNewAdmin) },
      { path: 'change-pwd', loadComponent: () => import('./pages/Admin/Auth/Change-Password/change-pwd.component').then(m => m.ChangePasswordComponent) },
      { path: 'documents', loadComponent: () => import('./pages/Admin/Documents/documents-admin.component').then(m => m.DocumentsComponentAdmin) },
       { path: 'gallery', loadComponent: () => import('./pages/Admin/gallery/gallery.component').then(m => m.AdminGallery) },
      { path: 'swamy-schedule', loadComponent: () => import('./pages/Admin/Swamy-Schedule/swamy-schedule.component').then(m => m.SwamyScheduleAdminComponent) },
      { path: 'videos', loadComponent: () => import('./pages/Admin/Videos/videos-admin.component').then(m => m.VideosAdminComponent) },
      { path: 'shishya-info', loadComponent: () => import('./pages/Admin/Shishya-List/shishya-list.component').then(m => m.ShishyaListComponent) }
    ]
  },

  // ================= AUTH (NO LAYOUT) =================
  { path: 'signin', loadComponent: () => import('./pages/User/Auth/Sign-In/sign-in.component').then(m => m.UserSignInComponent) },
  { path: 'forgot-password', loadComponent: () => import('./pages/User/Auth/Forgot-Password/forgot-pwd.component').then(m => m.ForgotPasswordComponent) },
  { path: 'reset-password', loadComponent: () => import('./pages/User/Auth/Reset-Password/reset-pwd.component').then(m => m.ResetPasswordComponent) },

  // ================= PUBLIC SITE (Neela megham redesign; last, because it ends in a catch-all "page not found") =================
  ...SITE_ROUTES
];
