import os
import sys
from django.apps import AppConfig


class ElCafetalConfig(AppConfig):
    name = "el_cafetal"


    def ready(self):

        if len (sys.argv) < 2 or sys.argv[1] != "runserver":
            return

        if "--noreload" not in sys.argv and os.environ.get("RUN_MAIN") != "true":
            return

        from .respaldo import iniciar_hilo_respaldo

        iniciar_hilo_respaldo()