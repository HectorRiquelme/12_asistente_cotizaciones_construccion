const OPENAI_API_KEY = process.env.OPENAI_API_KEY

export async function generarCotizacionIA(descripcionProyecto, preciosReferencia) {
  const preciosTexto = preciosReferencia
    .map(p => `- ${p.item} (${p.categoria}): $${p.precio_unitario_clp.toLocaleString('es-CL')} por ${p.unidad} — ${p.descripcion}`)
    .join('\n')

  const prompt = `Eres un experto en construcción en Chile. Basándote en la siguiente tabla de precios de referencia y la descripción del proyecto, genera una cotización detallada con items, cantidades estimadas y precios.

TABLA DE PRECIOS DE REFERENCIA:
${preciosTexto}

DESCRIPCIÓN DEL PROYECTO:
${descripcionProyecto}

Responde ÚNICAMENTE con un JSON válido (sin markdown, sin backticks) con la siguiente estructura:
{
  "items": [
    {
      "item": "nombre del item",
      "descripcion": "descripción detallada",
      "cantidad": numero,
      "unidad": "unidad de medida",
      "precio_unitario": numero,
      "subtotal": numero
    }
  ],
  "notas": "observaciones generales sobre la cotización"
}

Estima cantidades razonables según la descripción del proyecto. Usa los precios de la tabla como referencia. Incluye todos los items relevantes para el tipo de trabajo descrito.`

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Error API IA: ${response.status} - ${error}`)
  }

  const data = await response.json()
  const textoRespuesta = data.choices[0].message.content

  try {
    return JSON.parse(textoRespuesta)
  } catch {
    // Intentar extraer JSON del texto
    const match = textoRespuesta.match(/\{[\s\S]*\}/)
    if (match) {
      return JSON.parse(match[0])
    }
    throw new Error('No se pudo parsear la respuesta de la IA')
  }
}
