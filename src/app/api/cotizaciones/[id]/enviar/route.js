import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { enviarEmail, generarEmailCotizacion } from '@/lib/resend'

export async function POST(request, { params }) {
  try {
    const { id } = params
    const supabase = createServerClient()

    // Obtener cotización
    const { data: cotizacion, error: errCot } = await supabase
      .from('cotizaciones')
      .select('*')
      .eq('id', id)
      .single()

    if (errCot || !cotizacion) {
      return NextResponse.json({ error: 'Cotización no encontrada' }, { status: 404 })
    }

    // Obtener cliente
    let cliente = null
    if (cotizacion.cliente_id) {
      const { data: cli } = await supabase
        .from('clientes')
        .select('*')
        .eq('id', cotizacion.cliente_id)
        .single()
      cliente = cli
    }

    if (!cliente?.email) {
      return NextResponse.json({ error: 'El cliente no tiene email registrado' }, { status: 400 })
    }

    // Obtener items
    const { data: items } = await supabase
      .from('cotizacion_items')
      .select('*')
      .eq('cotizacion_id', id)

    // Generar y enviar email
    const baseUrl = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const html = generarEmailCotizacion(cotizacion, cliente, items || [], baseUrl)

    await enviarEmail({
      to: cliente.email,
      subject: `Cotización N° ${cotizacion.numero} - ${process.env.COMPANY_NAME || 'CotizaPro'}`,
      html,
    })

    // Actualizar estado a "enviada"
    await supabase
      .from('cotizaciones')
      .update({ estado: 'enviada' })
      .eq('id', id)

    return NextResponse.json({ ok: true, mensaje: 'Cotización enviada exitosamente' })
  } catch (error) {
    console.error('Error enviando cotización:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
