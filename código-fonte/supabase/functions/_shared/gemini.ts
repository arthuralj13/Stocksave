// Chamada de texto ao Google Gemini. Se um modelo estiver sobrecarregado ou demorar demais, tenta o próximo da lista.
const MODELOS_PADRAO = [
  Deno.env.get('GEMINI_MODEL') ?? 'gemini-3.8-flash',
  Deno.env.get('GEMINI_MODEL_RESERVA') ?? 'gemini-3.6-flash',
]

// Recebe o corpo do generateContent (contents, systemInstruction...). Devolve o texto da resposta, ou null se todos falharem.
export async function gerarTexto(
  corpo: Record<string, unknown>,
  { modelos = MODELOS_PADRAO, tempoMaximoPorModeloMs = 25_000 } = {},
): Promise<string | null> {
  for (const modelo of modelos) {
    try {
      const resposta = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': Deno.env.get('GEMINI_API_KEY')! },
          body: JSON.stringify(corpo),
          signal: AbortSignal.timeout(tempoMaximoPorModeloMs),
        },
      )
      if (!resposta.ok) {
        console.error('Gemini', modelo, resposta.status, await resposta.text())
        continue
      }
      const dados = await resposta.json()
      const texto = dados.candidates?.[0]?.content?.parts
        ?.filter((parte: { text?: string }) => parte.text)
        .map((parte: { text: string }) => parte.text)
        .join('')
      if (texto) return texto
      console.error('Gemini', modelo, 'resposta sem texto', JSON.stringify(dados).slice(0, 500))
    } catch (erro) {
      console.error('Gemini', modelo, erro)
    }
  }
  return null
}
