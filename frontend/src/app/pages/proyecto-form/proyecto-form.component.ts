import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { ApiService } from '../../services/api.service';
import { Cliente, ESTADOS, PRIORIDADES, Proyecto } from '../../models';

@Component({
  selector: 'app-proyecto-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './proyecto-form.component.html',
  styleUrl: './proyecto-form.component.css',
})
export class ProyectoFormComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  clientes: Cliente[] = [];
  estados = ESTADOS;
  prioridades = PRIORIDADES;
  error = '';
  mostrarNuevoCliente = false;
  nuevoCliente = { nombre: '', email: '', empresa: '' };

  proyecto: Proyecto = {
    nombre: '',
    descripcion: '',
    cliente: 0,
    estado: 'PENDIENTE',
    prioridad: 'MEDIA',
    fecha_inicio: new Date().toISOString().slice(0, 10),
    fecha_limite: '',
  };

  ngOnInit(): void {
    this.api.getClientes().subscribe((c) => (this.clientes = c));
  }

  crearCliente(): void {
    if (!this.nuevoCliente.nombre) return;
    this.api.crearCliente(this.nuevoCliente).subscribe((c) => {
      this.clientes.push(c);
      this.proyecto.cliente = c.id;
      this.nuevoCliente = { nombre: '', email: '', empresa: '' };
      this.mostrarNuevoCliente = false;
    });
  }

  guardar(): void {
    const p = this.proyecto;
    if (!p.nombre || !p.cliente || !p.fecha_limite) {
      this.error = 'Completa el nombre, el cliente y la fecha límite.';
      return;
    }
    if (p.fecha_limite < p.fecha_inicio) {
      this.error = 'La fecha límite no puede ser anterior a la de inicio.';
      return;
    }
    this.api.crearProyecto(p).subscribe({
      next: (creado) => this.router.navigate(['/proyectos', creado.id]),
      error: () => (this.error = 'No se pudo guardar. Revisa los datos.'),
    });
  }
}
