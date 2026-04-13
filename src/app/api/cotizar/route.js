import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { generarCotizacionIA } from '@/lib/anthropic'

export async function POST(request) {
  try {
    const { descripcion } = await request.json()

    if (!descripcion) {
      return NextResponse.json({ error: 'Descripción requerida' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Obtener precios de referencia
    const { data: precios, error: errPrecios } = await supabase
      .from('precios')
      .select('*')

    if (errPrecios) {
      throw new Error('Error obteniendo precios: ' + errPrecios.message)
    }

    // Generar cotización con IA
    const resultado = await generarCotizacionIA(descripcion, precios || [])

    return NextResponse.json(resultado)
  } catch (error) {
    console.error('Error en /api/cotizar:', error)
    return NextResponse.json(
      { error: error.message || 'Error al generar cotización' },
      { status: 500 }
    )
  }
}
