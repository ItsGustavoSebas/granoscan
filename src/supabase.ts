import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// Si falta la clave en el .env, la app sigue funcionando en modo de prueba (sin guardar).
export const supabase: SupabaseClient | null = url && clave ? createClient(url, clave) : null;
