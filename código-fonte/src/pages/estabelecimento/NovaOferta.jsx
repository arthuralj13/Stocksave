import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import Campo from '../../components/Campo'
import { supabase } from '../../lib/supabase'
import { enviarFotoProduto } from '../../lib/imagem'
import { CATEGORIAS, chamarFuncao, formatarData, formatarMoeda, hojeIso, lerValor } from '../../lib/oferta'

// Cadastro de oferta em 4 etapas (RNF-04): foto → dados → preço → publicar.
const ETAPAS = ['Fotos do produto', 'Revisar dados', 'Preço', 'Resumo e publicação']

const FOTOS = [
  { tipo: 'frente', titulo: 'Frente do produto', dica: 'Toque para fotografar, com nome e marca visíveis' },
  { tipo: 'validade', titulo: 'Data de validade (opcional)', dica: 'Toque para fotografar a data de perto' },
]

// Abaixo disso, avisamos o responsável para conferir com mais atenção.
const CONFIANCA_BAIXA = 0.6

// Telas 9, 10 e 11 · RF-03 a RF-06
export default function NovaOferta() {
  const navigate = useNavigate()
  const { estabelecimentoId } = useOutletContext()

  const [etapa, setEtapa] = useState(0)
  const [fotos, setFotos] = useState({ frente: null, validade: null })
  const [reconhecimento, setReconhecimento] = useState(null)
  const [dados, setDados] = useState({
    nome_produto: '', marca: '', categoria: '', data_validade: '', preco_original: '', quantidade: '1',
  })
  const [sugestao, setSugestao] = useState(null)
  const [precoPromocional, setPrecoPromocional] = useState('')
  const [carregando, setCarregando] = useState('')
  const [erro, setErro] = useState('')

  // Envolve cada ação assíncrona com a mensagem de carregamento e o tratamento de erro.
  async function executar(mensagem, acao) {
    setErro('')
    setCarregando(mensagem)
    try {
      await acao()
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando('')
    }
  }

  function escolherFoto(tipo, evento) {
    const arquivo = evento.target.files?.[0]
    if (!arquivo) return
    if (fotos[tipo]) URL.revokeObjectURL(fotos[tipo].previa)
    setFotos((atual) => ({ ...atual, [tipo]: { arquivo, previa: URL.createObjectURL(arquivo) } }))
    setErro('')
  }

  // Se a análise falhar, a nova tentativa reaproveita a foto já enviada.
  async function enviarFoto(tipo) {
    const foto = fotos[tipo]
    if (!foto) return null
    if (foto.caminho) return foto.caminho

    const caminho = await enviarFotoProduto(estabelecimentoId, foto.arquivo)
    setFotos((atual) => ({ ...atual, [tipo]: { ...atual[tipo], caminho } }))
    return caminho
  }

  // Etapa 1 → 2: envia as fotos e pede a análise da IA.
  function analisarFotos() {
    executar('Analisando...', async () => {
      const [caminhoFrente, caminhoValidade] = await Promise.all([
        enviarFoto('frente'),
        enviarFoto('validade'),
      ])

      const resultado = await chamarFuncao('analisar-produto', {
        caminho_frente: caminhoFrente,
        caminho_validade: caminhoValidade,
      })
      setReconhecimento(resultado)
      setDados((atual) => ({
        ...atual,
        nome_produto: resultado.nome_identificado ?? '',
        marca: resultado.marca_identificada ?? '',
        categoria: resultado.categoria_identificada ?? '',
        data_validade: resultado.validade_identificada ?? '',
      }))
      setEtapa(1)
    })
  }

  function alterarDado(evento) {
    const { name, value } = evento.target
    setDados((atual) => ({ ...atual, [name]: value }))
  }

  // Etapa 2 → 3: confere os dados e pede a sugestão de preço.
  function confirmarDados(evento) {
    evento.preventDefault()
    const precoOriginal = lerValor(dados.preco_original)
    if (!(precoOriginal > 0)) return setErro('Informe o preço original, por exemplo 12,90.')
    if (!dados.data_validade) return setErro('Informe a data de validade.')
    if (dados.data_validade < hojeIso()) return setErro('Este produto já está vencido e não pode ser anunciado.')
    if (!(Number(dados.quantidade) >= 1)) return setErro('Informe a quantidade disponível.')

    executar('Calculando o preço sugerido...', async () => {
      const resultado = await chamarFuncao('sugerir-preco', {
        reconhecimento_id: reconhecimento.id,
        data_validade: dados.data_validade,
        preco_original: precoOriginal,
      })
      setSugestao(resultado)
      setPrecoPromocional(String(resultado.preco_sugerido).replace('.', ','))
      setEtapa(2)
    })
  }

  // Etapa 3 → 4: aceita ou altera o preço.
  function confirmarPreco(evento) {
    evento.preventDefault()
    const preco = lerValor(precoPromocional)
    if (!(preco > 0)) return setErro('Informe o preço promocional.')
    if (preco > lerValor(dados.preco_original)) return setErro('O preço promocional não pode ser maior que o original.')
    setErro('')
    setEtapa(3)
  }

  // Etapa 4: grava a oferta, publicada ou como rascunho.
  function salvar(status) {
    executar(status === 'ATIVA' ? 'Publicando...' : 'Salvando rascunho...', async () => {
      const { error } = await supabase.from('oferta').insert({
        estabelecimento_id: estabelecimentoId,
        reconhecimento_ia_id: reconhecimento.id,
        nome_produto: dados.nome_produto.trim(),
        marca: dados.marca.trim() || null,
        categoria: dados.categoria || null,
        url_imagem: reconhecimento.url_imagem,
        data_validade: dados.data_validade,
        preco_original: lerValor(dados.preco_original),
        preco_sugerido: sugestao.preco_sugerido,
        preco_promocional: lerValor(precoPromocional),
        quantidade: Number(dados.quantidade),
        status,
        publicada_em: status === 'ATIVA' ? new Date().toISOString() : null,
      })
      if (error) throw new Error('Não foi possível salvar a oferta. Tente de novo.')
      navigate('/estabelecimento/painel')
    })
  }

  // Marca os campos que ainda estão com o valor lido pela IA.
  const veioDaIa = (campo, valorIa) => valorIa && dados[campo] === valorIa
  const seloIa = (campo, valorIa) => (veioDaIa(campo, valorIa) ? <span className="selo-ia">IA</span> : null)

  return (
    <section className="pagina formulario">
      <ol className="etapas" aria-label="Etapas">
        {ETAPAS.map((titulo, indice) => (
          <li key={titulo} className={indice === etapa ? 'atual' : indice < etapa ? 'feita' : ''}>
            <span>{indice + 1}</span> {titulo}
          </li>
        ))}
      </ol>

      {etapa === 0 && (
        <>
          <h1>Fotos do produto</h1>
          <p className="subtitulo">
            A validade costuma ficar em outro lado da embalagem. Se for o caso, tire uma segunda foto, bem de perto.
          </p>

          <div className="seletores-foto">
            {FOTOS.map(({ tipo, titulo, dica }) => (
              <div key={tipo}>
                <p className="titulo-foto">{titulo}</p>
                <label className="seletor-foto">
                  {fotos[tipo] ? <img src={fotos[tipo].previa} alt={`Prévia: ${titulo}`} /> : <span>{dica}</span>}
                  <input type="file" accept="image/*" capture="environment" hidden
                    onChange={(evento) => escolherFoto(tipo, evento)} />
                </label>
              </div>
            ))}
          </div>

          {erro && <p className="erro" role="alert">{erro}</p>}
          <button type="button" className="botao-largo" disabled={!fotos.frente || !!carregando} onClick={analisarFotos}>
            {carregando || 'Analisar fotos'}
          </button>
        </>
      )}

      {etapa === 1 && (
        <form onSubmit={confirmarDados}>
          <h1>Revisar dados</h1>
          <p className="subtitulo">
            Confira o que a IA identificou. Os campos marcados com <span className="selo-ia">IA</span> foram
            preenchidos automaticamente.
          </p>
          {reconhecimento.confianca !== null && reconhecimento.confianca < CONFIANCA_BAIXA && (
            <p className="aviso">A IA teve dificuldade para ler as fotos. Confira os dados com atenção.</p>
          )}
          {!reconhecimento.validade_identificada && (
            <p className="aviso">A IA não encontrou a data de validade. Digite a data ou troque as fotos.</p>
          )}
          {reconhecimento.url_imagem_validade && (
            <p className="dica">
              <a href={reconhecimento.url_imagem_validade} target="_blank" rel="noreferrer">
                Abrir a foto da validade para conferir a data
              </a>
            </p>
          )}

          <div className="dados-com-foto">
            <img src={reconhecimento.url_imagem} alt="Foto do produto" />
            <div>
              <Campo rotulo={<>Nome do produto {seloIa('nome_produto', reconhecimento.nome_identificado)}</>}
                name="nome_produto" maxLength={150} value={dados.nome_produto} onChange={alterarDado} />
              <Campo rotulo={<>Marca {seloIa('marca', reconhecimento.marca_identificada)}</>}
                opcional name="marca" maxLength={80} value={dados.marca} onChange={alterarDado} />
            </div>
          </div>

          <div className="grupo">
            <label className="campo">
              <span>Categoria {seloIa('categoria', reconhecimento.categoria_identificada)}</span>
              <select name="categoria" value={dados.categoria} onChange={alterarDado} required>
                <option value="">Selecione</option>
                {CATEGORIAS.map((categoria) => <option key={categoria}>{categoria}</option>)}
              </select>
            </label>
            <Campo rotulo={<>Data de validade {seloIa('data_validade', reconhecimento.validade_identificada)}</>}
              name="data_validade" type="date" min={hojeIso()} value={dados.data_validade} onChange={alterarDado} />
          </div>

          <div className="grupo">
            <Campo rotulo="Preço original (R$)" name="preco_original" inputMode="decimal" placeholder="12,90"
              value={dados.preco_original} onChange={alterarDado} />
            <Campo rotulo="Quantidade disponível" name="quantidade" type="number" min={1} step={1}
              value={dados.quantidade} onChange={alterarDado} />
          </div>

          {erro && <p className="erro" role="alert">{erro}</p>}
          <div className="acoes">
            <button type="button" className="secundario" onClick={() => setEtapa(0)}>Trocar fotos</button>
            <button type="submit" disabled={!!carregando}>{carregando || 'Avançar'}</button>
          </div>
        </form>
      )}

      {etapa === 2 && (
        <form onSubmit={confirmarPreco}>
          <h1>Preço</h1>
          <div className="sugestao-preco">
            <p>Preço original: <s>{formatarMoeda(lerValor(dados.preco_original))}</s></p>
            <p className="valor-sugerido">Sugerido: {formatarMoeda(sugestao.preco_sugerido)}</p>
            <p className="dica">
              {Math.round(sugestao.desconto * 100)}% de desconto porque{' '}
              {sugestao.dias === 0 ? 'o produto vence hoje' : `faltam ${sugestao.dias} dia${sugestao.dias > 1 ? 's' : ''} para o vencimento`}.
            </p>
          </div>

          <Campo rotulo="Preço promocional (R$)" name="preco_promocional" inputMode="decimal"
            value={precoPromocional} onChange={(e) => setPrecoPromocional(e.target.value)} />
          <p className="dica">Você pode aceitar o valor sugerido ou digitar outro.</p>

          {erro && <p className="erro" role="alert">{erro}</p>}
          <div className="acoes">
            <button type="button" className="secundario" onClick={() => setEtapa(1)}>Voltar</button>
            <button type="submit">Avançar</button>
          </div>
        </form>
      )}

      {etapa === 3 && (
        <>
          <h1>Resumo</h1>
          <article className="cartao-oferta">
            <img src={reconhecimento.url_imagem} alt={dados.nome_produto} />
            <div>
              <h2>{dados.nome_produto}</h2>
              <p className="dica">{[dados.marca, dados.categoria].filter(Boolean).join(' · ')}</p>
              <p><s>{formatarMoeda(lerValor(dados.preco_original))}</s> <strong>{formatarMoeda(lerValor(precoPromocional))}</strong></p>
              <p>Validade: {formatarData(dados.data_validade)} · {dados.quantidade} unidade(s)</p>
            </div>
          </article>

          {erro && <p className="erro" role="alert">{erro}</p>}
          <div className="acoes">
            <button type="button" className="secundario" onClick={() => setEtapa(2)} disabled={!!carregando}>Voltar</button>
            <button type="button" className="secundario" onClick={() => salvar('RASCUNHO')} disabled={!!carregando}>
              Salvar rascunho
            </button>
            <button type="button" onClick={() => salvar('ATIVA')} disabled={!!carregando}>{carregando || 'Publicar'}</button>
          </div>
        </>
      )}
    </section>
  )
}
