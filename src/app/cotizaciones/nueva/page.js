'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import ChatCotizador from '@/components/ChatCotizador'
import CotizacionTable from '@/components/CotizacionTable'

export default function NuevaCotizacionPage() {
  const [items, setItems] = useState([])
  const [notas, setNotas] = useState('')
  const [clientes, setClientes] = useState([])
  const [clienteId, setClienteId] = useState('')
  const [nuevoCliente, setNuevoCliente] = useState({ nombre: '', rut: '', email: '', telefono: '', direccion: '', comuna: '' })
  const [mostrarNuevoCliente, setMostrarNuevoCliente] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      const { data } = await supabase.from('clientes').select('*').order('nombre')
      setClientes(data || [])
    }
    init()
  }, [])

  const onItemsGenerados = (nuevosItems, notasIA) => {
    setItems(nuevosItems)
    if (notasIA) setNotas(notasIA)
  }

  const handleUpdateItem = (index, item) => {
    const updated = [...items]
    updated[index] = item
    setItems(updated)
  }

  const handleDeleteItem = (index) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const agregarItemManual = () => {
    setItems([...items, { item: '', descripcion: '', cantidad: 1, unidad: 'un', precio_unitario: 0, subtotal: 0 }])
  }

  const guardarCotizacion = async () => {
    if (items.length === 0) {
      alert('Agrega al menos un item a la cotización')
      return
    }

    setGuardando(true)
    try {
      let clienteFinalId = clienteId

      // Crear nuevo cliente si es necesario
      if (mostrarNuevoCliente && nuevoCliente.nombre) {
        const { data: cli, error: errCli } = await supabase
          .from('clientes')
          .insert(nuevoCliente)
          .select()
          .single()

        if (errCli) throw errCli
        clienteFinalId = cli.id
      }

      const montoNeto = items.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0)
      const iva = Math.round(montoNeto * 0.19)
      const montoTotal = montoNeto + iva

      // Crear cotización
      const { data: cotizacion, error: errCot } = await supabase
        .from('cotizaciones')
        .insert({
          cliente_id: clienteFinalId || null,
          monto_neto: montoNeto,
          iva,
          monto_total: montoTotal,
          notas,
          estado: 'borrador',
        })
        .select()
        .single()

      if (errCot) throw errCot

      // Insertar items
      const itemsDB = items.map((i) => ({
        cotizacion_id: cotizacion.id,
        item: i.item,
        descripcion: i.descripcion,
        cantidad: Number(i.cantidad),
        unidad: i.unidad,
        precio_unitario: Number(i.precio_unitario),
        subtotal: Number(i.subtotal),
      }))

      const { error: errItems } = await supabase
        .from('cotizacion_items')
        .insert(itemsDB)

      if (errItems) throw errItems

      router.push(`/cotizaciones/${cotizacion.id}`)
    } catch (err) {
      alert('Error al guardar: ' + err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Nueva Cotización</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chat IA */}
          <div>
            <ChatCotizador onItemsGenerados={onItemsGenerados} />
          </div>

          {/* Datos del cliente */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4">Datos del Cliente</h2>

              {!mostrarNuevoCliente ? (
                <div className="space-y-3">
                  <select
                    value={clienteId}
                    onChange={(e) => setClienteId(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                  >
                    <option value="">Seleccionar cliente existente...</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombre} - {c.rut}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setMostrarNuevoCliente(true)}
                    className="text-primary-700 hover:text-primary-500 text-sm font-medium"
                  >
                    + Crear nuevo cliente
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text" placeholder="Nombre *"
                      value={nuevoCliente.nombre}
                      onChange={(e) => setNuevoCliente({ ...nuevoCliente, nombre: e.target.value })}
                      className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <input
                      type="text" placeholder="RUT"
                      value={nuevoCliente.rut}
                      onChange={(e) => setNuevoCliente({ ...nuevoCliente, rut: e.target.value })}
                      className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <input
                      type="email" placeholder="Email"
                      value={nuevoCliente.email}
                      onChange={(e) => setNuevoCliente({ ...nuevoCliente, email: e.target.value })}
                      className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <input
                      type="text" placeholder="Teléfono"
                      value={nuevoCliente.telefono}
                      onChange={(e) => setNuevoCliente({ ...nuevoCliente, telefono: e.target.value })}
                      className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <input
                      type="text" placeholder="Dirección"
                      value={nuevoCliente.direccion}
                      onChange={(e) => setNuevoCliente({ ...nuevoCliente, direccion: e.target.value })}
                      className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <input
                      type="text" placeholder="Comuna"
                      value={nuevoCliente.comuna}
                      onChange={(e) => setNuevoCliente({ ...nuevoCliente, comuna: e.target.value })}
                      className="px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                  </div>
                  <button
                    onClick={() => { setMostrarNuevoCliente(false); setNuevoCliente({ nombre: '', rut: '', email: '', telefono: '', direccion: '', comuna: '' }) }}
                    className="text-gray-500 hover:text-gray-700 text-sm"
                  >
                    Cancelar - Seleccionar existente
                  </button>
                </div>
              )}
            </div>

            {/* Notas */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-3">Notas</h2>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                placeholder="Observaciones adicionales..."
              />
            </div>
          </div>
        </div>

        {/* Tabla de items */}
        {items.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Items de la Cotización</h2>
              <button
                onClick={agregarItemManual}
                className="text-primary-700 hover:text-primary-500 text-sm font-medium flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Agregar item manual
              </button>
            </div>
            <CotizacionTable
              items={items}
              editable={true}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
            />

            <div className="mt-6 flex justify-end">
              <button
                onClick={guardarCotizacion}
                disabled={guardando}
                className="bg-primary-700 hover:bg-primary-600 text-white px-8 py-3 rounded-lg font-medium transition disabled:opacity-50 flex items-center gap-2"
              >
                {guardando ? 'Guardando...' : 'Guardar Cotización'}
              </button>
            </div>
          </div>
        )}

        {items.length === 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-md p-10 text-center text-gray-400">
            <p>Usa el chat para generar items automáticamente o</p>
            <button
              onClick={agregarItemManual}
              className="text-primary-700 hover:underline mt-2 font-medium"
            >
              agrega items manualmente
            </button>
          </div>
        )}
      </main>
    </>
  )
}
