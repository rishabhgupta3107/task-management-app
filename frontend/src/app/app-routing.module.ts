import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { WelcomeComponent } from './welcome/welcome.component';
import { LogoutComponent } from './logout/logout.component';
import { authGuard } from './guards/auth.guard';
import { ShellComponent } from './shell/shell.component';
import { TaskDetailComponent } from './task-detail/task-detail.component';
import { TaskListComponent } from './task-list/task-list.component';
import { FocusComponent } from './focus/focus.component';
import { AnalyticsComponent } from './analytics/analytics.component';
import { ProfileComponent } from './profile/profile.component';
import { TeamComponent } from './team/team.component';
import { ClientsComponent } from './clients/clients.component';
import { ClientDetailComponent } from './clients/client-detail.component';
import { DashboardViewComponent } from './dashboards/dashboard-view.component';
import { PublicDashboardComponent } from './public/public-dashboard.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { LegalComponent } from './legal/legal.component';

const routes: Routes = [
  { path: '', redirectTo: '/welcome', pathMatch: 'full' },
  {
    path: 'welcome',
    component: WelcomeComponent,
    title: 'Welcome',
    data: {
      description:
        'HELM runs an agency\'s client work: tasks, client dashboards and white-label reports in one place.',
    },
  },
  {
    path: 'login',
    component: LoginComponent,
    title: 'Sign in',
    data: { description: 'Sign in to your HELM account.' },
  },
  {
    path: 'register',
    component: RegisterComponent,
    title: 'Create account',
    data: { description: 'Create a HELM account.' },
  },
  { path: 'logout', component: LogoutComponent, canActivate: [authGuard], title: 'Signing out' },
  {
    path: 'app',
    component: ShellComponent,
    canActivate: [authGuard],
    title: 'HELM',
    children: [
      { path: '', redirectTo: 'focus', pathMatch: 'full' },
      { path: 'focus', component: FocusComponent, title: 'Focus' },
      { path: 'board', component: TaskListComponent, title: 'Board' },
      { path: 'analytics', component: AnalyticsComponent, title: 'Analytics' },
      { path: 'clients', component: ClientsComponent, title: 'Clients' },
      { path: 'clients/:id', component: ClientDetailComponent, title: 'Client' },
      { path: 'dashboards/:id', component: DashboardViewComponent, title: 'Dashboard' },
      { path: 'team', component: TeamComponent, title: 'Team' },
      { path: 'profile', component: ProfileComponent, title: 'Profile' },
      { path: 'tasks/:id', component: TaskDetailComponent, title: 'Task' },
    ],
  },
  {
    path: 'legal/:doc',
    component: LegalComponent,
    title: 'Legal',
    data: { description: 'HELM privacy policy and terms of service.' },
  },
  // Public white-label client view (no auth, no shell).
  { path: 'share/:token', component: PublicDashboardComponent, title: 'Dashboard' },
  // Legacy deep links → new nested routes.
  { path: 'tasks', redirectTo: '/app/board', pathMatch: 'full' },
  { path: 'tasks/:id', redirectTo: '/app/tasks/:id' },
  { path: '**', component: NotFoundComponent, title: 'Not found' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { enableViewTransitions: true })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
