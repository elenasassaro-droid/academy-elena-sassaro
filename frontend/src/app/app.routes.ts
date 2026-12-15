import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

// loadComponent: ogni pagina viene caricata solo quando serve
export const routes: Routes = [
  // pagine pubbliche
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register/register.component').then((m) => m.RegisterComponent) },

  // pagine protette: tutte quelle dentro "children" richiedono il login
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: 'home', loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent) },

      // ----- area Dipendente -----
      { path: 'miei-corsi', canActivate: [roleGuard('Dipendente')], loadComponent: () => import('./pages/miei-corsi/miei-corsi.component').then((m) => m.MieiCorsiComponent) },
      { path: 'miei-corsi/:id', canActivate: [roleGuard('Dipendente')], loadComponent: () => import('./pages/corso-dettaglio/corso-dettaglio.component').then((m) => m.CorsoDettaglioComponent) },

      // ----- area Referente Academy -----
      { path: 'corsi', canActivate: [roleGuard('Referente')], loadComponent: () => import('./pages/corsi/corsi.component').then((m) => m.CorsiComponent) },
      { path: 'assegnazioni', canActivate: [roleGuard('Referente')], loadComponent: () => import('./pages/assegnazioni/assegnazioni.component').then((m) => m.AssegnazioniComponent) },
      { path: 'statistiche', canActivate: [roleGuard('Referente')], loadComponent: () => import('./pages/statistiche/statistiche.component').then((m) => m.StatisticheComponent) },

      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },

  // qualsiasi altro indirizzo -> home
  { path: '**', redirectTo: '' },
];
