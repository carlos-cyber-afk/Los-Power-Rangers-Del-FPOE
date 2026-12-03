// CONTROLADOR: decide qué pantalla se muestra
import { useState } from 'react'
import { VISTA_INICIAL } from '../models/navegacionModel'

export function useNavegacion() {
  const [vista, setVista] = useState(VISTA_INICIAL)

  // Para los enlaces del menú: evita que recarguen la página
  function ir(e, destino) {
    e.preventDefault()
    setVista(destino)
  }

  // Para los botones
  function irA(destino) {
    setVista(destino)
  }

  return { vista, ir, irA }
}