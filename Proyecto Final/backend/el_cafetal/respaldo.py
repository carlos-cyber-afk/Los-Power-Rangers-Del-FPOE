import logging
import os
import sqlite3
import threading
from pathlib import Path

from django.conf import settings

logger = logging.getLogger(__name__)

_detener = threading.Event()
_hilo = None


def _carpeta_respaldos() -> Path:
    carpeta = Path(settings.BASE_DIR) / "respaldos"
    carpeta.mkdir(exist_ok=True)
    return carpeta


def guardar_respaldo() -> Path:
    origen = Path(settings.DATABASES["default"]["NAME"])
    carpeta = _carpeta_respaldos()
    temporal = carpeta / "respaldo.tmp"
    destino = carpeta / "respaldo.sqlite3"

    con_origen = sqlite3.connect(origen)
    con_destino = sqlite3.connect(temporal)
    try:
        con_origen.backup(con_destino)
    except Exception:
        temporal.unlink(missing_ok=True)
        raise
    finally:
        con_destino.close()
        con_origen.close()

    os.replace(temporal, destino)
    logger.info("Respaldo actualizado: %s", destino)
    return destino


def _bucle(intervalo: int):
    while not _detener.wait(intervalo):
        try:
            guardar_respaldo()
        except Exception:
            logger.exception("Falló el respaldo automático")


def iniciar_hilo_respaldo():
    global _hilo
    if _hilo is not None and _hilo.is_alive():
        return
    intervalo = getattr(settings, "RESPALDO_INTERVALO_SEGUNDOS", 600)
    _detener.clear()
    _hilo = threading.Thread(
        target=_bucle,
        args=(intervalo,),
        name="respaldo-automatico",
        daemon=True,
    )
    _hilo.start()
    logger.info("Hilo de respaldo iniciado (cada %s s)", intervalo)