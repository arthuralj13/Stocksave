import { createClient } from 'npm:@supabase/supabase-js@2'

// Libera a chamada das funções a partir do navegador (CORS).
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export function responder(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

// Cliente que age como o usuário logado: respeita as regras de acesso (RLS).
export function clienteDoUsuario(req: Request) {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
}

// Cliente de visitante (sem login): só enxerga o que é público, como as ofertas ativas.
export function clientePublico() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!)
}

// Cliente com a chave de serviço: ignora as regras de acesso. Usar só depois de conferir a permissão.
export function clienteDeServico() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
}
