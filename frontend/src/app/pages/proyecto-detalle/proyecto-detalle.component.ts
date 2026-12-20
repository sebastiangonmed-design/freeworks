import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ApiService } from '../../services/api.service';
import { ESTADOS, Entregable, Estado, Proyecto } from '../../models';

@Component({
  selector: 'app-proyecto-detalle',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './proyecto-detalle.component.html',
  styleUrl: './proyecto-detalle.component.css',
})
export class ProyectoDetalleComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  proyecto?: Proyecto;
  estados = ESTADOS;
  nuevoEntregable = this.entregableVacio();
  nuevoComentario = { autor: '', texto: '' };
  mensaje = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.cargar(Number(params.get('id'))));
  }

  cargar(id: number): void {
    this.api.getProyecto(id).subscribe((p) => {
      this.proyecto = p;
      if (!this.nuevoComentario.autor) this.nuevoComentario.autor = p.cliente_nombre ?? '';
    });
  }

  get entregados(): number {
    return this.proyecto?.entregables?.filter((e) => e.entregado).length ?? 0;
  }

  entregableVacio() {
    return { titulo: '', descripcion: '', fecha_entrega: '', archivo_simulado: '' };
  }

  cambiarEstado(estado: Estado): void {
    this.api.cambiarEstado(this.proyecto!.id!, estado).subscribe((p) => {
      this.proyecto = p;
      this.avisar('Estado actualizado');
    });
  }

  // "Archivo simulado": se toma solo el nombre del archivo elegido, no se sube nada
  simularArchivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    this.nuevoEntregable.archivo_simulado = archivo ? archivo.name : '';
  }

  agregarEntregable(inputArchivo: HTMLInputElement): void {
    if (!this.nuevoEntregable.titulo || !this.nuevoEntregable.fecha_entrega) {
      this.avisar('El título y la fecha son obligatorios');
      return;
    }
    const entregable: Entregable = { ...this.nuevoEntregable, proyecto: this.proyecto!.id!, entregado: false };
    this.api.crearEntregable(entregable).subscribe(() => {
      this.nuevoEntregable = this.entregableVacio();
      inputArchivo.value = '';
      this.recargar();
      this.avisar('Entregable agregado');
    });
  }

  alternarEntregado(e: Entregable): void {
    this.api.actualizarEntregable(e.id!, { entregado: !e.entregado }).subscribe(() => this.recargar());
  }

  agregarComentario(): void {
    if (!this.nuevoComentario.autor || !this.nuevoComentario.texto) return;
    this.api.crearComentario({ ...this.nuevoComentario, proyecto: this.proyecto!.id! }).subscribe(() => {
      this.nuevoComentario.texto = '';
      this.recargar();
      this.avisar('Comentario registrado');
    });
  }

  eliminar(): void {
    if (confirm('¿Eliminar este proyecto y todos sus entregables?')) {
      this.api.eliminarProyecto(this.proyecto!.id!).subscribe(() => this.router.navigate(['/proyectos']));
    }
  }

  private recargar(): void {
    this.cargar(this.proyecto!.id!);
  }

  private avisar(texto: string): void {
    this.mensaje = texto;
    setTimeout(() => (this.mensaje = ''), 2500);
  }
}