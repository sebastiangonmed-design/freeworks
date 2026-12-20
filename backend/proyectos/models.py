from datetime import date

from django.db import models


class Cliente(models.Model):
    nombre = models.CharField(max_length=120)
    email = models.EmailField(blank=True)
    empresa = models.CharField(max_length=120, blank=True)

    def __str__(self):
        return self.nombre


class Proyecto(models.Model):
    class Estado(models.TextChoices):
        PENDIENTE = "PENDIENTE", "Pendiente"
        EN_PROGRESO = "EN_PROGRESO", "En progreso"
        FINALIZADO = "FINALIZADO", "Finalizado"
        ATRASADO = "ATRASADO", "Atrasado"

    class Prioridad(models.TextChoices):
        ALTA = "ALTA", "Alta"
        MEDIA = "MEDIA", "Media"
        BAJA = "BAJA", "Baja"

    nombre = models.CharField(max_length=150)
    descripcion = models.TextField(blank=True)
    cliente = models.ForeignKey(Cliente, on_delete=models.CASCADE, related_name="proyectos")
    estado = models.CharField(max_length=20, choices=Estado.choices, default=Estado.PENDIENTE)
    prioridad = models.CharField(max_length=10, choices=Prioridad.choices, default=Prioridad.MEDIA)
    fecha_inicio = models.DateField(default=date.today)
    fecha_limite = models.DateField()
    creado = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["fecha_limite"]

    def __str__(self):
        return self.nombre

    @property
    def progreso(self):
        """Porcentaje de entregables marcados como entregados (0-100)."""
        entregables = list(self.entregables.all())
        if not entregables:
            return 0
        entregados = sum(1 for e in entregables if e.entregado)
        return round(entregados * 100 / len(entregables))

    @property
    def esta_atrasado(self):
        return self.estado != self.Estado.FINALIZADO and self.fecha_limite < date.today()


def actualizar_atrasados():
    """Marca como ATRASADO todo proyecto vencido que no esté finalizado."""
    Proyecto.objects.filter(fecha_limite__lt=date.today()).exclude(
        estado__in=[Proyecto.Estado.FINALIZADO, Proyecto.Estado.ATRASADO]
    ).update(estado=Proyecto.Estado.ATRASADO)


class Entregable(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name="entregables")
    titulo = models.CharField(max_length=150)
    descripcion = models.TextField(blank=True)
    fecha_entrega = models.DateField()
    archivo_simulado = models.CharField(
        max_length=200, blank=True, help_text="Nombre de archivo simulado, ej: informe.pdf"
    )
    entregado = models.BooleanField(default=False)

    class Meta:
        ordering = ["fecha_entrega"]

    def __str__(self):
        return self.titulo

    @property
    def esta_atrasado(self):
        return not self.entregado and self.fecha_entrega < date.today()


class Comentario(models.Model):
    proyecto = models.ForeignKey(Proyecto, on_delete=models.CASCADE, related_name="comentarios")
    autor = models.CharField(max_length=120)
    texto = models.TextField()
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-fecha"]

    def __str__(self):
        return f"{self.autor}: {self.texto[:30]}"