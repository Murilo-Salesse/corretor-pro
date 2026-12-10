import { Routes } from '@angular/router';
import { authGuard, changePasswordGuard, guestGuard } from './core/guards/auth.guard';
import { ChangePasswordComponent } from './features/auth/change-password/change-password.component';
import { LoginComponent } from './features/auth/login/login.component';
import { PropertiesListComponent } from './features/properties/properties-list/properties-list.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [changePasswordGuard] },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'properties', component: PropertiesListComponent },
      { path: '', pathMatch: 'full', redirectTo: 'properties' },
    ],
  },
  { path: '**', redirectTo: '' },
];
