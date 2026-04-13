import { jsPDF } from 'jspdf'
import 'jspdf-autotable'

export function generarPDFCotizacion(cotizacion, cliente, items) {
  const doc = new jsPDF()
  const formatCLP = (n) => `$${Number(n).toLocaleString('es-CL')}`
  const companyName = process.env.COMPANY_NAME || 'Constructora SpA'
  const companyRut = process.env.COMPANY_RUT || '76.000.000-0'
  const companyGiro = process.env.COMPANY_GIRO || 'Servicios de Construcción'
  const companyDir = process.env.COMPANY_DIRECCION || 'Dirección'
  const companyComuna = process.env.COMPANY_COMUNA || 'Comuna'

  // --- Encabezado ---
  doc.setFillColor(30, 64, 175)
  doc.rect(0, 0, 210, 40, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text(companyName, 15, 18)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`RUT: ${companyRut} | ${companyGiro}`, 15, 26)
  doc.text(`${companyDir}, ${companyComuna}`, 15, 32)

  // Número cotización
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(`COTIZACIÓN N° ${cotizacion.numero}`, 210 - 15, 18, { align: 'right' })
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Fecha: ${cotizacion.fecha}`, 210 - 15, 26, { align: 'right' })

  // --- Datos del cliente ---
  let y = 52
  doc.setTextColor(30, 64, 175)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('DATOS DEL CLIENTE', 15, y)

  y += 8
  doc.setTextColor(51, 51, 51)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  const datosCliente = [
    ['Nombre', cliente?.nombre || 'N/A'],
    ['RUT', cliente?.rut || 'N/A'],
    ['Email', cliente?.email || 'N/A'],
    ['Teléfono', cliente?.telefono || 'N/A'],
    ['Dirección', `${cliente?.direccion || 'N/A'}, ${cliente?.comuna || ''}`],
  ]

  datosCliente.forEach(([label, valor]) => {
    doc.setFont('helvetica', 'bold')
    doc.text(`${label}:`, 15, y)
    doc.setFont('helvetica', 'normal')
    doc.text(valor, 55, y)
    y += 6
  })

  // --- Tabla de items ---
  y += 5
  doc.setTextColor(30, 64, 175)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('DETALLE DE LA COTIZACIÓN', 15, y)

  y += 4

  const tableData = items.map((item, idx) => [
    idx + 1,
    item.item,
    item.descripcion || '',
    `${item.cantidad} ${item.unidad}`,
    formatCLP(item.precio_unitario),
    formatCLP(item.subtotal),
  ])

  doc.autoTable({
    startY: y,
    head: [['#', 'Item', 'Descripción', 'Cantidad', 'P. Unitario', 'Subtotal']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [30, 64, 175],
      textColor: 255,
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 35 },
      2: { cellWidth: 50 },
      3: { cellWidth: 25, halign: 'center' },
      4: { cellWidth: 28, halign: 'right' },
      5: { cellWidth: 28, halign: 'right' },
    },
    margin: { left: 15, right: 15 },
  })

  // --- Totales ---
  y = doc.lastAutoTable.finalY + 10
  const xLabel = 130
  const xValor = 190

  doc.setFontSize(10)
  doc.setTextColor(51, 51, 51)

  doc.setFont('helvetica', 'normal')
  doc.text('Neto:', xLabel, y)
  doc.text(formatCLP(cotizacion.monto_neto), xValor, y, { align: 'right' })

  y += 7
  doc.text('IVA (19%):', xLabel, y)
  doc.text(formatCLP(cotizacion.iva), xValor, y, { align: 'right' })

  y += 8
  doc.setFillColor(240, 240, 240)
  doc.rect(xLabel - 5, y - 6, 70, 10, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('TOTAL:', xLabel, y)
  doc.setTextColor(30, 64, 175)
  doc.text(formatCLP(cotizacion.monto_total), xValor, y, { align: 'right' })

  // --- Condiciones ---
  y += 20
  doc.setTextColor(51, 51, 51)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('CONDICIONES', 15, y)

  y += 7
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  const condiciones = [
    '• Validez de la cotización: 30 días desde la fecha de emisión.',
    '• Forma de pago: 50% anticipo, 30% avance de obra, 20% contra entrega.',
    '• Los precios incluyen materiales y mano de obra salvo indicación contraria.',
    '• Plazo de ejecución a convenir según magnitud de los trabajos.',
    '• Garantía de 1 año sobre mano de obra.',
  ]
  condiciones.forEach((c) => {
    doc.text(c, 15, y)
    y += 5
  })

  // --- Notas ---
  if (cotizacion.notas) {
    y += 5
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.text('Notas:', 15, y)
    y += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    const lineas = doc.splitTextToSize(cotizacion.notas, 180)
    doc.text(lineas, 15, y)
    y += lineas.length * 4
  }

  // --- Firma ---
  y = Math.max(y + 15, 250)
  doc.setDrawColor(150)
  doc.line(15, y, 80, y)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Firma y Timbre', 30, y + 5)

  // --- Pie de página ---
  doc.setFontSize(7)
  doc.setTextColor(150)
  doc.text(
    `${companyName} | RUT: ${companyRut} | ${companyDir}, ${companyComuna}`,
    105,
    290,
    { align: 'center' }
  )

  return doc.output('arraybuffer')
}
