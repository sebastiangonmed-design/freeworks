import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ApiService } from '../../services/api.service';
import { Aviso, ESTADOS, Estado, Proyecto, Resumen } from '../../models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);

  resumen?: Resumen;
  proyectos: Proyecto[] = [];
  avisos: Aviso[] = [];
  estados = ESTADOS;

  ngOnInit(): void {
    this.api.getResumen().subscribe((r) => (this.resumen = r));
    this.api.getProyectos().subscribe((p) => (this.proyectos = p));
    this.api.getNotificaciones().subscribe((n) => (this.avisos = n.avisos));
  }

  delEstado(estado: Estado): Proyecto[] {
    return this.proyectos.filter((p) => p.estado === estado);
  }

  porcentaje(estado: Estado): number {
    if (!this.resumen || this.resumen.total === 0) return 0;
    return Math.round((this.resumen.por_estado[estado] * 100) / this.resumen.total);
  }
}
