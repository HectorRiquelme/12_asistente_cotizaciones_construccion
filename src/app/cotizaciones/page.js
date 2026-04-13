'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import Navbar from '@/components/Navbar'

export default function CotizacionesPage() {
  const [cotizaciones, setCotizaciones] = useState([])
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      cargarCotizaciones()
    }
    init()
  }, [])

  const cargarCotizaciones = async () => {
    const { data } = await supabase
      .from('cotizaciones')
      .select('*, clientes(nombre)')
      .order('created_at', { ascending: false })

    setCotizaciones(data || [])
    setCargando(false)
  }

  const cotizacionesFiltradas = filtroEstado === 'todos'
    ? cotizaciones
    : cotizaciones.filter((c) => c.estado === filtroEstado)

  const estadoColor = {
    borrador: 'bg-gray-100 text-gray-700',
    enviada: 'bg-blue-100 text-blue-700',
    aceptada: 'bg-green-100 text-green-700',
    rechazada: 'bg-red-100 text-red-700',
  }

  const formatCLP = (n) => `$${Number(n || 0).toLocaleString('es-CL')}`

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Cotizaciones</h1>
          <Link
            href="/cotizaciones/nueva"
            className="bg-construccion-naranja hover:bg-orange-600 text-white px-6 py-2.5 rounded-lg font-medium transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva
          </Link>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-6">
          {['todos', 'borrador', 'enviada', 'aceptada', 'rechazada'].map((estado) => (
            <button
              key={estado}
              onClick={() => setFiltroEstado(estado)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filtroEstado === estado
                  ? 'bg-primary-700 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border'
              }`}
            >
              {estado === 'todos' ? 'Todos' : estado.charAt(0).toUpperCase() + estado.slice(1)}
            </button>
          ))}
        </div>

        {cargando ? (
          <div className="text-center py-20 text-gray-400">Cargando...</div>
        ) : cotizacionesFiltradas.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center text-gray-400">
            No hay cotizaciones{filtroEstado !== 'todos' ? ` con estado "${filtroEstado}"` : ''}.
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">N°</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Monto Total</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {cotizacionesFiltradas.map((cot) => (
                  <tr key={cot.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium">{cot.numero}</td>
                    <td className="px-6 py-4 text-sm">{cot.clientes?.nombre || 'Sin asignar'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{cot.fecha}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${estadoColor[cot.estado]}`}>
                        {cot.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-semibold">{formatCLP(cot.monto_total)}</td>
                    <td className="px-6 py-4 text-center">
                      <Link
                        href={`/cotizaciones/${cot.id}`}
                        className="text-primary-700 hover:text-primary-500 text-sm font-medium"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  )
}
