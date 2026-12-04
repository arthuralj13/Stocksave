import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !chave) {
  console.warn('Supabase não configurado: preencha o arquivo .env (veja .env.example).')
}

// Fica null enquanto o .env não estiver preenchido, para as telas abrirem mesmo assim.
export const supabase = url && chave ? createClient(url, chave) : null
