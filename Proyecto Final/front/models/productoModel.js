// MODELO: datos, validaciones y peticiones de productos
import { api } from './Api'

export const productoModel = api.productos

export const FORM_VACIO = { nombre: '', precio: '', stock: '0' }

// Devuelve un objeto con los errores por cada campo o {} si todo está bien
export function validarCampos(f) {
  const errores = {}
  const letras = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ'
  const nombre = f.nombre.trim()

  if (!nombre) {
    errores.nombre = 'Escribe el nombre del producto.'
  } else if (!new RegExp(`^[${letras}0-9 .,()-]+$`).test(nombre) || !new RegExp(`[${letras}]`).test(nombre)) {
    errores.nombre = 'El nombre solo puede tener letras, números, espacios y . , - ( ), y al menos una letra.'
  }

  const precio = Number(f.precio)
  if (!f.precio || Number.isNaN(precio) || precio <= 0) {
    errores.precio = 'El precio debe ser mayor que cero.'
  }

  const stock = Number(f.stock)
  if (f.stock === '' || Number.isNaN(stock) || !Number.isInteger(stock) || stock < 0) {
    errores.stock = 'La existencia no puede ser menor que 0.'
  }

  return errores
}
