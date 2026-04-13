import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'

export async function GET() {
  try {
    const supabase = createServerClient()
    const { data, error } = await supabase
      .from('cotizaciones')
      .select('*, clientes(nombre, email)')
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const supabase = createServerClient()

    const { items, ...cotizacionData } = body

    // Crear cotización
    const { data: cotizacion, error: errCot } = await supabase
      .from('cotizaciones')
      .insert(cotizacionData)
      .select()
      .single()

    if (errCot) throw errCot

    // Insertar items si vienen
    if (items && items.length > 0) {
      const itemsDB = items.map((i) => ({
        cotizacion_id: cotizacion.id,
        ...i,
      }))

      const { error: errItems } = await supabase
        .from('cotizacion_items')
        .insert(itemsDB)

      if (errItems) throw errItems
    }

    return NextResponse.json(cotizacion, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
