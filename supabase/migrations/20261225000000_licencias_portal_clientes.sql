-- Migración: Tabla de licencias y portal de clientes
-- Conecta Paddle (pagos) → Supabase (licencias) → Usuario (desktop + móvil + web)
-- Ejecutar en el editor SQL de Supabase: https://app.supabase.com/project/_/sql

-- Tabla: licencias
-- Registra cada licencia activa, su plan, fecha de vencimiento y dispositivos vinculados
CREATE TABLE IF NOT EXISTS public.licencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  codigo_activacion TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('personal', 'empresarial')),
  estado TEXT NOT NULL DEFAULT 'activa' CHECK (estado IN ('activa', 'expirada', 'cancelada', 'prueba')),
  fecha_activacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  fecha_vencimiento TIMESTAMP WITH TIME ZONE,
  dispositivos_activos INTEGER DEFAULT 0 CHECK (dispositivos_activos >= 0),
  dispositivos_maximos INTEGER DEFAULT 5 CHECK (dispositivos_maximos > 0),
  paddle_subscription_id TEXT,
  paddle_customer_id TEXT,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_licencias_user_id ON public.licencias(user_id);
CREATE INDEX IF NOT EXISTS idx_licencias_codigo_activacion ON public.licencias(codigo_activacion);
CREATE INDEX IF NOT EXISTS idx_licencias_estado ON public.licencias(estado);
CREATE INDEX IF NOT EXISTS idx_licencias_fecha_vencimiento ON public.licencias(fecha_vencimiento);

-- Habilitar RLS
ALTER TABLE public.licencias ENABLE ROW LEVEL SECURITY;

-- Política: cada usuario solo ve sus propias licencias
CREATE POLICY "Users can read their own licenses"
  ON public.licencias
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own licenses"
  ON public.licencias
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own licenses"
  ON public.licencias
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Tabla: dispositivos_vinculados
-- Rastrea qué dispositivos tiene vinculado cada usuario (PC, Android, etc.)
CREATE TABLE IF NOT EXISTS public.dispositivos_vinculados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  licencia_id UUID REFERENCES public.licencias(id) ON DELETE SET NULL,
  nombre_dispositivo TEXT NOT NULL,
  plataforma TEXT NOT NULL CHECK (plataforma IN ('windows', 'macos', 'linux', 'android', 'ios', 'web')),
  installation_id TEXT NOT NULL,
  ultimo_sync TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dispositivos_user_id ON public.dispositivos_vinculados(user_id);
CREATE INDEX IF NOT EXISTS idx_dispositivos_installation_id ON public.dispositivos_vinculados(installation_id);

ALTER TABLE public.dispositivos_vinculados ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own devices"
  ON public.dispositivos_vinculados
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own devices"
  ON public.dispositivos_vinculados
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own devices"
  ON public.dispositivos_vinculados
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Comentarios
COMMENT ON TABLE public.licencias IS 'Licencias de usuario vinculadas a pagos de Paddle. Conecta desktop + móvil + web.';
COMMENT ON TABLE public.dispositivos_vinculados IS 'Dispositivos vinculados por usuario para sincronización cifrada y control de licencias (máx. 5 por licencia).';

-- Mejora de la tabla sync_data existente: agregar user_id para RLS basado en Supabase Auth
-- (mantener installation_id para compatibilidad con app desktop offline)
ALTER TABLE public.sync_data ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_sync_data_user_id ON public.sync_data(user_id);

-- Política mejorada para sync_data: permitir acceso por user_id (Supabase Auth)
CREATE POLICY "Users can read their own sync data by user_id"
  ON public.sync_data
  FOR SELECT
  USING (auth.uid() = user_id OR installation_id IS NOT NULL);

CREATE POLICY "Users can upsert their own sync data by user_id"
  ON public.sync_data
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR installation_id IS NOT NULL);

CREATE POLICY "Users can update their own sync data by user_id"
  ON public.sync_data
  FOR UPDATE
  USING (auth.uid() = user_id OR installation_id IS NOT NULL);
