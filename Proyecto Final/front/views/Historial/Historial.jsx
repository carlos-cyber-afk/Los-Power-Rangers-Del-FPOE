// VISTA: solo dibuja la pantalla Historial
import { Fragment } from "react";
import { useHistorial } from "../../controladores/useHistorial";
import { METODOS } from "../../models/historialModel";
import "./Historial.css";

const dinero = (n) =>
  Number(n).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

const fechaLegible = (iso) =>
  new Date(iso).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function Historial() {
  const {
    cargando, error, busqueda, setBusqueda, abierta, setAbierta, ventas,
    visibles, cargar, nombreProducto, detallesPorVenta, totalDe,
  } = useHistorial();

  return (
    <section className="historial">
      <div className="historial__cabeza">
        <h2 className="historial__titulo">Historial de ventas</h2>
        <button className="hbtn" onClick={cargar} disabled={cargando}>
          {cargando ? "Cargando…" : "Actualizar"}
        </button>
      </div>

      <input
        className="historial__buscar"
        type="search"
        placeholder="Buscar por nombre del cliente"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        aria-label="Buscar por nombre del cliente"
      />

      {error && <p className="historial__error">{error}</p>}

      {!error && !cargando && visibles.length === 0 && (
        <p className="historial__vacio">
          {ventas.length === 0
            ? "Todavía no hay ventas registradas."
            : "Ninguna venta coincide con tu búsqueda."}
        </p>
      )}

      {visibles.length > 0 && (
        <div className="historial__tabla-caja">
          <table className="historial__tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Pago</th>
                <th className="num">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((v) => {
                const items = detallesPorVenta[v.id] ?? [];
                const estaAbierta = abierta === v.id;
                return (
                  <Fragment key={v.id}>
                    <tr>
                      <td>{fechaLegible(v.fecha)}</td>
                      <td>{v.cliente}</td>
                      <td>{METODOS[v.metodo_pago] ?? v.metodo_pago}</td>
                      <td className="num">{dinero(totalDe(v.id))}</td>
                      <td className="acciones">
                        <button
                          className="hbtn"
                          onClick={() => setAbierta(estaAbierta ? null : v.id)}
                          aria-expanded={estaAbierta}
                        >
                          {estaAbierta ? "Ocultar" : "Ver detalle"}
                        </button>
                      </td>
                    </tr>
                    {estaAbierta && (
                      <tr className="detalle-fila">
                        <td colSpan={5}>
                          {items.length === 0 ? (
                            <p className="historial__vacio">Esta venta no tiene productos.</p>
                          ) : (
                            <ul className="detalle-lista">
                              {items.map((d) => (
                                <li key={d.id}>
                                  <span>
                                    {nombreProducto[d.producto] ?? `Producto ${d.producto}`}
                                  </span>
                                  <span>
                                    {d.cantidad} × {dinero(d.precio_unitario)}
                                  </span>
                                  <strong>
                                    {dinero(Number(d.cantidad) * Number(d.precio_unitario))}
                                  </strong>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}