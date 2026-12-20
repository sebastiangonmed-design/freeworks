from datetime import date

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response

from .models import Cliente, Comentario, Entregable, Proyecto, actualizar_atrasados
from .serializers import (
    ClienteSerializer,
    ComentarioSerializer,
    EntregableSerializer,
    ProyectoDetalleSerializer,
    ProyectoSerializer,
)


class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all().order_by("nombre")
    serializer_class = ClienteSerializer


class ProyectoViewSet(viewsets.ModelViewSet):
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["cliente", "estado", "prioridad"]
    search_fields = ["nombre", "entregables__titulo"]  # ?search=texto
    ordering_fields = ["fecha_limite", "prioridad", "nombre"]

    def get_queryset(self):
        actualizar_atrasados()
        return Proyecto.objects.select_related("cliente").prefetch_related(
            "entregables", "comentarios"
        )

    def get_serializer_class(self):
        if self.action in ("retrieve", "cambiar_estado"):
            return ProyectoDetalleSerializer
        return ProyectoSerializer

    @action(detail=False, methods=["get"])
    def resumen(self, request):
        """Datos para el tablero: totales por estado y prioridad, y progreso promedio."""
        proyectos = list(self.get_queryset())
        total = len(proyectos)
        por_estado = {valor: 0 for valor in Proyecto.Estado.values}
        por_prioridad = {valor: 0 for valor in Proyecto.Prioridad.values}
        for p in proyectos:
            por_estado[p.estado] += 1
            por_prioridad[p.prioridad] += 1
        promedio = round(sum(p.progreso for p in proyectos) / total) if total else 0
        return Response(
            {
                "total": total,
                "por_estado": por_estado,
                "por_prioridad": por_prioridad,
                "progreso_promedio": promedio,
            }
        )

    @action(detail=True, methods=["patch"], url_path="cambiar-estado")
    def cambiar_estado(self, request, pk=None):
        """Cambio manual del estado: PATCH {"estado": "EN_PROGRESO"}."""
        proyecto = self.get_object()
        nuevo = request.data.get("estado")
        if nuevo not in Proyecto.Estado.values:
            return Response({"error": "Estado no válido"}, status=status.HTTP_400_BAD_REQUEST)
        proyecto.estado = nuevo
        proyecto.save()
        return Response(ProyectoDetalleSerializer(proyecto).data)


class EntregableViewSet(viewsets.ModelViewSet):
    queryset = Entregable.objects.select_related("proyecto")
    serializer_class = EntregableSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ["proyecto", "entregado"]
    search_fields = ["titulo"]


class ComentarioViewSet(viewsets.ModelViewSet):
    queryset = Comentario.objects.all()
    serializer_class = ComentarioSerializer
    filterset_fields = ["proyecto"]


@api_view(["GET"])
def notificaciones(request):
    """Avisos de proyectos y entregables vencidos."""
    actualizar_atrasados()
    hoy = date.today()
    avisos = []

    vencidos = Proyecto.objects.filter(fecha_limite__lt=hoy).exclude(
        estado=Proyecto.Estado.FINALIZADO
    ).select_related("cliente")
    for p in vencidos:
        dias = (hoy - p.fecha_limite).days
        avisos.append({
            "tipo": "proyecto",
            "proyecto_id": p.id,
            "mensaje": f'El proyecto "{p.nombre}" ({p.cliente.nombre}) está atrasado {dias} día(s).',
            "fecha": p.fecha_limite,
        })

    entregables = Entregable.objects.filter(
        entregado=False, fecha_entrega__lt=hoy
    ).select_related("proyecto")
    for e in entregables:
        dias = (hoy - e.fecha_entrega).days
        avisos.append({
            "tipo": "entregable",
            "proyecto_id": e.proyecto_id,
            "mensaje": f'El entregable "{e.titulo}" de "{e.proyecto.nombre}" venció hace {dias} día(s).',
            "fecha": e.fecha_entrega,
        })

    return Response({"total": len(avisos), "avisos": avisos})