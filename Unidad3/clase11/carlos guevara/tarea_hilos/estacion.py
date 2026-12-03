import csv
import os
import threading
from datetime import datetime

from servidor_clima import CIUDADES, ServidorCaido, consultar_clima

INTERVALO_SEGUNDOS = 10

candado = threading.Lock()
contadores = {'lecturas': 0, 'fallas': 0}


def registrar(lectura, origen):
    """Guarda la lectura en el CSV del día y la cuenta."""
    with candado:
        os.makedirs('lecturas', exist_ok=True)
        ruta = f'lecturas/lecturas_{datetime.now():%Y%m%d}.csv'
        nuevo = not os.path.exists(ruta)
        with open(ruta, 'a', newline='', encoding='utf-8') as archivo:
            escritor = csv.writer(archivo)
            if nuevo:
                escritor.writerow(['hora', 'ciudad', 'temperatura', 'humedad', 'origen'])
            escritor.writerow([lectura['hora'], lectura['ciudad'],
                               lectura['temperatura'], lectura['humedad'], origen])
        contadores['lecturas'] += 1


def consultar(ciudad, prefijo, origen):
    # La consulta (lenta) va fuera del candado para no frenar a los otros hilos
    try:
        lectura = consultar_clima(ciudad)
    except ServidorCaido as error:
        with candado:
            contadores['fallas'] += 1
        print(f'[{prefijo}] FALLA: {error}')
        return
    registrar(lectura, origen)
    print(f"[{prefijo}] {lectura['hora']} {lectura['ciudad']}: "
          f"{lectura['temperatura']} °C, {lectura['humedad']} %")


class HiloMonitor(threading.Thread):

    def __init__(self, evento_parar):
        super().__init__(daemon=True)
        self.evento_parar = evento_parar

    def run(self):
        indice = 0
        while not self.evento_parar.is_set():
            consultar(CIUDADES[indice], 'monitor', 'automática')
            indice = (indice + 1) % len(CIUDADES)
            self.evento_parar.wait(INTERVALO_SEGUNDOS)
        print('[monitor] Hilo detenido.')


def main():
    print('Estación del clima. Ciudades:', ', '.join(CIUDADES))
    print('Escriba una ciudad para consultarla ya, "estado" para ver los contadores o "salir".')

    evento_parar = threading.Event()
    monitor = HiloMonitor(evento_parar)
    monitor.start()

    while True:
        comando = input('> ').strip()
        if comando == 'salir':
            break
        elif comando == 'estado':
            with candado:
                print(f"Lecturas: {contadores['lecturas']} · Fallas: {contadores['fallas']}")
        elif comando in CIUDADES:
            print(f'[manual] Consultando {comando}…')
            threading.Thread(target=consultar, args=(comando, 'manual', 'manual'),
                             daemon=True).start()
        else:
            print('Comando no reconocido.')

    evento_parar.set()
    monitor.join(timeout=2)
    print('Programa terminado.')


if __name__ == '__main__':
    main()