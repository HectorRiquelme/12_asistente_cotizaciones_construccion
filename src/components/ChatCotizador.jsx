'use client'

import { useState } from 'react'

export default function ChatCotizador({ onItemsGenerados }) {
  const [mensaje, setMensaje] = useState('')
  const [historial, setHistorial] = useState([])
  const [cargando, setCargando] = useState(false)

  const enviarMensaje = async (e) => {
    e.preventDefault()
    if (!mensaje.trim() || cargando) return

    const nuevoMensaje = mensaje.trim()
    setHistorial((prev) => [...prev, { rol: 'usuario', texto: nuevoMensaje }])
    setMensaje('')
    setCargando(true)

    try {
      const res = await fetch('/api/cotizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ descripcion: nuevoMensaje }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Error al generar cotización')
      }

      const data = await res.json()

      setHistorial((prev) => [
        ...prev,
        {
          rol: 'asistente',
          texto: `He generado ${data.items.length} items para tu cotización.${data.notas ? `\n\nNotas: ${data.notas}` : ''}`,
        },
      ])

      if (onItemsGenerados) {
        onItemsGenerados(data.items, data.notas)
      }
    } catch (err) {
      setHistorial((prev) => [
        ...prev,
        { rol: 'asistente', texto: `Error: ${err.message}`, error: true },
      ])
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col h-[500px]">
      {/* Encabezado */}
      <div className="bg-primary-800 text-white px-6 py-4">
        <h3 className="font-semibold flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          Asistente de Cotización
        </h3>
        <p className="text-sm text-primary-200 mt-1">
          Describe el proyecto y generaré una cotización automática
        </p>
      </div>

      {/* Historial */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {historial.length === 0 && (
          <div className="text-center text-gray-400 mt-10">
            <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p className="font-medium">Ejemplos de consulta:</p>
            <div className="mt-3 space-y-2 text-sm">
              <p>&ldquo;Necesito cotizar la instalación eléctrica de una casa de 120m2&rdquo;</p>
              <p>&ldquo;Cotizar terminaciones completas para departamento de 80m2&rdquo;</p>
              <p>&ldquo;Presupuesto para construcción de radier de 50m2&rdquo;</p>
            </div>
          </div>
        )}

        {historial.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.rol === 'usuario' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap ${
                msg.rol === 'usuario'
                  ? 'bg-primary-700 text-white rounded-br-md'
                  : msg.error
                    ? 'bg-red-50 text-red-700 rounded-bl-md border border-red-200'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
              }`}
            >
              {msg.texto}
            </div>
          </div>
        ))}

        {cargando && (
          <div className="flex justify-start">
            <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                Generando cotización...
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={enviarMensaje} className="border-t p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            placeholder="Describe el proyecto a cotizar..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            disabled={cargando}
          />
          <button
            type="submit"
            disabled={cargando || !mensaje.trim()}
            className="bg-primary-700 hover:bg-primary-600 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  )
}
