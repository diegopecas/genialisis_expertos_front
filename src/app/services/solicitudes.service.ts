import { HttpClient, HttpErrorResponse, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {

  private servicio = environment.api + 'solicitudes';

  constructor(private http: HttpClient) { }

  // Polling silencioso de solicitudes pendientes
  pendientes(silenciosa: boolean = true) {
    const opciones: any = { observe: 'response' };
    if (silenciosa) {
      opciones.headers = new HttpHeaders({ 'X-Silent': 'true' });
    }
    return this.http
      .get<HttpResponse<Object>>(`${this.servicio}/pendientes-experto`, opciones)
      .pipe(
        catchError(this.handleError)
      );
  }

  aceptadas(silenciosa: boolean = false) {
    const opciones: any = { observe: 'response' };
    if (silenciosa) {
      opciones.headers = new HttpHeaders({ 'X-Silent': 'true' });
    }
    return this.http
      .get<HttpResponse<Object>>(`${this.servicio}/aceptadas-experto`, opciones)
      .pipe(
        catchError(this.handleError)
      );
  }

  historial() {
    return this.http
      .get<HttpResponse<Object>>(`${this.servicio}/historial-experto`, { observe: 'response' })
      .pipe(
        catchError(this.handleError)
      );
  }

  responder(datos: { id: number; accion: 'aceptar' | 'rechazar' }) {
    return this.http
      .post<HttpResponse<Object>>(`${this.servicio}/responder`, datos, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  finalizar(id: number) {
    return this.http
      .post<HttpResponse<Object>>(`${this.servicio}/finalizar`, { id }, { observe: 'response' })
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
