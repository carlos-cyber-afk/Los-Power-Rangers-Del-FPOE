// CONTROLADOR: estados y acciones de la pantalla Productos
import { useEffect, useState } from 'react'
import { productoModel, FORM_VACIO, validarCampos } from '../models/productoModel'

export function useProductos() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [form, setForm] = useState(FORM_VACIO)
  const [editando, setEditando] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)
  
  // Estado para controlar errores individuales por campo
  const [erroresCampos, setErroresCampos] = useState({})

  async function cargar() {
    try {
      setProductos(await productoModel.listar())
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function cambiarCampo(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
    // Si el campo tenía un error, lo limpia al editar
    if (erroresCampos[name]) {
      setErroresCampos({ ...erroresCampos, [name]: null })
    }
  }

  function empezarEdicion(producto) {
    setEditando(producto)
    setForm({ nombre: producto.nombre, precio: String(producto.precio), stock: String(producto.stock) })
    setErroresCampos({})
    setAviso(null)
  }

  function cancelar() {
    setEditando(null)
    setForm(FORM_VACIO)
    setErroresCampos({})
  }

  async function guardar(e) {
    e.preventDefault()
    setErroresCampos({})

    const errores = validarCampos(form)
    if (Object.keys(errores).length > 0) {
      setErroresCampos(errores)
      return
    }

    const datos = {
      nombre: form.nombre.trim(),
      precio: Number(form.precio).toFixed(2),
      stock: Number(form.stock),
    }

    setGuardando(true)
    setAviso(null)
    try {
      if (editando) {
        await productoModel.editar(editando.id, { ...datos, activo: editando.activo })
        setAviso({ tipo: 'ok', texto: 'Producto actualizado.' })
      } else {
        await productoModel.crear({ ...datos, activo: true })
        setAviso({ tipo: 'ok', texto: 'Producto creado.' })
      }
      cancelar()
      await cargar()
    } catch (err) {
      if (err.datos && typeof err.datos === 'object') {
        const erroresBackend = {}
        Object.entries(err.datos).forEach(([campo, msgs]) => {
          erroresBackend[campo] = Array.isArray(msgs) ? msgs.join(' ') : msgs
        })
        setErroresCampos(erroresBackend)
      } else {
        setAviso({ tipo: 'error', texto: err.message })
      }
    } finally {
      setGuardando(false)
    }
  }

  async function alternarActivo(producto) {
    setAviso(null)
    try {
      await productoModel.cambiarActivo(producto.id, !producto.activo)
      setAviso({ tipo: 'ok', texto: producto.activo ? 'Producto retirado de la venta.' : 'Producto reactivado.' })
      await cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    }
  }

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`)) return
    setAviso(null)
    try {
      await productoModel.eliminar(producto.id)
      if (editando?.id === producto.id) cancelar()
      setAviso({ tipo: 'ok', texto: 'Producto eliminado.' })
      await cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    }
  }

  return {
    productos, cargando, form, editando, aviso, guardando, erroresCampos,
    cambiarCampo, empezarEdicion, cancelar, guardar, alternarActivo, eliminar,
  }
}
