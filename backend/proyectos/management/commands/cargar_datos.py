from datetime import date, timedelta

from django.core.management.base import BaseCommand

from proyectos.models import Cliente, Comentario, Entregable, Proyecto


class Command(BaseCommand):
    help = "Carga datos de ejemplo para FreeWorks"

    def handle(self, *args, **options):
        if Proyecto.objects.exists():
            self.stdout.write("Ya existen datos; no se cargó nada.")
            return

        hoy = date.today()
        d = lambda dias: hoy + timedelta(days=dias)

        andes = Cliente.objects.create(nombre="Andes Retail", email="contacto@andesretail.cl", empresa="Andes Retail SpA")
        cafe = Cliente.objects.create(nombre="Café Austral", email="hola@cafeaustral.cl", empresa="Café Austral Ltda.")
        edu = Cliente.objects.create(nombre="EduLab", email="equipo@edulab.cl", empresa="EduLab")

        tienda = Proyecto.objects.create(
            nombre="Tienda online Andes", descripcion="E-commerce con carrito y pagos",
            cliente=andes, estado="EN_PROGRESO", prioridad="ALTA",
            fecha_inicio=d(-30), fecha_limite=d(20),
        )
        marca = Proyecto.objects.create(
            nombre="Identidad de marca Café Austral", descripcion="Logo, paleta y manual de marca",
            cliente=cafe, estado="FINALIZADO", prioridad="MEDIA",
            fecha_inicio=d(-60), fecha_limite=d(-10),
        )
        reservas = Proyecto.objects.create(
            nombre="App de reservas EduLab", descripcion="App web para reservar salas",
            cliente=edu, estado="EN_PROGRESO", prioridad="ALTA",
            fecha_inicio=d(-45), fecha_limite=d(-3),  # vencido: quedará Atrasado
        )
        landing = Proyecto.objects.create(
            nombre="Landing campaña invierno", descripcion="Página de campaña",
            cliente=andes, estado="PENDIENTE", prioridad="BAJA",
            fecha_inicio=d(5), fecha_limite=d(40),
        )

        Entregable.objects.bulk_create([
            Entregable(proyecto=tienda, titulo="Maqueta de la tienda", fecha_entrega=d(-20), archivo_simulado="maqueta_v1.fig", entregado=True),
            Entregable(proyecto=tienda, titulo="Catálogo de productos", fecha_entrega=d(-5), archivo_simulado="catalogo.zip", entregado=True),
            Entregable(proyecto=tienda, titulo="Carrito y pagos", fecha_entrega=d(10), archivo_simulado="carrito_release.zip"),
            Entregable(proyecto=tienda, titulo="Pruebas finales", fecha_entrega=d(18), archivo_simulado="informe_pruebas.pdf"),
            Entregable(proyecto=marca, titulo="Propuestas de logo", fecha_entrega=d(-40), archivo_simulado="logos.pdf", entregado=True),
            Entregable(proyecto=marca, titulo="Paleta de colores", fecha_entrega=d(-25), archivo_simulado="paleta.png", entregado=True),
            Entregable(proyecto=marca, titulo="Manual de marca", fecha_entrega=d(-12), archivo_simulado="manual_marca.pdf", entregado=True),
            Entregable(proyecto=reservas, titulo="Diseño de interfaz", fecha_entrega=d(-30), archivo_simulado="ui_reservas.fig", entregado=True),
            Entregable(proyecto=reservas, titulo="API de reservas", fecha_entrega=d(-5), archivo_simulado="api_reservas.zip"),
            Entregable(proyecto=reservas, titulo="Versión móvil", fecha_entrega=d(5), archivo_simulado="app_movil.apk"),
            Entregable(proyecto=landing, titulo="Brief creativo", fecha_entrega=d(10), archivo_simulado="brief.docx"),
        ])

        Comentario.objects.create(proyecto=tienda, autor="Andes Retail", texto="Me gustó la maqueta; falta aplicar el color corporativo.")
        Comentario.objects.create(proyecto=marca, autor="Café Austral", texto="Excelente trabajo, quedamos muy conformes.")
        Comentario.objects.create(proyecto=reservas, autor="EduLab", texto="¿Cuándo tendremos la API lista?")

        self.stdout.write(self.style.SUCCESS("Datos de ejemplo cargados."))