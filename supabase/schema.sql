-- ============================================
-- Schema para Asistente de Cotizaciones Construcción
-- ============================================

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  rut TEXT,
  email TEXT,
  telefono TEXT,
  direccion TEXT,
  comuna TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de precios de referencia
CREATE TABLE IF NOT EXISTS precios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  categoria TEXT NOT NULL CHECK (categoria IN ('obra_gruesa', 'terminaciones', 'instalaciones')),
  item TEXT NOT NULL,
  descripcion TEXT,
  unidad TEXT NOT NULL,
  precio_unitario_clp INTEGER NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de cotizaciones
CREATE TABLE IF NOT EXISTS cotizaciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  numero SERIAL,
  cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
  fecha DATE DEFAULT CURRENT_DATE,
  estado TEXT DEFAULT 'borrador' CHECK (estado IN ('borrador', 'enviada', 'aceptada', 'rechazada')),
  monto_neto INTEGER DEFAULT 0,
  iva INTEGER DEFAULT 0,
  monto_total INTEGER DEFAULT 0,
  token_unico TEXT DEFAULT encode(gen_random_bytes(32), 'hex'),
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de items de cotización
CREATE TABLE IF NOT EXISTS cotizacion_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cotizacion_id UUID REFERENCES cotizaciones(id) ON DELETE CASCADE,
  item TEXT NOT NULL,
  descripcion TEXT,
  cantidad NUMERIC(10,2) NOT NULL,
  unidad TEXT NOT NULL,
  precio_unitario INTEGER NOT NULL,
  subtotal INTEGER NOT NULL
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_cotizaciones_estado ON cotizaciones(estado);
CREATE INDEX IF NOT EXISTS idx_cotizaciones_token ON cotizaciones(token_unico);
CREATE INDEX IF NOT EXISTS idx_cotizacion_items_cotizacion ON cotizacion_items(cotizacion_id);
CREATE INDEX IF NOT EXISTS idx_precios_categoria ON precios(categoria);

-- Habilitar RLS
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE precios ENABLE ROW LEVEL SECURITY;
ALTER TABLE cotizaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE cotizacion_items ENABLE ROW LEVEL SECURITY;

-- Políticas: acceso autenticado completo (admin)
CREATE POLICY "Acceso total autenticado" ON clientes FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Acceso total autenticado" ON precios FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Acceso total autenticado" ON cotizaciones FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Acceso total autenticado" ON cotizacion_items FOR ALL USING (auth.role() = 'authenticated');

-- Política pública: ver cotización por token (para clientes)
CREATE POLICY "Ver cotización por token" ON cotizaciones FOR SELECT USING (true);
CREATE POLICY "Ver items de cotización pública" ON cotizacion_items FOR SELECT USING (true);
CREATE POLICY "Actualizar estado por token" ON cotizaciones FOR UPDATE USING (true);

-- Datos de ejemplo: precios de referencia
INSERT INTO precios (categoria, item, descripcion, unidad, precio_unitario_clp) VALUES
-- Obra gruesa
('obra_gruesa', 'Excavación', 'Excavación manual de terreno', 'm3', 18000),
('obra_gruesa', 'Hormigón H30', 'Hormigón premezclado H30', 'm3', 95000),
('obra_gruesa', 'Enfierradura', 'Fierro de construcción A630', 'kg', 1200),
('obra_gruesa', 'Moldaje', 'Moldaje metálico para fundaciones', 'm2', 8500),
('obra_gruesa', 'Albañilería ladrillo', 'Muro de ladrillo fiscal', 'm2', 32000),
('obra_gruesa', 'Albañilería bloque', 'Muro de bloque de cemento', 'm2', 28000),
('obra_gruesa', 'Radier', 'Radier de hormigón e=10cm', 'm2', 22000),
('obra_gruesa', 'Techumbre estructura', 'Estructura de techumbre en pino', 'm2', 35000),
('obra_gruesa', 'Cubierta zinc-alum', 'Cubierta de zinc-aluminizado', 'm2', 15000),

-- Terminaciones
('terminaciones', 'Estuco exterior', 'Estuco cementicio exterior', 'm2', 12000),
('terminaciones', 'Estuco interior', 'Estuco yeso interior', 'm2', 9500),
('terminaciones', 'Pintura interior', 'Pintura látex interior 2 manos', 'm2', 4500),
('terminaciones', 'Pintura exterior', 'Pintura esmalte al agua exterior', 'm2', 5500),
('terminaciones', 'Cerámica piso', 'Instalación cerámica piso 45x45', 'm2', 18000),
('terminaciones', 'Cerámica muro', 'Instalación cerámica muro baño/cocina', 'm2', 16000),
('terminaciones', 'Piso flotante', 'Instalación piso flotante 8mm', 'm2', 14000),
('terminaciones', 'Cielo yeso cartón', 'Cielo falso yeso cartón', 'm2', 15000),
('terminaciones', 'Puerta interior', 'Puerta interior MDF + marco', 'un', 85000),
('terminaciones', 'Puerta principal', 'Puerta de entrada madera sólida', 'un', 250000),
('terminaciones', 'Ventana aluminio', 'Ventana corredera aluminio', 'm2', 65000),

-- Instalaciones
('instalaciones', 'Punto eléctrico', 'Punto de electricidad (enchufe/interruptor)', 'un', 25000),
('instalaciones', 'Tablero eléctrico', 'Tablero eléctrico monofásico 12 polos', 'un', 180000),
('instalaciones', 'Punto agua fría', 'Punto de agua fría PPR', 'un', 22000),
('instalaciones', 'Punto agua caliente', 'Punto de agua caliente PPR', 'un', 28000),
('instalaciones', 'Punto desagüe', 'Punto de desagüe PVC 50-110mm', 'un', 30000),
('instalaciones', 'Artefacto WC', 'Instalación WC completo', 'un', 120000),
('instalaciones', 'Artefacto lavamanos', 'Instalación lavamanos + grifería', 'un', 95000),
('instalaciones', 'Artefacto ducha', 'Instalación ducha + grifería', 'un', 85000),
('instalaciones', 'Calefont', 'Instalación calefont 16 litros', 'un', 350000),
('instalaciones', 'Punto gas', 'Punto de gas cañería cobre', 'un', 45000);
