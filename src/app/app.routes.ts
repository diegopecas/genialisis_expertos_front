import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
  },

  {
    path: 'panel',
    loadComponent: () => import('./components/panel/panel.component').then(m => m.PanelComponent),
    canActivate: [AuthGuard]
  },

  {
    path: 'perfil',
    loadComponent: () => import('./components/perfil/perfil.component').then(m => m.PerfilComponent),
    canActivate: [AuthGuard]
  },

  { path: '**', redirectTo: 'login' }
];
