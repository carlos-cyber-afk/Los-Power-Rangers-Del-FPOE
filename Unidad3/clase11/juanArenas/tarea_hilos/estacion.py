import threading
import csv
from pathlib import Path
import time
from datetime import datetime
from servidor_clima import CIUDADES, consultar_clima, ServidorCaido
import servidor_clima
servidor_clima.PROBABILIDAD_FALLA = 0.5

intervalo_consulta = 10  # segundos
CARPETA_LECTURAS = Path('lecturas')
candado = threading.Lock()
contadores = {'lecturas': 0, 'fallas': 0}

def guardar_lectura(lectura):
    with candado:
        contadores['lecturas'] += 1
        CARPETA_LECTURAS.mkdir(exist_ok=True)
        archivo = CARPETA_LECTURAS / ('lecturas_' + datetime.now().strftime('%Y%m%d') + '.csv')
        nuevo = not archivo.exists()
        with open(archivo, 'a', newline='', encoding='utf-8') as destino:
            escritor = csv.DictWriter(destino, fieldnames=['hora', 'ciudad', 'temperatura', 'humedad', 'origen'])
            if nuevo:
                escritor.writeheader()
            escritor.writerow(lectura)

class HiloMonitor(threading.Thread):
    def __init__(self):
        super().__init__(daemon=True)
        self.evento_parar = threading.Event()

    def run(self):
        vueltas = 0
        while not self.evento_parar.is_set():
            print('vuelta:', vueltas)
            ciudades = CIUDADES[vueltas % len(CIUDADES)]
            vueltas += 1
            try:
                lectura = consultar_clima(ciudades)
            except ServidorCaido as error:
                with candado:
                    contadores['fallas'] += 1
                print(f"[monitor] FALLA: {error}")
            else:
                lectura['origen'] = 'automática'
                guardar_lectura(lectura)
                print(f"[monitor] {lectura['hora']} {lectura['ciudad']}: "
                      f"{lectura['temperatura']} °C, {lectura['humedad']} %")
            self.evento_parar.wait(intervalo_consulta)
        print(f"[monitor] Hilo detenido")

    def detener(self):
        self.evento_parar.set()


def consulta_manual(ciudad):
        try:
            lectura = consultar_clima(ciudad)
        except ServidorCaido as error:
            with candado:
                contadores['fallas'] += 1
            print(f"[manual] FALLA: {error}")
        else:
            lectura['origen'] = 'manual'
            guardar_lectura(lectura)
            print(f"[manual] {lectura['hora']} {lectura['ciudad']}: "
                  f"{lectura['temperatura']} °C, {lectura['humedad']} %")
            

print("Estación del clima. Ciudades: " + ", ".join(CIUDADES))
print('Escriba una ciudad para consultarla ya, "estado" para ver los contadores o "salir".')

monitor = HiloMonitor()
monitor.start()

while True:
    comando = input("> ").strip()

    if comando == "salir":
        break
    elif comando == "estado":
        with candado:
           print(f"Lecturas: {contadores['lecturas']} · Fallas: {contadores['fallas']}")
    elif comando in CIUDADES:
         print(f"[manual] Consultando {comando}…")
         hilo = threading.Thread(target=consulta_manual, args=(comando,), daemon=True)
         hilo.start()
    else:
        print("Comando no reconocido.")

monitor.detener()
monitor.join(timeout=2)
print("Programa terminado.")
