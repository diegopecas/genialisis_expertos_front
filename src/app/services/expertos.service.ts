import { HttpClient, HttpErrorResponse, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ExpertosService {

  private servicio = environment.api + 'expertos';

  constructor(private http: HttpClient) { }

  obtenerPorId(id: number) {
    return this.http
      .get<HttpResponse<Object>>(`${this.servicio}/${id}`, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  ponerseEnLinea() {
    return this.http
      .post<HttpResponse<Object>>(`${this.servicio}/en-linea`, {}, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  fueraDeLinea() {
    return this.http
      .post<HttpResponse<Object>>(`${this.servicio}/fuera-de-linea`, {}, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  // Heartbeat silencioso: mantiene vigente la presencia sin activar el spinner
  senal() {
    const headers = new HttpHeaders({ 'X-Silent': 'true' });
    return this.http
      .post<HttpResponse<Object>>(`${this.servicio}/senal`, {}, { headers, observe: 'response' })
      .pipe(
        catchError(this.handleError)
      );
  }

  actualizarPerfil(perfil: { descripcion: string; tarifa_orientativa: number | null; especialidades: number[] }) {
    return this.http
      .put<HttpResponse<Object>>(`${this.servicio}/perfil`, perfil, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse) {
    return throwError(() => error);
  }
}
