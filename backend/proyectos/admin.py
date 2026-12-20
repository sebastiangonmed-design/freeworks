from django.contrib import admin

from .models import Cliente, Comentario, Entregable, Proyecto

admin.site.register([Cliente, Proyecto, Entregable, Comentario])