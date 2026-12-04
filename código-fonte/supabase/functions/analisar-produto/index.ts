// Edge Function "analisar-produto" (RF-03, RNF-03)
// Recebe os caminhos das fotos no bucket "produtos" (frente e, opcionalmente, validade),
// pede ao Gemini para ler o rótulo e grava o resultado em reconhecimento_ia.
import { encodeBase64 } from 'jsr:@std/encoding@1/base64'
import { clienteDoUsuario, corsHeaders, responder } from '../_shared/http.ts'

// Se o modelo principal estiver sobrecarregado ou demorar demais, tenta o reserva.
const MODELOS = [
  Deno.env.get('GEMINI_MODEL') ?? 'gemini-3.8-flash',
  Deno.env.get('GEMINI_MODEL_RESERVA') ?? 'gemini-3.6-flash',
]
const TEMPO_MAXIMO_POR_MODELO_MS = 25_000

// Mesma lista usada no front-end (src/lib/oferta.js).
const CATEGORIAS = [
  'Laticínios', 'Padaria', 'Bebidas', 'Frios e embutidos', 'Carnes', 'Hortifrúti',
  'Mercearia', 'Congelados', 'Doces e biscoitos', 'Higiene e limpeza', 'Outros',
]

const INSTRUCOES = `Você analisa fotos de um produto vendido em um mercado brasileiro.
Cada foto vem precedida de um texto dizendo o que ela mostra. Use todas as fotos em conjunto.
Responda em JSON com:
- nome: nome do produto como o consumidor o reconhece, com peso ou volume se aparecer (ex.: "Iogurte Natural Integral 170 g");
- marca;
- categoria: exatamente uma destas opções: ${CATEGORIAS.join(', ')};
- validade: data de validade no formato AAAA-MM-DD;
- confianca: número de 0 a 1 indicando o quanto você tem certeza da leitura, principalmente da validade.

Como ler a validade:
- Procure indicações como "VAL", "Validade", "Consumir até", "Consumir antes de", "V:" ou "EXP".
- Nunca use a data de fabricação ("FAB", "F:", "Fabricação", "MFG") nem o lote ("L:", "Lote") como validade.
- As datas estão no padrão brasileiro: dia/mês/ano (DD/MM/AA ou DD/MM/AAAA). Ano com dois dígitos pertence aos anos 2000.
- Se houver só mês e ano (MM/AA), use o último dia do mês.
- Se houver duas datas sem indicação, a validade é a mais distante.

Não invente informações: deixe vazio o que não estiver visível ou legível.`

const ESQUEMA_RESPOSTA = {
  type: 'OBJECT',
  properties: {
    nome: { type: 'STRING' },
    marca: { type: 'STRING' },
    categoria: { type: 'STRING', enum: CATEGORIAS },
    validade: { type: 'STRING' },
    confianca: { type: 'NUMBER' },
  },
  required: ['nome', 'marca', 'categoria', 'validade', 'confianca'],
}

const textoOuNull = (valor: unknown, tamanho: number) =>
  typeof valor === 'string' && valor.trim() ? valor.trim().slice(0, tamanho) : null

const dataOuNull = (valor: unknown) =>
  typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor) && !isNaN(Date.parse(valor)) ? valor : null

class FotoNaoEncontrada extends Error {}

// Devolve a resposta do primeiro modelo que funcionar, ou null se todos falharem.
async function chamarGemini(partes: unknown[]) {
  for (const modelo of MODELOS) {
    try {
      const resposta = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY')! },
          body: JSON.stringify({
            contents: [{ parts: partes }],
            generationConfig: { responseMimeType: 'application/json', responseSchema: ESQUEMA_RESPOSTA },
          }),
          signal: AbortSignal.timeout(TEMPO_MAXIMO_POR_MODELO_MS),
        },
      )
      if (resposta.ok) return await resposta.json()
      console.error('Gemini', modelo, resposta.status, await resposta.text())
    } catch (erro) {
      console.error('Gemini', modelo, erro)
    }
  }
  return null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const inicio = Date.now()

  try {
    const { caminho_frente, caminho_validade } = await req.json()
    if (typeof caminho_frente !== 'string' || !caminho_frente) {
      return responder({ erro: 'Envie a foto da frente do produto.' }, 400)
    }

    const supabase = clienteDoUsuario(req)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return responder({ erro: 'Sua sessão expirou. Entre novamente.' }, 401)

    const baixarFoto = async (caminho: string) => {
      const url = supabase.storage.from('produtos').getPublicUrl(caminho).data.publicUrl
      const foto = await fetch(url)
      if (!foto.ok) throw new FotoNaoEncontrada()
      return {
        url,
        parte: {
          inline_data: {
            mime_type: foto.headers.get('content-type') ?? 'image/jpeg',
            data: encodeBase64(new Uint8Array(await foto.arrayBuffer())),
          },
        },
      }
    }

    const [frente, validade] = await Promise.all([
      baixarFoto(caminho_frente),
      typeof caminho_validade === 'string' && caminho_validade ? baixarFoto(caminho_validade) : null,
    ])

    const corpo = await chamarGemini([
      { text: 'Foto da frente do produto:' },
      frente.parte,
      ...(validade ? [{ text: 'Foto da parte da embalagem onde está a data de validade:' }, validade.parte] : []),
      { text: INSTRUCOES },
    ])
    if (!corpo) {
      return responder({ erro: 'O serviço de IA está indisponível no momento. Tente de novo em instantes.' }, 502)
    }

    const texto = corpo.candidates?.[0]?.content?.parts?.find((parte: { text?: string }) => parte.text)?.text
    const lido = JSON.parse(texto ?? '{}')

    const confianca = typeof lido.confianca === 'number' ? Math.min(1, Math.max(0, lido.confianca)) : null
    const { data: reconhecimento, error } = await supabase
      .from('reconhecimento_ia')
      .insert({
        responsavel_id: user.id,
        url_imagem: frente.url,
        url_imagem_validade: validade?.url ?? null,
        nome_identificado: textoOuNull(lido.nome, 150),
        marca_identificada: textoOuNull(lido.marca, 80),
        categoria_identificada: CATEGORIAS.includes(lido.categoria) ? lido.categoria : null,
        validade_identificada: dataOuNull(lido.validade),
        confianca: confianca === null ? null : Math.round(confianca * 1000) / 1000,
        tempo_processamento_ms: Date.now() - inicio,
      })
      .select()
      .single()
    if (error) throw error

    return responder(reconhecimento)
  } catch (erro) {
    if (erro instanceof FotoNaoEncontrada) return responder({ erro: 'Foto não encontrada. Envie novamente.' }, 400)
    console.error(erro)
    return responder({ erro: 'Não foi possível analisar a foto. Tente de novo.' }, 500)
  }
})
