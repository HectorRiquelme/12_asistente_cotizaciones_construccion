import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'

export async function GET(request, { params }) {
  try {
    const { id } = params
    const supabase = createServerClient()

    const { data: cotizacion, error } = await supabase
      .from('cotizaciones')
      .select('*, clientes(*)')
      .eq('id', id)
      .single()

    if (error) throw error

    const { data: items } = await supabase
      .from('cotizacion_items')
      .select('*')
      .eq('cotizacion_id', id)

    return NextResponse.json({ ...cotizacion, items: items || [] })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = params
    const body = await request.json()
    const supabase = createServerClient()

    const { items, ...cotizacionData } = body

    // Actualizar cotización
    const { data, error } = await supabase
      .from('cotizaciones')
      .update(cotizacionData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    // Actualizar items si vienen
    if (items) {
      await supabase.from('cotizacion_items').delete().eq('cotizacion_id', id)
      if (items.length > 0) {
        const itemsDB = items.map((i) => ({ cotizacion_id: id, ...i }))
        await supabase.from('cotizacion_items').insert(itemsDB)
      }
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params
    const supabase = createServerClient()

    await supabase.from('cotizacion_items').delete().eq('cotizacion_id', id)
    const { error } = await supabase.from('cotizaciones').delete().eq('id', id)

    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
