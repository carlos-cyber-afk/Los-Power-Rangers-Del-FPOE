// MODELO: datos y peticiones de ventas
import { api } from './Api'

export const TIPOS_PAGO = [
  { valor: "EFECTIVO", texto: "Efectivo" },
  { valor: "TRANSFERENCIA", texto: "Transferencia" },
  { valor: "TARJETA", texto: "Tarjeta" },
];
export const ventaModel = {
  listarProductos: () => api.productos.listar(),
  crearVenta: (venta) => api.ventas.crear(venta),
  crearDetalle: (detalle) => api.detalles.crear(detalle),
}
