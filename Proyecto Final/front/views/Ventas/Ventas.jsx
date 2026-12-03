// VISTA: solo dibuja la pantalla Ventas
import { useVentas } from "../../controladores/useVentas";
import { TIPOS_PAGO } from "../../models/ventaModel";
import "./Ventas.css";

const dinero = (n) =>
  Number(n).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

export default function Ventas() {
  const {
    productos, carrito, abierta, form, setForm, enviando, error, aviso, total,
    cantidadDe, cambiarCantidad, normalizarCantidad, agregar, quitar,
    abrir, cerrar, formCompleto, confirmarPago,
  } = useVentas();

  return (
    <section className="ventas">
      <h2 className="ventas__titulo">Ventas</h2>
      {aviso && <p className="ventas__aviso">{aviso}</p>}

      <div className="ventas__layout">
        {/* ============ IZQUIERDA: productos ============ */}
        <div className="ventas__productos">
          <h3>Productos</h3>
          {productos.length === 0 && <p className="vacio">No hay productos para mostrar.</p>}
          <ul className="lista">
            {productos.map((p) => (
              <li key={p.id} className="producto">
                <div className="producto__info">
                  <strong>{p.nombre}</strong>
                  <span>{dinero(p.precio)}</span>
                </div>
                <input
                  className="producto__cantidad"
                  type="number"
                  min="1"
                  value={cantidadDe(p.id)}
                  onChange={(e) => cambiarCantidad(p.id, e.target.value)}
                  onBlur={() => normalizarCantidad(p.id)}
                  aria-label={`Cantidad de ${p.nombre}`}
                />
                <button className="btn btn--agregar" onClick={() => agregar(p)}>
                  Agregar
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* ============ DERECHA: selección ============ */}
        <aside className="ventas__carrito">
          <h3>Tu selección</h3>
          {carrito.length === 0 ? (
            <p className="vacio">Agrega productos desde la lista de la izquierda.</p>
          ) : (
            <ul className="lista">
              {carrito.map((i) => (
                <li key={i.id} className="item">
                  <div className="item__info">
                    <strong>{i.nombre}</strong>
                    <span>
                      {i.cantidad} × {dinero(i.precio)}
                    </span>
                  </div>
                  <span className="item__subtotal">{dinero(i.precio * i.cantidad)}</span>
                  <button
                    className="btn btn--quitar"
                    onClick={() => quitar(i.id)}
                    aria-label={`Quitar ${i.nombre}`}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="carrito__total">
            <span>Total</span>
            <strong>{dinero(total)}</strong>
          </div>
          <button className="btn btn--comprar" onClick={abrir} disabled={carrito.length === 0}>
            Comprar
          </button>
        </aside>
      </div>

      {/* ============ VENTANA DE PAGO ============ */}
      {abierta && (
        <div className="modal" onClick={() => !enviando && cerrar()}>
          <div
            className="modal__caja"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-pago"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="titulo-pago">Datos de la compra</h3>

            <label>
              Nombre
              <input
                type="text"
                value={form.cliente}
                onChange={(e) => setForm({ ...form, cliente: e.target.value })}
                autoFocus
              />
            </label>

            <label>
              Tipo de pago
              <select
                value={form.tipo_pago}
                onChange={(e) => setForm({ ...form, tipo_pago: e.target.value })}
              >
                <option value="">Selecciona uno</option>
                {TIPOS_PAGO.map((t) => (
                  <option key={t.valor} value={t.valor}>
                    {t.texto}
                  </option>
                ))}
              </select>
            </label>


            <p className="modal__total">
              Total a pagar: <strong>{dinero(total)}</strong>
            </p>

            {error && <p className="modal__error">{error}</p>}

            <div className="modal__acciones">
              <button className="btn btn--cancelar" onClick={cerrar} disabled={enviando}>
                Cancelar
              </button>
              <button
                className="btn btn--confirmar"
                onClick={confirmarPago}
                disabled={!formCompleto || enviando}
              >
                {enviando ? "Procesando…" : "Confirmar pago"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}