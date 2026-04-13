const RESEND_API_KEY = process.env.RESEND_API_KEY

export async function enviarEmail({ to, subject, html }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: `${process.env.COMPANY_NAME} <onboarding@resend.dev>`,
      to: [to],
      subject,
      html,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Error enviando email: ${response.status} - ${error}`)
  }

  return response.json()
}

export function generarEmailCotizacion(cotizacion, cliente, items, baseUrl) {
  const formatCLP = (n) => `$${Number(n).toLocaleString('es-CL')}`
  const linkVer = `${baseUrl}/cotizacion/${cotizacion.token_unico}`

  const itemsHTML = items
    .map(
      (i) => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee;">${i.item}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${i.cantidad} ${i.unidad}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${formatCLP(i.precio_unitario)}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;font-weight:bold;">${formatCLP(i.subtotal)}</td>
    </tr>`
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
  <div style="background:#1e40af;color:white;padding:20px;text-align:center;">
    <h1 style="margin:0;">${process.env.COMPANY_NAME}</h1>
    <p style="margin:5px 0 0;">${process.env.COMPANY_GIRO}</p>
  </div>

  <div style="padding:20px;">
    <h2>Cotización N° ${cotizacion.numero}</h2>
    <p>Estimado/a <strong>${cliente?.nombre || 'Cliente'}</strong>,</p>
    <p>Adjuntamos la cotización solicitada con el siguiente detalle:</p>

    <table style="width:100%;border-collapse:collapse;margin:20px 0;">
      <thead>
        <tr style="background:#f3f4f6;">
          <th style="padding:10px;text-align:left;">Item</th>
          <th style="padding:10px;text-align:left;">Cantidad</th>
          <th style="padding:10px;text-align:right;">P. Unitario</th>
          <th style="padding:10px;text-align:right;">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHTML}
      </tbody>
    </table>

    <div style="text-align:right;margin:20px 0;">
      <p>Neto: <strong>${formatCLP(cotizacion.monto_neto)}</strong></p>
      <p>IVA (19%): <strong>${formatCLP(cotizacion.iva)}</strong></p>
      <p style="font-size:1.2em;">Total: <strong style="color:#1e40af;">${formatCLP(cotizacion.monto_total)}</strong></p>
    </div>

    <div style="text-align:center;margin:30px 0;">
      <a href="${linkVer}" style="background:#1e40af;color:white;padding:14px 30px;text-decoration:none;border-radius:6px;font-size:16px;">
        Ver Cotización Completa
      </a>
    </div>

    <p style="color:#666;font-size:12px;">
      Esta cotización tiene una validez de 30 días desde la fecha de emisión.
    </p>
  </div>

  <div style="background:#f3f4f6;padding:15px;text-align:center;font-size:12px;color:#666;">
    <p>${process.env.COMPANY_NAME} | RUT: ${process.env.COMPANY_RUT}</p>
    <p>${process.env.COMPANY_DIRECCION}, ${process.env.COMPANY_COMUNA}</p>
  </div>
</body>
</html>`
}

export function generarEmailNotificacion(cotizacion, cliente, accion) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#333;">
  <div style="background:${accion === 'aceptada' ? '#10b981' : '#ef4444'};color:white;padding:20px;text-align:center;">
    <h1>Cotización ${accion.toUpperCase()}</h1>
  </div>
  <div style="padding:20px;">
    <p>La cotización <strong>N° ${cotizacion.numero}</strong> ha sido <strong>${accion}</strong> por el cliente.</p>
    <p><strong>Cliente:</strong> ${cliente?.nombre || 'N/A'}</p>
    <p><strong>Monto total:</strong> $${Number(cotizacion.monto_total).toLocaleString('es-CL')}</p>
  </div>
</body>
</html>`
}
