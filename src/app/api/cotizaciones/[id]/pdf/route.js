import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { generarPDFCotizacion } from '@/lib/pdf'

export async function GET(request, { params }) {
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

    // Obtener items
    const { data: items } = await supabase
      .from('cotizacion_items')
      .select('*')
      .eq('cotizacion_id', id)

    // Generar PDF
    const pdfBuffer = generarPDFCotizacion(cotizacion, cliente, items || [])

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="cotizacion-${cotizacion.numero}.pdf"`,
      },
    })
  } catch (error) {
    console.error('Error generando PDF:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
