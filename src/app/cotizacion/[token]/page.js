'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import CotizacionTable from '@/components/CotizacionTable'

export default function CotizacionPublicaPage() {
  const { token } = useParams()
  const [cotizacion, setCotizacion] = useState(null)
  const [items, setItems] = useState([])
  const [cliente, setCliente] = useState(null)
  const [respondiendo, setRespondiendo] = useState(false)
  const [respuesta, setRespuesta] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const supabase = getSupabase()

  useEffect(() => {
    cargarCotizacion()
  }, [token])

  const cargarCotizacion = async () => {
    try {
      const { data: cot, error: errCot } = await supabase
        .from('cotizaciones')
        .select('*')
        .eq('token_unico', token)
        .single()

      if (errCot || !cot) {
        setError('Cotización no encontrada')
        setCargando(false)
        return
      }

      setCotizacion(cot)

      const { data: its } = await supabase
        .from('cotizacion_items')
        .select('*')
        .eq('cotizacion_id', cot.id)

      setItems(its || [])

      if (cot.cliente_id) {
        const { data: cli } = await supabase
          .from('clientes')
          .select('*')
          .eq('id', cot.cliente_id)
          .single()
        setCliente(cli)
      }
    } catch (err) {
      setError('Error al cargar la cotización')
    } finally {
      setCargando(false)
    }
  }

  const responderCotizacion = async (accion) => {
    setRespondiendo(true)
    try {
      const res = await fetch(`/api/cotizaciones/${cotizacion.id}/responder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion, token }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al responder')
      }

      setRespuesta(accion)
      cargarCotizacion()
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setRespondiendo(false)
    }
  }

  const formatCLP = (n) => `$${Number(n || 0).toLocaleString('es-CL')}`

  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-400">Cargando cotización...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
          </svg>
          <h2 className="text-xl font-bold text-gray-700">{error}</h2>
          <p className="text-gray-400 mt-2">El enlace puede ser incorrecto o haber expirado.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-primary-800 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold">{process.env.NEXT_PUBLIC_COMPANY_NAME || 'CotizaPro'}</h1>
          <p className="text-primary-200 mt-1">Cotización N° {cotizacion.numero}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Estado actual */}
        {(cotizacion.estado === 'aceptada' || cotizacion.estado === 'rechazada' || respuesta) && (
          <div className={`mb-6 p-4 rounded-xl text-center ${
            (cotizacion.estado === 'aceptada' || respuesta === 'aceptada')
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            <p className="font-semibold text-lg">
              Cotización {cotizacion.estado === 'aceptada' || respuesta === 'aceptada' ? 'Aceptada' : 'Rechazada'}
            </p>
          </div>
        )}

        {/* Datos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Datos de la Cotización</h3>
            <p className="text-sm"><strong>N°:</strong> {cotizacion.numero}</p>
            <p className="text-sm"><strong>Fecha:</strong> {cotizacion.fecha}</p>
            <p className="text-sm"><strong>Validez:</strong> 30 días</p>
          </div>

          {cliente && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-3">Datos del Cliente</h3>
              <p className="text-sm font-semibold">{cliente.nombre}</p>
              <p className="text-sm text-gray-600">{cliente.rut}</p>
              <p className="text-sm text-gray-600">{cliente.direccion}, {cliente.comuna}</p>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Detalle de la Cotización</h2>
          <CotizacionTable items={items} />
        </div>

        {/* Notas */}
        {cotizacion.notas && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Observaciones</h3>
            <p className="text-sm text-gray-700">{cotizacion.notas}</p>
          </div>
        )}

        {/* Botones aceptar/rechazar */}
        {cotizacion.estado === 'enviada' && !respuesta && (
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <h3 className="text-lg font-semibold mb-2">¿Desea aceptar esta cotización?</h3>
            <p className="text-gray-500 text-sm mb-6">
              Al aceptar, nos pondremos en contacto para coordinar los detalles del proyecto.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => responderCotizacion('aceptada')}
                disabled={respondiendo}
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-lg font-medium transition disabled:opacity-50"
              >
                Aceptar Cotización
              </button>
              <button
                onClick={() => responderCotizacion('rechazada')}
                disabled={respondiendo}
                className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-lg font-medium transition disabled:opacity-50"
              >
                Rechazar
              </button>
            </div>
          </div>
        )}

        {/* Condiciones */}
        <div className="mt-6 text-xs text-gray-400 text-center space-y-1">
          <p>Esta cotización tiene una validez de 30 días desde la fecha de emisión.</p>
          <p>Forma de pago: 50% anticipo, 30% avance de obra, 20% contra entrega.</p>
        </div>
      </div>
    </div>
  )
}
