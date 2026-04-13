'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import Navbar from '@/components/Navbar'
import MetricCards from '@/components/MetricCards'

export default function Dashboard() {
  const [metricas, setMetricas] = useState({ total: 0, aceptadas: 0, enviadas: 0, montoTotal: 0 })
  const [cotizacionesRecientes, setCotizacionesRecientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    const verificarAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      cargarDatos()
    }
    verificarAuth()
  }, [])

  const cargarDatos = async () => {
    try {
      // Cargar cotizaciones
      const { data: cotizaciones } = await supabase
        .from('cotizaciones')
        .select('*, clientes(nombre)')
        .order('created_at', { ascending: false })
        .limit(10)

      if (cotizaciones) {
        setCotizacionesRecientes(cotizaciones)

        const total = cotizaciones.length
        const aceptadas = cotizaciones.filter((c) => c.estado === 'aceptada').length
        const enviadas = cotizaciones.filter((c) => c.estado === 'enviada').length
        const montoTotal = cotizaciones
          .filter((c) => c.estado === 'aceptada')
          .reduce((sum, c) => sum + (c.monto_total || 0), 0)

        // Obtener totales globales
        const { count: totalGlobal } = await supabase
          .from('cotizaciones')
          .select('*', { count: 'exact', head: true })

        const { count: aceptadasGlobal } = await supabase
          .from('cotizaciones')
          .select('*', { count: 'exact', head: true })
          .eq('estado', 'aceptada')

        const { count: enviadasGlobal } = await supabase
          .from('cotizaciones')
          .select('*', { count: 'exact', head: true })
          .eq('estado', 'enviada')

        const { data: montoData } = await supabase
          .from('cotizaciones')
          .select('monto_total')
          .eq('estado', 'aceptada')

        const montoTotalGlobal = (montoData || []).reduce((s, c) => s + (c.monto_total || 0), 0)

        setMetricas({
          total: totalGlobal || total,
          aceptadas: aceptadasGlobal || aceptadas,
          enviadas: enviadasGlobal || enviadas,
          montoTotal: montoTotalGlobal || montoTotal,
        })
      }
    } catch (err) {
      console.error('Error cargando datos:', err)
    } finally {
      setCargando(false)
    }
  }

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 mt-1">Resumen de tu actividad de cotizaciones</p>
          </div>
          <Link
            href="/cotizaciones/nueva"
            className="bg-construccion-naranja hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-medium transition flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nueva Cotización
          </Link>
        </div>

        {cargando ? (
          <div className="text-center py-20 text-gray-400">Cargando...</div>
        ) : (
          <>
            <MetricCards metricas={metricas} />

            <div className="mt-8 bg-white rounded-xl shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Cotizaciones Recientes</h2>
              </div>
              {cotizacionesRecientes.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <p>No hay cotizaciones aún.</p>
                  <Link href="/cotizaciones/nueva" className="text-primary-700 hover:underline mt-2 inline-block">
                    Crear primera cotización
                  </Link>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">N°</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Monto Total</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {cotizacionesRecientes.map((cot) => (
                      <tr key={cot.id} className="hover:bg-gray-50">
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
                            Ver detalle
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </main>
    </>
  )
}
