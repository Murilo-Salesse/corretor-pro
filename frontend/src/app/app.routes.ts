import { Routes } from '@angular/router';
import { authGuard, changePasswordGuard, guestGuard } from './core/guards/auth.guard';
import { ChangePasswordComponent } from './features/auth/change-password/change-password.component';
import { LoginComponent } from './features/auth/login/login.component';
import { LeadsKanbanComponent } from './features/leads/leads-kanban/leads-kanban.component';
import { PropertiesListComponent } from './features/properties/properties-list/properties-list.component';
import { PropertyFormComponent } from './features/properties/property-form/property-form.component';
import { PublicPortalComponent } from './features/properties/public-portal/public-portal.component';
import { PublicPropertyComponent } from './features/properties/public-property/public-property.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [changePasswordGuard] },
  { path: 'p/:id', component: PublicPropertyComponent },
  { path: 'corretor/:brokerId', component: PublicPortalComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'properties', component: PropertiesListComponent },
      { path: 'properties/new', component: PropertyFormComponent },
      { path: 'properties/:id/edit', component: PropertyFormComponent },
      { path: 'leads', component: LeadsKanbanComponent },
      { path: '', pathMatch: 'full', redirectTo: 'properties' },
    ],
  },
  { path: '**', redirectTo: '' },
];
