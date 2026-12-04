import { supabase } from './supabase'

// Abre o login do Google. Depois de entrar, o Google devolve o consumidor para o mesmo endereço.
export async function entrarComGoogle(caminhoDeVolta) {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${caminhoDeVolta}` },
  })
  if (error) throw new Error('Não foi possível abrir o login do Google. Tente de novo.')
}

// Diz se o usuário logado é uma loja ou um consumidor, e traz o perfil do consumidor (null no primeiro acesso).
export async function buscarSituacaoConsumidor(usuarioId) {
  const { data: estabelecimentoId, error: erroLoja } = await supabase.rpc('meu_estabelecimento_id')
  if (erroLoja) throw erroLoja
  if (estabelecimentoId) return { ehLoja: true, perfil: null }

  const { data: perfil, error } = await supabase.from('consumidor').select('*').eq('id', usuarioId).maybeSingle()
  if (error) throw error
  return { ehLoja: false, perfil }
}

export function nomeDaContaGoogle(usuario) {
  return usuario.user_metadata?.full_name || usuario.user_metadata?.name || ''
}

// Primeiro acesso: grava o perfil com o aceite da política de privacidade (RNF-05).
export async function criarPerfilConsumidor(usuario, { nome, telefone }) {
  const { data, error } = await supabase
    .from('consumidor')
    .insert({
      id: usuario.id,
      nome: nome.trim(),
      email: usuario.email,
      telefone: telefone || null,
      consentimento_lgpd_em: new Date().toISOString(),
    })
    .select()
    .single()
  if (error) throw new Error('Não foi possível concluir seu cadastro. Tente de novo.')
  return data
}

// Se o login com o Google falhar ou for cancelado, o Supabase volta com o erro na URL.
export function erroDoLoginNaUrl() {
  const parametros = new URLSearchParams(window.location.search)
  const fragmento = new URLSearchParams(window.location.hash.slice(1))
  return parametros.get('error') || fragmento.get('error')
}
