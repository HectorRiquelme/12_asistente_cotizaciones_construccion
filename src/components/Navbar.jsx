'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'

export default function Navbar() {
  const [usuario, setUsuario] = useState(null)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUsuario(data.user)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsuario(session?.user || null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <nav className="bg-primary-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold flex items-center gap-2">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              CotizaPro
            </Link>

            {usuario && (
              <div className="hidden md:flex items-center space-x-4">
                <Link href="/" className="hover:bg-primary-700 px-3 py-2 rounded-md text-sm font-medium transition">
                  Dashboard
                </Link>
                <Link href="/cotizaciones" className="hover:bg-primary-700 px-3 py-2 rounded-md text-sm font-medium transition">
                  Cotizaciones
                </Link>
                <Link href="/cotizaciones/nueva" className="hover:bg-primary-700 px-3 py-2 rounded-md text-sm font-medium transition">
                  Nueva Cotización
                </Link>
                <Link href="/clientes" className="hover:bg-primary-700 px-3 py-2 rounded-md text-sm font-medium transition">
                  Clientes
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center">
            {usuario ? (
              <div className="flex items-center gap-4">
                <span className="text-sm hidden md:block">{usuario.email}</span>
                <button
                  onClick={cerrarSesion}
                  className="bg-primary-600 hover:bg-primary-500 px-4 py-2 rounded-md text-sm transition"
                >
                  Cerrar Sesión
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="hover:bg-primary-700 px-4 py-2 rounded-md text-sm transition">
                  Iniciar Sesión
                </Link>
                <Link href="/registro" className="bg-construccion-naranja hover:bg-orange-600 px-4 py-2 rounded-md text-sm transition">
                  Registrarse
                </Link>
              </div>
            )}

            {/* Botón menú móvil */}
            {usuario && (
              <button
                onClick={() => setMenuAbierto(!menuAbierto)}
                className="md:hidden ml-4 p-2 rounded-md hover:bg-primary-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuAbierto ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Menú móvil */}
        {usuario && menuAbierto && (
          <div className="md:hidden pb-4 space-y-1">
            <Link href="/" className="block hover:bg-primary-700 px-3 py-2 rounded-md text-sm">Dashboard</Link>
            <Link href="/cotizaciones" className="block hover:bg-primary-700 px-3 py-2 rounded-md text-sm">Cotizaciones</Link>
            <Link href="/cotizaciones/nueva" className="block hover:bg-primary-700 px-3 py-2 rounded-md text-sm">Nueva Cotización</Link>
            <Link href="/clientes" className="block hover:bg-primary-700 px-3 py-2 rounded-md text-sm">Clientes</Link>
          </div>
        )}
      </div>
    </nav>
  )
}
