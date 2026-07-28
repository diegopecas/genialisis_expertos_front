import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CalificacionesService {

  private servicio = environment.api + 'calificaciones';

  constructor(private http: HttpClient) { }

  crear(calificacion: { solicitud_id: number; puntaje: number; comentario?: string }) {
    return this.http
      .post<HttpResponse<Object>>(this.servicio, calificacion, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  obtenerPorExperto(expertoId: number) {
    return this.http
      .get<HttpResponse<Object>>(`${this.servicio}/experto/${expertoId}`, { observe: 'response' })
      .pipe(
        tap((response: HttpResponse<Object>) => {
          let respuesta: any = response.body;
          if (respuesta.error) { throw respuesta.error; }
          return response;
        }),
        catchError(this.handleError)
      );
  }

  obtenerPorCliente(clienteId: number) {
    return this.http
      .get<HttpResponse<Object>>(`${this.servicio}/cliente/${clienteId}`, { observe: 'response' })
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
