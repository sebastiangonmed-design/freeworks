export type Estado = 'PENDIENTE' | 'EN_PROGRESO' | 'FINALIZADO' | 'ATRASADO';
export type Prioridad = 'ALTA' | 'MEDIA' | 'BAJA';

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  empresa: string;
}

export interface Entregable {
  id?: number;
  proyecto: number;
  titulo: string;
  descripcion: string;
  fecha_entrega: string;
  archivo_simulado: string;
  entregado: boolean;
  esta_atrasado?: boolean;
}

export interface Comentario {
  id?: number;
  proyecto: number;
  autor: string;
  texto: string;
  fecha?: string;
}

export interface Proyecto {
  id?: number;
  nombre: string;
  descripcion: string;
  cliente: number;
  cliente_nombre?: string;
  estado: Estado;
  estado_display?: string;
  prioridad: Prioridad;
  prioridad_display?: string;
  fecha_inicio: string;
  fecha_limite: string;
  progreso?: number;
  esta_atrasado?: boolean;
  total_entregables?: number;
  entregables?: Entregable[];
  comentarios?: Comentario[];
}

export interface Resumen {
  total: number;
  por_estado: Record<Estado, number>;
  por_prioridad: Record<Prioridad, number>;
  progreso_promedio: number;
}

export interface Aviso {
  tipo: 'proyecto' | 'entregable';
  proyecto_id: number;
  mensaje: string;
  fecha: string;
}

export const ESTADOS: { valor: Estado; etiqueta: string }[] = [
  { valor: 'PENDIENTE', etiqueta: 'Pendiente' },
  { valor: 'EN_PROGRESO', etiqueta: 'En progreso' },
  { valor: 'ATRASADO', etiqueta: 'Atrasado' },
  { valor: 'FINALIZADO', etiqueta: 'Finalizado' },
];

export const PRIORIDADES: { valor: Prioridad; etiqueta: string }[] = [
  { valor: 'ALTA', etiqueta: 'Alta' },
  { valor: 'MEDIA', etiqueta: 'Media' },
  { valor: 'BAJA', etiqueta: 'Baja' },
];