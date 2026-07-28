import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private servicio = environment.api + 'auth';

  constructor(private http: HttpClient, private router: Router) { }

  loginExperto(credenciales: { email: string; clave: string }) {
    return this.http
      .post<HttpResponse<Object>>(`${this.servicio}/login-experto`, credenciales, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  // Obtener usuario actual
  getCurrentUser(): any {
    const usuarioStr = sessionStorage.getItem('usuario');
    if (usuarioStr) {
      try {
        return JSON.parse(usuarioStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // Cerrar sesión
  logout(): void {
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }

  private handleError(error: HttpErrorResponse) {
    return throwError(() => error);
  }
}
