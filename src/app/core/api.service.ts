import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { ErrorResponse } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBase;

  get<T>(
    path: string,
    params?: Record<string, string | number | undefined | null>
  ): Observable<T> {
    return this.http
      .get<T>(`${this.base}${path}`, { params: this.buildParams(params) })
      .pipe(catchError(this.handleError));
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http
      .post<T>(`${this.base}${path}`, body)
      .pipe(catchError(this.handleError));
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http
      .put<T>(`${this.base}${path}`, body)
      .pipe(catchError(this.handleError));
  }

  delete(path: string): Observable<void> {
    return this.http
      .delete<void>(`${this.base}${path}`)
      .pipe(catchError(this.handleError));
  }

  private buildParams(
    input?: Record<string, string | number | undefined | null>
  ): HttpParams | undefined {
    if (!input) {
      return undefined;
    }
    let params = new HttpParams();
    for (const [key, value] of Object.entries(input)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }

  private handleError(error: HttpErrorResponse) {
    const apiError = error.error as ErrorResponse | null;
    const message =
      apiError?.error ??
      (error.status === 0
        ? 'No se pudo conectar con la API. ¿Está corriendo el back en localhost:3001?'
        : `Error HTTP ${error.status}.`);
    return throwError(() => new Error(message));
  }
}
