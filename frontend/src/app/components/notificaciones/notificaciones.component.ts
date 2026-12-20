import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ApiService } from '../../services/api.service';
import { Aviso } from '../../models';

@Component({
  selector: 'app-notificaciones',
  imports: [RouterLink],
  templateUrl: './notificaciones.component.html',
  styleUrl: './notificaciones.component.css',
})
export class NotificacionesComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private intervalo?: ReturnType<typeof setInterval>;

  avisos: Aviso[] = [];
  abierto = false;

  ngOnInit(): void {
    this.cargar();
    this.intervalo = setInterval(() => this.cargar(), 60000); // revisa cada minuto
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalo);
  }

  cargar(): void {
    this.api.getNotificaciones().subscribe((r) => (this.avisos = r.avisos));
  }

  alternar(): void {
    this.abierto = !this.abierto;
    if (this.abierto) this.cargar();
  }
}
