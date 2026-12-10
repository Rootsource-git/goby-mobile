import { inject } from '@angular/core';
import { Router, type Routes } from '@angular/router';
import { AuthService } from './core/auth.service';

const signedIn = () => inject(AuthService).signedIn() || inject(Router).parseUrl('/bienvenue');
const signedOut = () => !inject(AuthService).signedIn() || inject(Router).parseUrl('/');
const building = () => import('./pages/building.page').then((m) => m.BuildingPage);

/** Les cinq onglets des maquettes, puis les écrans plein écran (retour en haut à gauche, sans barre d'onglets). */
export const routes: Routes = [
  { path: 'bienvenue', canActivate: [signedOut], loadComponent: () => import('./pages/welcome.page').then((m) => m.WelcomePage) },
  { path: 'connexion', canActivate: [signedOut], loadComponent: () => import('./pages/login.page').then((m) => m.LoginPage) },
  { path: 'signaler', canActivate: [signedIn], loadComponent: () => import('./pages/report.page').then((m) => m.ReportPage) },
  { path: 'contacts', canActivate: [signedIn], loadComponent: () => import('./pages/contacts.page').then((m) => m.ContactsPage) },
  { path: 'paiements/payer', canActivate: [signedIn], loadComponent: () => import('./pages/pay.page').then((m) => m.PayPage) },
  { path: 'paiements/confirmation', canActivate: [signedIn], loadComponent: () => import('./pages/paid.page').then((m) => m.PaidPage) },
  {
    path: '',
    canActivate: [signedIn],
    loadComponent: () => import('./shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/home.page').then((m) => m.HomePage) },
      { path: 'immeuble', loadComponent: building, data: { section: 'overview' } },
      { path: 'immeuble/finances', loadComponent: building, data: { section: 'finances' } },
      { path: 'immeuble/documents', loadComponent: building, data: { section: 'documents' } },
      { path: 'immeuble/annonces', loadComponent: building, data: { section: 'news' } },
      { path: 'paiements', loadComponent: () => import('./pages/payments.page').then((m) => m.PaymentsPage) },
      { path: 'agenda', loadComponent: () => import('./pages/agenda.page').then((m) => m.AgendaPage) },
      { path: 'profil', loadComponent: () => import('./pages/profile.page').then((m) => m.ProfilePage) },
      // Anciennes adresses de la v1.
      { path: 'depenses', redirectTo: 'immeuble/finances' },
      { path: 'annonces', redirectTo: 'immeuble/annonces' },
      { path: 'numeros', redirectTo: 'contacts' },
    ],
  },
  { path: '**', redirectTo: '' },
];
