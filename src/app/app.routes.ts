import { Routes } from '@angular/router';
import { NotFoundComponent } from './pages/other-page/not-found/not-found.component';
import { AppLayoutComponent } from './shared/layout/app-layout/app-layout.component';
import { adminGuard } from './guards/admin.guard';

// Pages are loaded per route (loadComponent) so each page ships in its own chunk.
export const routes: Routes = [

  // ================= PUBLIC LAYOUT =================
  {
    path: '',
    component: AppLayoutComponent, // PublicLayout
    children: [
      { path: '', loadComponent: () => import('./pages/User/Landing/landing.component').then(m => m.LandingComponent) },
      { path: 'calendar', loadComponent: () => import('./pages/User/calender/user-calender.component').then(m => m.UserCalenderComponent) },
      { path: 'gallery', loadComponent: () => import('./pages/User/Gallery/gallery.component').then(m => m.GalleryComponent) },
      { path: 'aachariyargal', loadComponent: () => import('./pages/User/History/history.component').then(m => m.HistoryComponent) },
      { path: 'videos', loadComponent: () => import('./pages/User/Videos/videos.component').then(m => m.VideosComponent) },
      { path: 'samashrayanam', loadComponent: () => import('./pages/User/Samashrayanam/samashrayanam.component').then(m => m.SamashrayanamComponent) },
      { path: 'pothu-thaniyans', loadComponent: () => import('./pages/User/Pothu-thaniyans/pothu-thaniyans.component').then(m => m.PothuThaniyansComponent) },
      { path: 'thaniyans', loadComponent: () => import('./pages/User/Thaniyans/thaniyans.component').then(m => m.ThaniyansComponent) },
      { path: 'vaazhi-thirunaamam', loadComponent: () => import('./pages/User/VaazhiThirunaamam/vaazhithirunaamam.component').then(m => m.VaazhithirunaamamComponent) },
      { path: 'alwargal', loadComponent: () => import('./pages/User/Azhwargal/azhwargal.component').then(m => m.AzhwargalComponent) },
      { path: 'documents', loadComponent: () => import('./pages/User/Documents/documents.component').then(m => m.DocumentsComponent) },
      { path: 'past-events', loadComponent: () => import('./pages/User/Past-Events/past-events.component').then(m => m.PastEventsComponent) },
      { path: 'about-swamy', loadComponent: () => import('./pages/User/About-Swamy/about-swamy.component').then(m => m.AboutSwamyComponent) },
      { path: 'about-thirumaaligai', loadComponent: () => import('./pages/User/About-Thirumaligai/about-thirumaligai.component').then(m => m.AboutThirumaligaiComponent) },
      { path: 'swamy-schedule', loadComponent: () => import('./pages/User/Swamy-schedule/swamy-schedule.component').then(m => m.SwamyScheduleComponent) },
      { path: 'bank-info', loadComponent: () => import('./pages/User/Bank-Details/bank-details.component').then(m => m.BankDetailsComponent) },
      { path: 'registration', loadComponent: () => import('./pages/User/Contact-Us/contact-us.component').then(m => m.ContactUsComponent) },
      { path : 'thirumaligais', loadComponent: () => import('./pages/User/Thirumaligai/thirumaligai.component').then(m => m.ThirumalagaiComponent) },
      { path : 'thirumaligais/:slug', loadComponent: () => import('./pages/User/Thirumaligai/Thirumaligai-Details/thirumaaligai-detail.component').then(m => m.ThirumaligaiDetailComponent) }
    ]
  },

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

  // ================= ERROR =================
  { path: '**', component: NotFoundComponent }
];
