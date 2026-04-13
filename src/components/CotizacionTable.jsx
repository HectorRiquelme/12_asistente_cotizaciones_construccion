'use client'

export default function CotizacionTable({ items, editable = false, onUpdateItem, onDeleteItem }) {
  const formatCLP = (n) => `$${Number(n).toLocaleString('es-CL')}`

  const handleChange = (index, campo, valor) => {
    if (onUpdateItem) {
      const item = { ...items[index] }
      item[campo] = campo === 'cantidad' || campo === 'precio_unitario' ? Number(valor) : valor
      if (campo === 'cantidad' || campo === 'precio_unitario') {
        item.subtotal = (item.cantidad || 0) * (item.precio_unitario || 0)
      }
      onUpdateItem(index, item)
    }
  }

  const totalNeto = items.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0)
  const iva = Math.round(totalNeto * 0.19)
  const total = totalNeto + iva

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-primary-800 text-white">
            <th className="px-4 py-3 text-left text-sm font-medium">#</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Item</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Descripción</th>
            <th className="px-4 py-3 text-center text-sm font-medium">Cantidad</th>
            <th className="px-4 py-3 text-center text-sm font-medium">Unidad</th>
            <th className="px-4 py-3 text-right text-sm font-medium">P. Unitario</th>
            <th className="px-4 py-3 text-right text-sm font-medium">Subtotal</th>
            {editable && <th className="px-4 py-3 text-center text-sm font-medium">Acción</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="px-4 py-2 text-sm text-gray-600">{idx + 1}</td>
              <td className="px-4 py-2 text-sm">
                {editable ? (
                  <input
                    type="text"
                    value={item.item}
                    onChange={(e) => handleChange(idx, 'item', e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm"
                  />
                ) : (
                  <span className="font-medium">{item.item}</span>
                )}
              </td>
              <td className="px-4 py-2 text-sm text-gray-600">
                {editable ? (
                  <input
                    type="text"
                    value={item.descripcion || ''}
                    onChange={(e) => handleChange(idx, 'descripcion', e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm"
                  />
                ) : (
                  item.descripcion
                )}
              </td>
              <td className="px-4 py-2 text-sm text-center">
                {editable ? (
                  <input
                    type="number"
                    value={item.cantidad}
                    onChange={(e) => handleChange(idx, 'cantidad', e.target.value)}
                    className="w-20 px-2 py-1 border rounded text-sm text-center"
                    min="0"
                    step="0.01"
                  />
                ) : (
                  item.cantidad
                )}
              </td>
              <td className="px-4 py-2 text-sm text-center">
                {editable ? (
                  <input
                    type="text"
                    value={item.unidad}
                    onChange={(e) => handleChange(idx, 'unidad', e.target.value)}
                    className="w-16 px-2 py-1 border rounded text-sm text-center"
                  />
                ) : (
                  item.unidad
                )}
              </td>
              <td className="px-4 py-2 text-sm text-right">
                {editable ? (
                  <input
                    type="number"
                    value={item.precio_unitario}
                    onChange={(e) => handleChange(idx, 'precio_unitario', e.target.value)}
                    className="w-28 px-2 py-1 border rounded text-sm text-right"
                    min="0"
                  />
                ) : (
                  formatCLP(item.precio_unitario)
                )}
              </td>
              <td className="px-4 py-2 text-sm text-right font-semibold">
                {formatCLP(item.subtotal)}
              </td>
              {editable && (
                <td className="px-4 py-2 text-center">
                  <button
                    onClick={() => onDeleteItem && onDeleteItem(idx)}
                    className="text-red-500 hover:text-red-700 transition"
                    title="Eliminar item"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totales */}
      <div className="flex justify-end mt-4">
        <div className="w-72 space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Neto:</span>
            <span>{formatCLP(totalNeto)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>IVA (19%):</span>
            <span>{formatCLP(iva)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-primary-800 border-t pt-2">
            <span>Total:</span>
            <span>{formatCLP(total)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
