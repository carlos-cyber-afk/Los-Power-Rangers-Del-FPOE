// VISTA: solo dibuja la pantalla Productos
import { useProductos } from '../../controladores/useProductos'
import './Productos.css'

const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 2,
})

function Productos() {
  const {
    productos, cargando, form, editando, aviso, guardando, erroresCampos,
    cambiarCampo, empezarEdicion, cancelar, guardar, alternarActivo, eliminar,
  } = useProductos()

  return (
    <main className="catalogo">
      <h1 className="catalogo-titulo">Productos</h1>

      {aviso && (
        <p className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === 'error' ? 'alert' : 'status'}>
          {aviso.texto}
        </p>
      )}

      <div className="catalogo-cuerpo">
        {/* Formulario */}
        <form className="tarjeta formulario" onSubmit={guardar} noValidate>
          <h2>{editando ? 'Editar producto' : 'Nuevo producto'}</h2>

          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            name="nombre"
            className={erroresCampos.nombre ? 'input-error' : ''}
            value={form.nombre}
            onChange={cambiarCampo}
            maxLength={100}
          />
          {erroresCampos.nombre && (
            <span className="mensaje-error-campo">{erroresCampos.nombre}</span>
          )}

          <label htmlFor="precio">Precio (COP)</label>
          <input
            id="precio"
            name="precio"
            type="number"
            min="0"
            step="0.01"
            className={erroresCampos.precio ? 'input-error' : ''}
            value={form.precio}
            onChange={cambiarCampo}
          />
          {erroresCampos.precio && (
            <span className="mensaje-error-campo">{erroresCampos.precio}</span>
          )}

          <label htmlFor="stock">Existencias</label>
          <input
            id="stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            className={erroresCampos.stock ? 'input-error' : ''}
            value={form.stock}
            onChange={cambiarCampo}
          />
          {erroresCampos.stock && (
            <span className="mensaje-error-campo">{erroresCampos.stock}</span>
          )}

          <div className="formulario-botones">
            <button className="btn btn-acento" type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear producto'}
            </button>
            {editando && (
              <button className="btn btn-claro" type="button" onClick={cancelar}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        {/* Tabla */}
        <div className="tarjeta tabla-caja">
          {cargando ? (
            <p className="vacio">Cargando productos…</p>
          ) : productos.length === 0 ? (
            <p className="vacio">Aún no hay productos. Crea el primero con el formulario.</p>
          ) : (
            <table className="tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th className="num">Precio</th>
                  <th className="num">Existencias</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id} className={editando?.id === p.id ? 'editando' : ''}>
                    <td>{p.nombre}</td>
                    <td className="num">{pesos.format(p.precio)}</td>
                    <td className="num">{p.stock}</td>
                    <td>
                      <span className={`etiqueta ${p.activo ? 'activo' : 'retirado'}`}>
                        {p.activo ? 'En venta' : 'Retirado'}
                      </span>
                    </td>
                    <td>
                      <div className="acciones">
                        <button className="enlace" onClick={() => empezarEdicion(p)}>Editar</button>
                        <button className="enlace" onClick={() => alternarActivo(p)}>
                          {p.activo ? 'Retirar' : 'Reactivar'}
                        </button>
                        <button className="enlace peligro" onClick={() => eliminar(p)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  )
}

export default Productos