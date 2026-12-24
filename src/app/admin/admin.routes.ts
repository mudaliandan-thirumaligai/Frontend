import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { catchError, of } from 'rxjs';
import { TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { adminOnly } from './admin.guard';

/** The admin area. Data: key = menu word, title = tab title, up = where the phone Back goes, bare = no menu. */
export const ADMIN_ROUTES: Routes = [
  // Addresses of the old admin pages
  { path: 'calendar', redirectTo: 'utsavams' },
  { path: 'addUser', redirectTo: 'admins' },
  { path: 'change-pwd', redirectTo: 'password' },
  { path: 'gallery', redirectTo: 'photos' },
  { path: 'swamy-schedule', redirectTo: 'swamy' },
  { path: 'shishya-info', redirectTo: 'people' },
  {
    path: '',
    // Loads i18n/admin/{lang}.json with the first admin page
    providers: [provideTranslocoScope('admin')],
    // Pages wait for it, so text made in TypeScript is never a bare key; if it fails to load, the page still opens
    resolve: { text: () => { const i = inject(TranslocoService); return i.load('admin/' + i.getActiveLang()).pipe(catchError(() => of(null))); } },
    loadComponent: () => import('./layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: 'sign-in', data: { title: 'titles.signIn', bare: true }, loadComponent: () => import('./pages/sign-in.page').then(m => m.SignInPage) },
      { path: 'forgot', data: { title: 'titles.forgot', bare: true }, loadComponent: () => import('./pages/forgot.page').then(m => m.ForgotPage) },
      { path: 'reset', data: { title: 'titles.reset', bare: true }, loadComponent: () => import('./pages/reset.page').then(m => m.ResetPage) },
      { path: '', canActivate: [adminOnly], data: { key: 'home', title: 'titles.home' }, loadComponent: () => import('./pages/home.page').then(m => m.AdminHomePage) },
      { path: 'requests', canActivate: [adminOnly], data: { key: 'requests', title: 'titles.requests' }, loadComponent: () => import('./pages/requests.page').then(m => m.RequestsPage) },
      { path: 'requests/:id', canActivate: [adminOnly], data: { key: 'requests', title: 'titles.requests', up: '/admin/requests' }, loadComponent: () => import('./pages/requests.page').then(m => m.RequestsPage) },
      { path: 'day', canActivate: [adminOnly], data: { key: 'more', title: 'titles.day', up: '/admin/more' }, loadComponent: () => import('./pages/day.page').then(m => m.DayPage) },
      { path: 'utsavams', canActivate: [adminOnly], data: { key: 'utsavams', title: 'titles.utsavams' }, loadComponent: () => import('./pages/utsavams.page').then(m => m.AdminUtsavamsPage) },
      { path: 'utsavams/new', canActivate: [adminOnly], data: { key: 'utsavams', title: 'titles.addUtsavam', up: '/admin/utsavams' }, loadComponent: () => import('./pages/utsavam-form.page').then(m => m.UtsavamFormPage) },
      { path: 'utsavams/plan', canActivate: [adminOnly], data: { key: 'plan', title: 'titles.plan', up: '/admin/utsavams' }, loadComponent: () => import('./pages/plan.page').then(m => m.PlanPage) },
      { path: 'utsavams/:number', canActivate: [adminOnly], data: { key: 'utsavams', title: 'titles.changeUtsavam', up: '/admin/utsavams' }, loadComponent: () => import('./pages/utsavam-form.page').then(m => m.UtsavamFormPage) },
      { path: 'swamy', canActivate: [adminOnly], data: { key: 'swamy', title: 'titles.swamy', up: '/admin/more' }, loadComponent: () => import('./pages/swamy.page').then(m => m.AdminSwamyPage) },
      { path: 'swamy/new', canActivate: [adminOnly], data: { key: 'swamy', title: 'titles.addStay', up: '/admin/swamy' }, loadComponent: () => import('./pages/stay-form.page').then(m => m.StayFormPage) },
      { path: 'swamy/:id', canActivate: [adminOnly], data: { key: 'swamy', title: 'titles.changeStay', up: '/admin/swamy' }, loadComponent: () => import('./pages/stay-form.page').then(m => m.StayFormPage) },
      { path: 'photos', canActivate: [adminOnly], data: { key: 'photos', title: 'titles.photos' }, loadComponent: () => import('./pages/photos.page').then(m => m.AdminPhotosPage) },
      { path: 'photos/new', canActivate: [adminOnly], data: { key: 'photos', title: 'titles.addPhotos', up: '/admin/photos' }, loadComponent: () => import('./pages/photo-add.page').then(m => m.PhotoAddPage) },
      { path: 'photos/details', canActivate: [adminOnly], data: { key: 'photos', title: 'titles.photoDetails', up: '/admin/photos' }, loadComponent: () => import('./pages/photo-details.page').then(m => m.PhotoDetailsPage) },
      { path: 'photos/album', canActivate: [adminOnly], data: { key: 'photos', title: 'titles.album', up: '/admin/photos' }, loadComponent: () => import('./pages/photo-album.page').then(m => m.PhotoAlbumPage) },
      { path: 'videos', canActivate: [adminOnly], data: { key: 'videos', title: 'titles.videos', up: '/admin/more' }, loadComponent: () => import('./pages/videos.page').then(m => m.AdminVideosPage) },
      { path: 'videos/new', canActivate: [adminOnly], data: { key: 'videos', title: 'titles.addVideo', up: '/admin/videos' }, loadComponent: () => import('./pages/video-new.page').then(m => m.VideoNewPage) },
      { path: 'documents', canActivate: [adminOnly], data: { key: 'documents', title: 'titles.documents', up: '/admin/more' }, loadComponent: () => import('./pages/documents.page').then(m => m.AdminDocumentsPage) },
      { path: 'people', canActivate: [adminOnly], data: { key: 'more', title: 'titles.people', up: '/admin/more' }, loadComponent: () => import('./pages/people.page').then(m => m.PeoplePage) },
      { path: 'admins', canActivate: [adminOnly], data: { key: 'more', title: 'titles.admins', up: '/admin/more' }, loadComponent: () => import('./pages/admins.page').then(m => m.AdminsPage) },
      { path: 'alerts', canActivate: [adminOnly], data: { key: 'more', title: 'titles.alerts', up: '/admin/more' }, loadComponent: () => import('./pages/alerts.page').then(m => m.AlertsPage) },
      { path: 'usage', canActivate: [adminOnly], data: { key: 'more', title: 'titles.usage', up: '/admin/more' }, loadComponent: () => import('./pages/usage.page').then(m => m.UsagePage) },
      { path: 'password', canActivate: [adminOnly], data: { key: 'more', title: 'titles.password', up: '/admin/more' }, loadComponent: () => import('./pages/password.page').then(m => m.PasswordPage) },
      { path: 'more', canActivate: [adminOnly], data: { key: 'more', title: 'titles.more' }, loadComponent: () => import('./pages/more.page').then(m => m.MorePage) },
      { path: '**', redirectTo: '' },
    ],
  },
];
