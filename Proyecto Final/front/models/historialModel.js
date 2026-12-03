// MODELO: datos y peticiones del historial
import { api } from "./Api";

export const METODOS = {
  EFECTIVO: "Efectivo",
  TRANSFERENCIA: "Transferencia",
  TARJETA: "Tarjeta",
};
export const historialModel = {
  // trae ventas, detalles y productos al mismo tiempo
  cargarTodo: () =>
    Promise.all([api.ventas.listar(), api.detalles.listarTodos(), api.productos.listar()]),
};
