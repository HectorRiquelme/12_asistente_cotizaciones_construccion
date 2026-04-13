'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import CotizacionTable from '@/components/CotizacionTable'

export default function DetalleCotizacionPage() {
  const { id } = useParams()
  const [cotizacion, setCotizacion] = useState(null)
  const [items, setItems] = useState([])
  const [cliente, setCliente] = useState(null)
  const [editando, setEditando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [cargando, setCargando] = useState(true)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      cargarDatos()
    }
    init()
  }, [id])

  const cargarDatos = async () => {
    const { data: cot } = await supabase
      .from('cotizaciones')
      .select('*')
      .eq('id', id)
      .single()

    if (!cot) { router.push('/cotizaciones'); return }
    setCotizacion(cot)

    const { data: its } = await supabase
      .from('cotizacion_items')
      .select('*')
      .eq('cotizacion_id', id)

    setItems(its || [])

    if (cot.cliente_id) {
      const { data: cli } = await supabase
        .from('clientes')
        .select('*')
        .eq('id', cot.cliente_id)
        .single()
      setCliente(cli)
    }
    setCargando(false)
  }

  const handleUpdateItem = (index, item) => {
    const updated = [...items]
    updated[index] = item
    setItems(updated)
  }

  const handleDeleteItem = (index) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const guardarCambios = async () => {
    try {
      const montoNeto = items.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0)
      const iva = Math.round(montoNeto * 0.19)
      const montoTotal = montoNeto + iva

      await supabase.from('cotizaciones').update({
        monto_neto: montoNeto,
        iva,
        monto_total: montoTotal,
      }).eq('id', id)

      // Eliminar items anteriores e insertar nuevos
      await supabase.from('cotizacion_items').delete().eq('cotizacion_id', id)
      const itemsDB = items.map((i) => ({
        cotizacion_id: id,
        item: i.item,
        descripcion: i.descripcion,
        cantidad: Number(i.cantidad),
        unidad: i.unidad,
        precio_unitario: Number(i.precio_unitario),
        subtotal: Number(i.subtotal),
      }))
      await supabase.from('cotizacion_items').insert(itemsDB)

      setEditando(false)
      cargarDatos()
    } catch (err) {
      alert('Error al guardar: ' + err.message)
    }
  }

  const cambiarEstado = async (nuevoEstado) => {
    await supabase.from('cotizaciones').update({ estado: nuevoEstado }).eq('id', id)
    cargarDatos()
  }

  const enviarPorEmail = async () => {
    if (!cliente?.email) {
      alert('El cliente no tiene email registrado')
      return
    }
    setEnviando(true)
    try {
      const res = await fetch(`/api/cotizaciones/${id}/enviar`, { method: 'POST' })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al enviar')
      }
      alert('Cotización enviada por email exitosamente')
      cargarDatos()
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setEnviando(false)
    }
  }

  const descargarPDF = async () => {
    try {
      const res = await fetch(`/api/cotizaciones/${id}/pdf`)
      if (!res.ok) throw new Error('Error al generar PDF')
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cotizacion-${cotizacion.numero}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  const formatCLP = (n) => `$${Number(n || 0).toLocaleString('es-CL')}`

  const estadoColor = {
    borrador: 'bg-gray-100 text-gray-700',
    enviada: 'bg-blue-100 text-blue-700',
    aceptada: 'bg-green-100 text-green-700',
    rechazada: 'bg-red-100 text-red-700',
  }

  if (cargando) {
    return (
      <>
        <Navbar />
        <div className="text-center py-20 text-gray-400">Cargando...</div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/cotizaciones" className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Cotización N° {cotizacion.numero}</h1>
              <p className="text-gray-500">Fecha: {cotizacion.fecha}</p>
            </div>
            <span className={`px-4 py-1 rounded-full text-sm font-medium ${estadoColor[cotizacion.estado]}`}>
              {cotizacion.estado}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {cotizacion.estado === 'borrador' && (
              <>
                <button
                  onClick={() => editando ? guardarCambios() : setEditando(true)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  {editando ? 'Guardar Cambios' : 'Editar'}
                </button>
                <button
                  onClick={enviarPorEmail}
                  disabled={enviando}
                  className="bg-primary-700 hover:bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                >
                  {enviando ? 'Enviando...' : 'Enviar por Email'}
                </button>
              </>
            )}
            <button
              onClick={descargarPDF}
              className="bg-construccion-naranja hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              PDF
            </button>
          </div>
        </div>

        {/* Info cliente */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Datos del Cliente</h3>
            {cliente ? (
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-lg">{cliente.nombre}</p>
                <p className="text-gray-600">RUT: {cliente.rut || 'N/A'}</p>
                <p className="text-gray-600">{cliente.email || 'Sin email'}</p>
                <p className="text-gray-600">{cliente.telefono || 'Sin teléfono'}</p>
                <p className="text-gray-600">{cliente.direccion}, {cliente.comuna}</p>
              </div>
            ) : (
              <p className="text-gray-400 text-sm">Sin cliente asignado</p>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Resumen</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Neto:</span>
                <span>{formatCLP(cotizacion.monto_neto)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">IVA (19%):</span>
                <span>{formatCLP(cotizacion.iva)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-primary-800 border-t pt-2">
                <span>Total:</span>
                <span>{formatCLP(cotizacion.monto_total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Acciones de Estado</h3>
            <div className="space-y-2">
              {cotizacion.estado === 'borrador' && (
                <button
                  onClick={() => cambiarEstado('enviada')}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm transition"
                >
                  Marcar como Enviada
                </button>
              )}
              {cotizacion.estado === 'enviada' && (
                <>
                  <button
                    onClick={() => cambiarEstado('aceptada')}
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm transition"
                  >
                    Marcar como Aceptada
                  </button>
                  <button
                    onClick={() => cambiarEstado('rechazada')}
                    className="w-full bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm transition"
                  >
                    Marcar como Rechazada
                  </button>
                </>
              )}
              {(cotizacion.estado === 'aceptada' || cotizacion.estado === 'rechazada') && (
                <p className="text-sm text-gray-400 text-center">
                  Cotización {cotizacion.estado}
                </p>
              )}
            </div>

            {cotizacion.token_unico && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-gray-500 mb-1">Link público:</p>
                <p className="text-xs text-primary-700 break-all">
                  /cotizacion/{cotizacion.token_unico}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tabla de items */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4">Detalle de Items</h2>
          <CotizacionTable
            items={items}
            editable={editando}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
          />
        </div>

        {/* Notas */}
        {cotizacion.notas && (
          <div className="mt-6 bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Notas</h3>
            <p className="text-gray-700 text-sm">{cotizacion.notas}</p>
          </div>
        )}
      </main>
    </>
  )
}
