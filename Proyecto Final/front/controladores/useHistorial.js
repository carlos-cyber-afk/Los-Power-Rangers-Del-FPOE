// CONTROLADOR: carga, búsqueda y totales del historial
import { useEffect, useMemo, useState } from "react";
import { historialModel } from "../models/historialModel";

export function useHistorial() {
  const [ventas, setVentas] = useState([]);
  const [detalles, setDetalles] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [abierta, setAbierta] = useState(null);

  const cargar = async () => {
    setCargando(true);
    setError("");
    try {
      const [v, d, p] = await historialModel.cargarTodo();
      setVentas(v);
      setDetalles(d);
      setProductos(p);
    } catch (e) {
      setError(`No se pudo cargar el historial. ${e.message}`);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const nombreProducto = useMemo(() => {
    const mapa = {};
    productos.forEach((p) => (mapa[p.id] = p.nombre));
    return mapa;
  }, [productos]);

  const detallesPorVenta = useMemo(() => {
    const mapa = {};
    detalles.forEach((d) => {
      (mapa[d.venta] ??= []).push(d);
    });
    return mapa;
  }, [detalles]);

  const totalDe = (idVenta) =>
    (detallesPorVenta[idVenta] ?? []).reduce(
      (suma, d) => suma + (Number(d.cantidad) || 0) * (Number(d.precio_unitario) || 0),
      0
    );

  const visibles = ventas.filter((v) =>
    v.cliente.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  return {
    cargando, error, busqueda, setBusqueda, abierta, setAbierta, ventas,
    visibles, cargar, nombreProducto, detallesPorVenta, totalDe,
  };
}
