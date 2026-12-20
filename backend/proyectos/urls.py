from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("clientes", views.ClienteViewSet)
router.register("proyectos", views.ProyectoViewSet, basename="proyecto")
router.register("entregables", views.EntregableViewSet)
router.register("comentarios", views.ComentarioViewSet)

urlpatterns = [
    path("notificaciones/", views.notificaciones),
    path("", include(router.urls)),
]