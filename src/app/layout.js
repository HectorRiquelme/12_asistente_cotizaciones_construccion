import './globals.css'

export const metadata = {
  title: 'CotizaPro - Cotizaciones Construcción',
  description: 'Asistente de cotizaciones automáticas para el rubro construcción',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="bg-gray-50 min-h-screen">
        {children}
      </body>
    </html>
  )
}
