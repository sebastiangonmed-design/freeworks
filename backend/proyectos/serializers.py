from rest_framework import serializers

from .models import Cliente, Comentario, Entregable, Proyecto


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = "__all__"


class EntregableSerializer(serializers.ModelSerializer):
    esta_atrasado = serializers.BooleanField(read_only=True)

    class Meta:
        model = Entregable
        fields = "__all__"


class ComentarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = "__all__"


class ProyectoSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source="cliente.nombre", read_only=True)
    estado_display = serializers.CharField(source="get_estado_display", read_only=True)
    prioridad_display = serializers.CharField(source="get_prioridad_display", read_only=True)
    progreso = serializers.IntegerField(read_only=True)
    esta_atrasado = serializers.BooleanField(read_only=True)
    total_entregables = serializers.SerializerMethodField()

    class Meta:
        model = Proyecto
        fields = "__all__"

    def get_total_entregables(self, obj):
        return len(obj.entregables.all())


class ProyectoDetalleSerializer(ProyectoSerializer):
    entregables = EntregableSerializer(many=True, read_only=True)
    comentarios = ComentarioSerializer(many=True, read_only=True)