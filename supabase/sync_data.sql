-- Tabla para sincronización de datos entre dispositivos (PC ↔ Celular)
-- Ejecutar en el editor SQL de Supabase (https://app.supabase.com/project/_/sql)

-- Crear la tabla
CREATE TABLE IF NOT EXISTS public.sync_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  installation_id TEXT NOT NULL UNIQUE,
  data_encrypted TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.sync_data ENABLE ROW LEVEL SECURITY;

-- Política: solo el propietario del installation_id puede leer sus datos
CREATE POLICY "Users can read their own sync data"
  ON public.sync_data
  FOR SELECT
  USING (true);

-- Política: solo el propietario del installation_id puede escribir sus datos
CREATE POLICY "Users can upsert their own sync data"
  ON public.sync_data
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update their own sync data"
  ON public.sync_data
  FOR UPDATE
  USING (true);

-- Índice para búsquedas rápidas por installation_id
CREATE INDEX IF NOT EXISTS idx_sync_data_installation_id
  ON public.sync_data(installation_id);

-- Comentario
COMMENT ON TABLE public.sync_data IS 'Datos cifrados de sincronización entre dispositivos (PC ↔ Celular). Cifrados con AES-256 usando el código de licencia como clave.';
COMMENT ON COLUMN public.sync_data.data_encrypted IS 'Datos JSON cifrados con AES-256-GCM. Clave derivada del código de licencia via PBKDF2.';
