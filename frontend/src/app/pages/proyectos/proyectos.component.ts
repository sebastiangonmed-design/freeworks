import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';

import { ApiService } from '../../services/api.service';
import { Cliente, ESTADOS, PRIORIDADES, Proyecto } from '../../models';

type Pestana = 'todos' | 'activos' | 'entregados' | 'pendientes';

@Component({
  selector: 'app-proyectos',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './proyectos.component.html',
  styleUrl: './proyectos.component.css',
})
export class ProyectosComponent implements OnInit {
  private api = inject(ApiService);
  private busqueda$ = new Subject<void>();

  proyectos: Proyecto[] = [];
  clientes: Cliente[] = [];
  estados = ESTADOS;
  prioridades = PRIORIDADES;
  cargando = false;

  filtros = { estado: '', cliente: '', prioridad: '', search: '' };

  pestana: Pestana = 'todos';
  pestanas: { valor: Pestana; etiqueta: string }[] = [
    { valor: 'todos', etiqueta: 'Todos' },
    { valor: 'activos', etiqueta: 'Activos' },
    { valor: 'entregados', etiqueta: 'Entregados' },
    { valor: 'pendientes', etiqueta: 'Pendientes' },
  ];

  ngOnInit(): void {
    this.api.getClientes().subscribe((c) => (this.clientes = c));
    this.busqueda$.pipe(debounceTime(300)).subscribe(() => this.cargar());
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.api.getProyectos(this.filtros).subscribe({
      next: (p) => {
        this.proyectos = p;
        this.cargando = false;
      },
      error: () => (this.cargando = false),
    });
  }

  buscar(): void {
    this.busqueda$.next();
  }

  limpiar(): void {
    this.filtros = { estado: '', cliente: '', prioridad: '', search: '' };
    this.pestana = 'todos';
    this.cargar();
  }

  // Activos = en progreso o atrasados; Entregados = finalizados; Pendientes = sin iniciar
  filtrarPor(pestana: Pestana): Proyecto[] {
    switch (pestana) {
      case 'activos':
        return this.proyectos.filter((p) => p.estado === 'EN_PROGRESO' || p.estado === 'ATRASADO');
      case 'entregados':
        return this.proyectos.filter((p) => p.estado === 'FINALIZADO');
      case 'pendientes':
        return this.proyectos.filter((p) => p.estado === 'PENDIENTE');
      default:
        return this.proyectos;
    }
  }

  get visibles(): Proyecto[] {
    return this.filtrarPor(this.pestana);
  }
}
