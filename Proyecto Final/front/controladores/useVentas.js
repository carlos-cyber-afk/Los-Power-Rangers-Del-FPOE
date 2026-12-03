// CONTROLADOR: carrito y pago de la pantalla Ventas
import { useEffect, useMemo, useState } from "react";
import { ventaModel } from "../models/ventaModel";

export function useVentas() {
  const [productos, setProductos] = useState([]);
  const [cantidades, setCantidades] = useState({}); // { idProducto: cantidad a agregar }
  const [carrito, setCarrito] = useState([]); // [{ id, nombre, precio, cantidad }]
  const [abierta, setAbierta] = useState(false);
  const [form, setForm] = useState({ cliente: "", tipo_pago: "" });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    ventaModel
      .listarProductos()
      .then(setProductos)
      .catch(() => setAviso("No se pudieron cargar los productos."));
  }, []);

  /* Cerrar la ventana con Escape */
  useEffect(() => {
    if (!abierta) return;
    const alTeclear = (e) => e.key === "Escape" && !enviando && cerrar();
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierta, enviando]);

  const total = useMemo(
    () => carrito.reduce((s, i) => s + i.precio * i.cantidad, 0),
    [carrito]
  );

  const cantidadDe = (id) => cantidades[id] ?? "1";

  const cambiarCantidad = (id, valor) =>
    setCantidades((c) => ({ ...c, [id]: valor }));

  const normalizarCantidad = (id) =>
    setCantidades((c) => ({
      ...c,
      [id]: String(Math.max(1, parseInt(c[id], 10) || 1)),
    }));

  const agregar = (p) => {
    const cantidad = Math.max(1, parseInt(cantidadDe(p.id), 10) || 1);
    setAviso("");
    setCarrito((actual) => {
      const existe = actual.find((i) => i.id === p.id);
      if (existe) {
        return actual.map((i) =>
          i.id === p.id ? { ...i, cantidad: i.cantidad + cantidad } : i
        );
      }
      return [...actual, { id: p.id, nombre: p.nombre, precio: Number(p.precio), cantidad }];
    });
    setCantidades((c) => ({ ...c, [p.id]: "1" }));
  };

  const quitar = (id) => setCarrito((c) => c.filter((i) => i.id !== id));

  const abrir = () => {
    if (carrito.length === 0) return;
    setError("");
    setAbierta(true);
  };

  const cerrar = () => {
    setAbierta(false);
    setError("");
  };

  const formCompleto =
    carrito.length > 0 && form.cliente.trim() && form.tipo_pago;

  const confirmarPago = async () => {
    if (carrito.length === 0) {
      setError("Agrega al menos un producto para poder comprar.");
      return;
    }
    setEnviando(true);
    setError("");
    try {
      // 1) crear la venta
      let venta;
      try {
        venta = await ventaModel.crearVenta({
          cliente: form.cliente.trim(),
          metodo_pago: form.tipo_pago,
        });
      } catch (e) {
        throw new Error(`No se pudo crear la venta: ${e.message}`);
      }

      // 2) crear un detalle por cada producto del carrito
      for (const item of carrito) {
        try {
          await ventaModel.crearDetalle({
            venta: venta.id,
            producto: item.id,
            cantidad: item.cantidad,
            precio_unitario: item.precio,
          });
        } catch (e) {
          throw new Error(`Falló "${item.nombre}": ${e.message}`);
        }
      }

      // 3) todo salió bien: cerrar ventana y limpiar
      setCarrito([]);
      setForm({ cliente: "", tipo_pago: "" });
      setAbierta(false);
      setAviso("Pago confirmado. La venta quedó registrada.");
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return {
    productos, carrito, abierta, form, setForm, enviando, error, aviso, total,
    cantidadDe, cambiarCantidad, normalizarCantidad, agregar, quitar,
    abrir, cerrar, formCompleto, confirmarPago,
  };
}
