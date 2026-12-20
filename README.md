# FreeWorks – Panel de control para freelancers (MVP)

Panel web para que trabajadores autónomos gestionen sus proyectos, entregables y comentarios de clientes.
Desarrollado con **Angular 19** (frontend), **Django 5 + Django REST Framework** (backend) y **Docker**.

## Integrantes
- Sebastián González Medina

## Funcionalidades
- Listado de proyectos activos, entregados y pendientes.
- Entregables con fecha, descripción y archivo simulado.
- Cálculo de progreso (% de entregables entregados).
- Estados: Pendiente, En progreso, Finalizado y Atrasado (automático al vencer la fecha límite).
- Registro y visualización de comentarios del cliente.
- Cambio manual del estado del proyecto.
- Tablero con indicadores, distribución por estado y columnas por estado.
- Filtros por cliente, estado y prioridad.
- Búsqueda por nombre de proyecto o de entregable.
- Notificaciones de proyectos y entregables atrasados.

## Estructura
```
backend/    API REST Django (app "proyectos")
frontend/   Aplicación Angular
docker-compose.yml
```

## Ejecución con Docker (recomendado)
Requisitos: Docker Desktop.
```bash
git clone https://github.com/sebastiangonmed-design/freeworks.git
cd freeworks
docker compose up --build
```
- Panel: http://localhost:4200
- API: http://localhost:8000/api/

Se cargan datos de ejemplo automáticamente. Para reiniciar la base: `docker compose down -v`.

## Ejecución local (sin Docker)
Requisitos: Python 3.12 y Node.js 20+.

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\Activate.ps1   |   Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py cargar_datos
python manage.py runserver
```
API disponible en http://localhost:8000/api/

### Frontend (en otra terminal)
```bash
cd frontend
npm install
npm start
```
Panel disponible en http://localhost:4200 (el proxy envía `/api` a Django).

## Endpoints principales
| Método | Ruta | Descripción |
|---|---|---|
| GET | /api/proyectos/?estado=&cliente=&prioridad=&search= | Listar, filtrar y buscar |
| GET | /api/proyectos/{id}/ | Detalle con entregables y comentarios |
| PATCH | /api/proyectos/{id}/cambiar-estado/ | Cambio manual de estado |
| GET | /api/proyectos/resumen/ | Datos del tablero |
| POST/PATCH | /api/entregables/ | Crear o marcar entregables |
| POST | /api/comentarios/ | Registrar comentario |
| GET | /api/notificaciones/ | Avisos de atraso |

## Flujo de trabajo Git
Se trabajó con ramas `feature/*` integradas a `main` mediante Pull Requests:
`feature/backend-setup`, `feature/backend-api`, `feature/frontend-setup`, `feature/frontend-dashboard`,
`feature/frontend-proyectos`, `feature/frontend-estilos`, `feature/docker`, `feature/docs`.
