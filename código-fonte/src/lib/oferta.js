import { supabase } from './supabase'

// Mesma lista usada pela Edge Function analisar-produto.
export const CATEGORIAS = [
  'Laticínios', 'Padaria', 'Bebidas', 'Frios e embutidos', 'Carnes', 'Hortifrúti',
  'Mercearia', 'Congelados', 'Doces e biscoitos', 'Higiene e limpeza', 'Outros',
]

export const STATUS_OFERTA = {
  ATIVA: 'Ativas',
  RASCUNHO: 'Rascunhos',
  ENCERRADA: 'Encerradas',
  VENCIDA: 'Vencidas',
}

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarMoeda(valor) {
  return moeda.format(valor)
}

// Aceita "12,50", "12.50" e "1.234,50". Devolve NaN se não for um número.
export function lerValor(texto) {
  const limpo = String(texto ?? '').trim()
  return Number(limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo)
}

// "2026-10-28" -> "28/10/2026", sem passar por Date (evita erro de fuso horário).
export function formatarData(dataIso) {
  if (!dataIso) return ''
  const [ano, mes, dia] = dataIso.split('-')
  return `${dia}/${mes}/${ano}`
}

// Data de hoje no fuso do navegador, no formato AAAA-MM-DD.
export function hojeIso() {
  const agora = new Date()
  return new Date(agora.getTime() - agora.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

// Chama uma Edge Function e transforma a resposta de erro em uma mensagem legível.
export async function chamarFuncao(nome, corpo) {
  const { data, error } = await supabase.functions.invoke(nome, { body: corpo })
  if (error) {
    const detalhe = await error.context?.json?.().catch(() => null)
    throw new Error(detalhe?.erro ?? 'Não foi possível concluir agora. Tente de novo.')
  }
  return data
}

// ---------------------------------------------------------------------------
// Ofertas para o consumidor (telas 1, 2 e 3)
// ---------------------------------------------------------------------------

export const PRAZOS_VALIDADE = [3, 7, 15, 30]

export const ORDENACOES = {
  validade: 'Vence primeiro',
  desconto: 'Maior desconto',
  preco: 'Menor preço',
}

const CAMPOS_CARTAO = `id, nome_produto, url_imagem, data_validade, preco_original, preco_promocional,
  estabelecimento!inner(nome_fantasia, bairro)`

const CAMPOS_DETALHES = `id, nome_produto, marca, categoria, url_imagem, data_validade, preco_original,
  preco_promocional, quantidade, estabelecimento_id,
  estabelecimento!inner(nome_fantasia, logradouro, numero, bairro, cidade, uf, horario_funcionamento, formas_pagamento)`

// Data daqui a N dias, no formato AAAA-MM-DD. O meio-dia evita erro na mudança de fuso.
function dataDaquiA(dias) {
  const data = new Date(`${hojeIso()}T12:00:00Z`)
  data.setUTCDate(data.getUTCDate() + dias)
  return data.toISOString().slice(0, 10)
}

export function diasAteVencer(dataIso) {
  return Math.round((Date.parse(dataIso) - Date.parse(hojeIso())) / 86_400_000)
}

export function textoVencimento(dataIso) {
  const dias = diasAteVencer(dataIso)
  if (dias === 0) return 'Vence hoje'
  if (dias === 1) return 'Vence amanhã'
  return `Vence em ${dias} dias`
}

export function percentualDesconto(oferta) {
  return Math.round((1 - oferta.preco_promocional / oferta.preco_original) * 100)
}

// Só o que o consumidor pode comprar: ativa, com estoque e dentro da validade.
// A tarefa agendada só marca as vencidas à meia-noite, por isso a data também é conferida aqui.
function consultaDisponiveis(campos) {
  if (!supabase) throw new Error('Supabase não configurado: preencha o arquivo .env.')
  return supabase
    .from('oferta')
    .select(campos)
    .eq('status', 'ATIVA')
    .gt('quantidade', 0)
    .gte('data_validade', hojeIso())
}

export async function buscarOfertasDisponiveis({ busca, categoria, bairro, prazo }) {
  let consulta = consultaDisponiveis(CAMPOS_CARTAO).order('data_validade')
  if (busca) consulta = consulta.ilike('nome_produto', `%${busca.replace(/[%_\\]/g, '\\$&')}%`)
  if (categoria) consulta = consulta.eq('categoria', categoria)
  if (bairro) consulta = consulta.eq('estabelecimento.bairro', bairro)
  if (prazo) consulta = consulta.lte('data_validade', dataDaquiA(Number(prazo)))

  const { data, error } = await consulta
  if (error) throw error
  return data
}

// Bairros que têm alguma oferta disponível, para o filtro não mostrar opções vazias.
export async function buscarBairrosComOfertas() {
  const { data, error } = await consultaDisponiveis('estabelecimento!inner(bairro)')
  if (error) throw error
  return [...new Set(data.map((oferta) => oferta.estabelecimento.bairro))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

// Devolve null se a oferta não existir ou não estiver mais disponível.
export async function buscarOfertaDisponivel(id) {
  if (!/^\d+$/.test(id)) return null
  const { data, error } = await consultaDisponiveis(CAMPOS_DETALHES).eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

const CAMPOS_CARRINHO = `id, nome_produto, url_imagem, data_validade, preco_original, preco_promocional, quantidade,
  estabelecimento_id, estabelecimento!inner(nome_fantasia, bairro)`

// Ofertas do carrinho que ainda estão disponíveis. As que faltarem na resposta saíram do ar.
export async function buscarOfertasDoCarrinho(ids) {
  if (ids.length === 0) return []
  const { data, error } = await consultaDisponiveis(CAMPOS_CARRINHO).in('id', ids)
  if (error) throw error
  return data
}

export function ordenarOfertas(ofertas, ordem) {
  if (ordem === 'desconto') return [...ofertas].sort((a, b) => percentualDesconto(b) - percentualDesconto(a))
  if (ordem === 'preco') return [...ofertas].sort((a, b) => a.preco_promocional - b.preco_promocional)
  return ofertas
}
