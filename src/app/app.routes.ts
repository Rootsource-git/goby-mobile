import { inject } from '@angular/core';
import { Router, type Routes } from '@angular/router';
import { AuthService } from './core/auth.service';

const signedIn = () => inject(AuthService).signedIn() || inject(Router).parseUrl('/bienvenue');
const signedOut = () => !inject(AuthService).signedIn() || inject(Router).parseUrl('/');

export const routes: Routes = [
  { path: 'bienvenue', canActivate: [signedOut], loadComponent: () => import('./pages/welcome.page').then((m) => m.WelcomePage) },
  { path: 'profil', canActivate: [signedIn], loadComponent: () => import('./pages/profile.page').then((m) => m.ProfilePage) },
  {
    path: '',
    canActivate: [signedIn],
    loadComponent: () => import('./shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/account.page').then((m) => m.AccountPage) },
      { path: 'depenses', loadComponent: () => import('./pages/expenses.page').then((m) => m.ExpensesPage) },
      { path: 'annonces', loadComponent: () => import('./pages/news.page').then((m) => m.NewsPage) },
      { path: 'signaler', loadComponent: () => import('./pages/report.page').then((m) => m.ReportPage) },
      { path: 'numeros', loadComponent: () => import('./pages/numbers.page').then((m) => m.NumbersPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
