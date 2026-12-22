import { Routes } from '@angular/router';
import { adminGuard, authGuard, brokerOnlyGuard, changePasswordGuard, guestGuard } from './core/guards/auth.guard';
import { AdminBrokersComponent } from './features/admin/admin-brokers/admin-brokers.component';
import { ChangePasswordComponent } from './features/auth/change-password/change-password.component';
import { LoginComponent } from './features/auth/login/login.component';
import { ResetPasswordComponent } from './features/auth/reset-password/reset-password.component';
import { SigninComponent } from './features/auth/signin/signin.component';
import { SignupComponent } from './features/auth/signup/signup.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { FinanceComponent } from './features/finance/finance.component';
import { LeadsKanbanComponent } from './features/leads/leads-kanban/leads-kanban.component';
import { LegalComponent } from './features/legal/legal.component';
import { MetricsComponent } from './features/metrics/metrics.component';
import { NotFoundComponent } from './features/not-found/not-found.component';
import { OperationsComponent } from './features/operations/operations.component';
import { ProfileComponent } from './features/profile/profile.component';
import { BioLinkComponent } from './features/properties/bio-link/bio-link.component';
import { PropertiesListComponent } from './features/properties/properties-list/properties-list.component';
import { PropertyFormComponent } from './features/properties/property-form/property-form.component';
import { PublicPortalComponent } from './features/properties/public-portal/public-portal.component';
import { PublicPropertyComponent } from './features/properties/public-property/public-property.component';
import { SubscriptionComponent } from './features/subscription/subscription.component';
import { TeamComponent } from './features/team/team.component';
import { VisitsComponent } from './features/visits/visits.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'entrar', component: SigninComponent, canActivate: [guestGuard] },
  { path: 'redefinir-senha', component: ResetPasswordComponent, canActivate: [guestGuard] },
  { path: 'signup', component: SignupComponent, canActivate: [guestGuard] },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [changePasswordGuard] },
  { path: 'p/:id', component: PublicPropertyComponent },
  { path: 'corretor/:brokerId', component: PublicPortalComponent },
  { path: 'bio/:brokerId', component: BioLinkComponent },
  { path: 'termos', component: LegalComponent },
  { path: 'privacidade', component: LegalComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent, canActivate: [brokerOnlyGuard] },
      { path: 'properties', component: PropertiesListComponent, canActivate: [brokerOnlyGuard] },
      { path: 'properties/new', component: PropertyFormComponent, canActivate: [brokerOnlyGuard] },
      { path: 'properties/:id/edit', component: PropertyFormComponent, canActivate: [brokerOnlyGuard] },
      { path: 'leads', component: LeadsKanbanComponent, canActivate: [brokerOnlyGuard] },
      { path: 'visits', component: VisitsComponent, canActivate: [brokerOnlyGuard] },
      { path: 'operations', component: OperationsComponent, canActivate: [brokerOnlyGuard] },
      { path: 'finance', component: FinanceComponent, canActivate: [brokerOnlyGuard] },
      { path: 'team', component: TeamComponent, canActivate: [brokerOnlyGuard] },
      { path: 'metrics', component: MetricsComponent, canActivate: [brokerOnlyGuard] },
      { path: 'profile', component: ProfileComponent },
      { path: 'subscription', component: SubscriptionComponent },
      { path: 'admin/brokers', component: AdminBrokersComponent, canActivate: [adminGuard] },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', component: NotFoundComponent },
];
