// Edge Function "sugerir-preco" (RF-05)
// Calcula o preço promocional pela proximidade do vencimento e registra a sugestão no reconhecimento.
import { clienteDeServico, clienteDoUsuario, corsHeaders, responder } from '../_shared/http.ts'

// Regra de desconto definida pela equipe. Para mudar a política de preços, altere só esta tabela.
const FAIXAS_DE_DESCONTO = [
  { ateDias: 0, desconto: 0.6 },         // vence hoje
  { ateDias: 2, desconto: 0.5 },         // faltam 1 ou 2 dias
  { ateDias: 6, desconto: 0.35 },        // faltam de 3 a 6 dias
  { ateDias: Infinity, desconto: 0.2 },  // faltam 7 dias ou mais
]

// Data de hoje no horário de Brasília, no formato AAAA-MM-DD.
const hojeEmBrasilia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { reconhecimento_id, data_validade, preco_original } = await req.json()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data_validade ?? '')) return responder({ erro: 'Informe a data de validade.' }, 400)
    if (typeof preco_original !== 'number' || preco_original <= 0) {
      return responder({ erro: 'Informe o preço original.' }, 400)
    }

    // A regra de acesso só devolve o reconhecimento se ele for do usuário logado.
    const { data: reconhecimento } = await clienteDoUsuario(req)
      .from('reconhecimento_ia').select('id').eq('id', reconhecimento_id).maybeSingle()
    if (!reconhecimento) return responder({ erro: 'Reconhecimento não encontrado.' }, 404)

    const dias = Math.round((Date.parse(data_validade) - Date.parse(hojeEmBrasilia())) / 86_400_000)
    if (dias < 0) return responder({ erro: 'Este produto já está vencido e não pode ser anunciado.' }, 400)

    const { desconto } = FAIXAS_DE_DESCONTO.find((faixa) => dias <= faixa.ateDias)!
    const precoSugerido = Math.max(0.01, Math.round(preco_original * (1 - desconto) * 100) / 100)

    // reconhecimento_ia não pode ser alterado pelo usuário; só esta função grava a sugestão.
    const { error } = await clienteDeServico()
      .from('reconhecimento_ia').update({ preco_sugerido: precoSugerido }).eq('id', reconhecimento.id)
    if (error) throw error

    return responder({ preco_sugerido: precoSugerido, desconto, dias })
  } catch (erro) {
    console.error(erro)
    return responder({ erro: 'Não foi possível calcular o preço sugerido.' }, 500)
  }
})
