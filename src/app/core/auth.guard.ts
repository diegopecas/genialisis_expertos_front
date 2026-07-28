import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const usuarioStr = sessionStorage.getItem('usuario');
    const token = sessionStorage.getItem('token');

    if (usuarioStr && token) {
      try {
        const usuario = JSON.parse(usuarioStr);
        if (usuario && usuario.id) {
          return true;
        }
      } catch (e) {
        console.error('Error al parsear usuario:', e);
      }
    }

    this.router.navigate(['/login']);
    return false;
  }
}
