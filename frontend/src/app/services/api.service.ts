import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Aviso, Cliente, Comentario, Entregable, Estado, Proyecto, Resumen } from '../models';

export interface FiltrosProyecto {
  estado?: string;
  cliente?: string;
  prioridad?: string;
  search?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = '/api';

  // ----- Proyectos -----
  getProyectos(filtros: FiltrosProyecto = {}): Observable<Proyecto[]> {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([clave, valor]) => {
      if (valor) params = params.set(clave, valor);
    });
    return this.http.get<Proyecto[]>(`${this.base}/proyectos/`, { params });
  }

  getProyecto(id: number): Observable<Proyecto> {
    return this.http.get<Proyecto>(`${this.base}/proyectos/${id}/`);
  }

  crearProyecto(proyecto: Proyecto): Observable<Proyecto> {
    return this.http.post<Proyecto>(`${this.base}/proyectos/`, proyecto);
  }

  cambiarEstado(id: number, estado: Estado): Observable<Proyecto> {
    return this.http.patch<Proyecto>(`${this.base}/proyectos/${id}/cambiar-estado/`, { estado });
  }

  eliminarProyecto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/proyectos/${id}/`);
  }

  getResumen(): Observable<Resumen> {
    return this.http.get<Resumen>(`${this.base}/proyectos/resumen/`);
  }

  // ----- Clientes -----
  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.base}/clientes/`);
  }

  crearCliente(cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.base}/clientes/`, cliente);
  }

  // ----- Entregables y comentarios -----
  crearEntregable(entregable: Entregable): Observable<Entregable> {
    return this.http.post<Entregable>(`${this.base}/entregables/`, entregable);
  }

  actualizarEntregable(id: number, cambios: Partial<Entregable>): Observable<Entregable> {
    return this.http.patch<Entregable>(`${this.base}/entregables/${id}/`, cambios);
  }

  crearComentario(comentario: Comentario): Observable<Comentario> {
    return this.http.post<Comentario>(`${this.base}/comentarios/`, comentario);
  }

  // ----- Notificaciones -----
  getNotificaciones(): Observable<{ total: number; avisos: Aviso[] }> {
    return this.http.get<{ total: number; avisos: Aviso[] }>(`${this.base}/notificaciones/`);
  }
}