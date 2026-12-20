import { Routes } from '@angular/router';

import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProyectoDetalleComponent } from './pages/proyecto-detalle/proyecto-detalle.component';
import { ProyectoFormComponent } from './pages/proyecto-form/proyecto-form.component';
import { ProyectosComponent } from './pages/proyectos/proyectos.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'FreeWorks | Tablero' },
  { path: 'proyectos', component: ProyectosComponent, title: 'FreeWorks | Proyectos' },
  { path: 'proyectos/nuevo', component: ProyectoFormComponent, title: 'FreeWorks | Nuevo proyecto' },
  { path: 'proyectos/:id', component: ProyectoDetalleComponent, title: 'FreeWorks | Detalle' },
  { path: '**', redirectTo: '' },
];