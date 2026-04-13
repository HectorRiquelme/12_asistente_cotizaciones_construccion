import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { enviarEmail, generarEmailNotificacion } from '@/lib/resend'

export async function POST(request, { params }) {
  try {
    const { id } = params
    const { accion, token } = await request.json()

    if (!['aceptada', 'rechazada'].includes(accion)) {
      return NextResponse.json({ error: 'Acción inválida' }, { status: 400 })
    }

    const supabase = createServerClient()

    // Verificar token
    const { data: cotizacion, error: errCot } = await supabase
      .from('cotizaciones')
      .select('*')
      .eq('id', id)
      .eq('token_unico', token)
      .single()

    if (errCot || !cotizacion) {
      return NextResponse.json({ error: 'Cotización no encontrada o token inválido' }, { status: 404 })
    }

    if (cotizacion.estado !== 'enviada') {
      return NextResponse.json({ error: 'Esta cotización ya fue respondida' }, { status: 400 })
    }

    // Actualizar estado
    const { error: errUpdate } = await supabase
      .from('cotizaciones')
      .update({ estado: accion })
      .eq('id', id)

    if (errUpdate) throw errUpdate

    // Notificar al admin por email
    try {
      let cliente = null
      if (cotizacion.cliente_id) {
        const { data: cli } = await supabase
          .from('clientes')
          .select('*')
          .eq('id', cotizacion.cliente_id)
          .single()
        cliente = cli
      }

      const adminEmail = process.env.ADMIN_EMAIL
      if (adminEmail) {
        const html = generarEmailNotificacion(cotizacion, cliente, accion)
        await enviarEmail({
          to: adminEmail,
          subject: `Cotización N° ${cotizacion.numero} - ${accion.toUpperCase()}`,
          html,
        })
      }
    } catch (emailError) {
      console.error('Error enviando notificación al admin:', emailError)
      // No falla la respuesta si el email falla
    }

    return NextResponse.json({ ok: true, estado: accion })
  } catch (error) {
    console.error('Error respondiendo cotización:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
