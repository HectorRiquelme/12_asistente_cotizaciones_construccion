# CotizaPro - Asistente de Cotizaciones para Construcción

Sistema web para generar, gestionar y enviar cotizaciones del rubro construcción con asistencia de inteligencia artificial.

## Stack Tecnológico

- **Frontend:** Next.js 14 (App Router) + Tailwind CSS
- **Backend:** API Routes de Next.js
- **Base de datos y autenticación:** Supabase
- **Generación de cotizaciones:** API de IA (genera items y cantidades estimadas)
- **Emails:** Resend
- **PDFs:** jsPDF + jspdf-autotable

## Funcionalidades

- Autenticación con email/password y Google OAuth
- Chat para describir proyectos y generar cotizaciones automáticas
- CRUD completo de cotizaciones y clientes
- Envío de cotizaciones por email con diseño profesional
- Link público para que el cliente acepte o rechace
- Generación de PDF profesional con datos de empresa
- Dashboard con métricas en tiempo real

## Instalación

```bash
npm install
```

## Configuración

1. Copiar `.env.example` a `.env.local` y completar las variables
2. Ejecutar `supabase/schema.sql` en el SQL Editor de Supabase
3. Configurar Google OAuth en Supabase Auth (opcional)

## Desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## Variables de Entorno

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública de Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave de servicio de Supabase |
| `ANTHROPIC_API_KEY` | API key del servicio de IA |
| `RESEND_API_KEY` | API key de Resend |
| `ADMIN_EMAIL` | Email del administrador |
| `COMPANY_NAME` | Nombre de la empresa |
| `COMPANY_RUT` | RUT de la empresa |
| `COMPANY_GIRO` | Giro comercial |
| `COMPANY_DIRECCION` | Dirección comercial |
| `COMPANY_COMUNA` | Comuna |
