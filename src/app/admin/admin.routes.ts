import { Routes } from '@angular/router';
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
    loadComponent: () => import('./layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: 'sign-in', data: { title: 'Sign in', bare: true }, loadComponent: () => import('./pages/sign-in.page').then(m => m.SignInPage) },
      { path: 'forgot', data: { title: 'Forgot password', bare: true }, loadComponent: () => import('./pages/forgot.page').then(m => m.ForgotPage) },
      { path: 'reset', data: { title: 'New password', bare: true }, loadComponent: () => import('./pages/reset.page').then(m => m.ResetPage) },
      { path: '', canActivate: [adminOnly], data: { key: 'home', title: 'Home' }, loadComponent: () => import('./pages/home.page').then(m => m.AdminHomePage) },
      { path: 'requests', canActivate: [adminOnly], data: { key: 'requests', title: 'Requests' }, loadComponent: () => import('./pages/requests.page').then(m => m.RequestsPage) },
      { path: 'requests/:id', canActivate: [adminOnly], data: { key: 'requests', title: 'Requests', up: '/admin/requests' }, loadComponent: () => import('./pages/requests.page').then(m => m.RequestsPage) },
      { path: 'day', canActivate: [adminOnly], data: { key: 'more', title: 'Kind of day', up: '/admin/more' }, loadComponent: () => import('./pages/day.page').then(m => m.DayPage) },
      { path: 'utsavams', canActivate: [adminOnly], data: { key: 'utsavams', title: 'Utsavams' }, loadComponent: () => import('./pages/utsavams.page').then(m => m.AdminUtsavamsPage) },
      { path: 'utsavams/new', canActivate: [adminOnly], data: { key: 'utsavams', title: 'Add an utsavam', up: '/admin/utsavams' }, loadComponent: () => import('./pages/utsavam-form.page').then(m => m.UtsavamFormPage) },
      { path: 'utsavams/:number', canActivate: [adminOnly], data: { key: 'utsavams', title: 'Change an utsavam', up: '/admin/utsavams' }, loadComponent: () => import('./pages/utsavam-form.page').then(m => m.UtsavamFormPage) },
      { path: 'swamy', canActivate: [adminOnly], data: { key: 'swamy', title: 'Where Swamy is', up: '/admin/more' }, loadComponent: () => import('./pages/swamy.page').then(m => m.AdminSwamyPage) },
      { path: 'swamy/new', canActivate: [adminOnly], data: { key: 'swamy', title: "Add Swamy's stay", up: '/admin/swamy' }, loadComponent: () => import('./pages/stay-form.page').then(m => m.StayFormPage) },
      { path: 'swamy/:id', canActivate: [adminOnly], data: { key: 'swamy', title: 'Change a stay', up: '/admin/swamy' }, loadComponent: () => import('./pages/stay-form.page').then(m => m.StayFormPage) },
      { path: 'photos', canActivate: [adminOnly], data: { key: 'photos', title: 'Photos' }, loadComponent: () => import('./pages/photos.page').then(m => m.AdminPhotosPage) },
      { path: 'photos/new', canActivate: [adminOnly], data: { key: 'photos', title: 'Add photos', up: '/admin/photos' }, loadComponent: () => import('./pages/photo-add.page').then(m => m.PhotoAddPage) },
      { path: 'photos/details', canActivate: [adminOnly], data: { key: 'photos', title: 'Photo details', up: '/admin/photos' }, loadComponent: () => import('./pages/photo-details.page').then(m => m.PhotoDetailsPage) },
      { path: 'photos/album', canActivate: [adminOnly], data: { key: 'photos', title: 'Album', up: '/admin/photos' }, loadComponent: () => import('./pages/photo-album.page').then(m => m.PhotoAlbumPage) },
      { path: 'videos', canActivate: [adminOnly], data: { key: 'videos', title: 'Videos', up: '/admin/more' }, loadComponent: () => import('./pages/videos.page').then(m => m.AdminVideosPage) },
      { path: 'documents', canActivate: [adminOnly], data: { key: 'documents', title: 'Documents', up: '/admin/more' }, loadComponent: () => import('./pages/documents.page').then(m => m.AdminDocumentsPage) },
      { path: 'people', canActivate: [adminOnly], data: { key: 'more', title: 'People', up: '/admin/more' }, loadComponent: () => import('./pages/people.page').then(m => m.PeoplePage) },
      { path: 'admins', canActivate: [adminOnly], data: { key: 'more', title: 'Admins', up: '/admin/more' }, loadComponent: () => import('./pages/admins.page').then(m => m.AdminsPage) },
      { path: 'password', canActivate: [adminOnly], data: { key: 'more', title: 'Change my password', up: '/admin/more' }, loadComponent: () => import('./pages/password.page').then(m => m.PasswordPage) },
      { path: 'more', canActivate: [adminOnly], data: { key: 'more', title: 'More' }, loadComponent: () => import('./pages/more.page').then(m => m.MorePage) },
      { path: '**', redirectTo: '' },
    ],
  },
];
