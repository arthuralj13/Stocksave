import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import Campo from '../../components/Campo'
import { enviarFotoProduto } from '../../lib/imagem'
import { CATEGORIAS, chamarFuncao, formatarMoeda, hojeIso, lerValor } from '../../lib/oferta'
import { supabase } from '../../lib/supabase'
import Icone from '../../components/Icone'

const ROTULO_STATUS = { ATIVA: 'Ativa', RASCUNHO: 'Rascunho', ENCERRADA: 'Encerrada', VENCIDA: 'Vencida' }

const valorParaTexto = (valor) => (valor === null || valor === undefined ? '' : Number(valor).toFixed(2).replace('.', ','))

function validar(form) {
  if (!form.nome_produto.trim()) return 'Informe o nome do produto.'
  if (!form.data_validade) return 'Informe a data de validade.'
  if (form.data_validade < hojeIso()) return 'A data de validade já passou. Corrija a data ou encerre a oferta.'
  const original = lerValor(form.preco_original)
  const promocional = lerValor(form.preco_promocional)
  if (!(original > 0)) return 'Informe o preço original, por exemplo 12,90.'
  if (!(promocional > 0)) return 'Informe o preço final.'
  if (promocional > original) return 'O preço final não pode ser maior que o original.'
  if (!Number.isInteger(Number(form.quantidade)) || Number(form.quantidade) < 0) return 'Informe a quantidade disponível.'
  return null
}

function FormularioOferta({ ofertaInicial, estabelecimentoId }) {
  const [status, setStatus] = useState(ofertaInicial.status)
  const [form, setForm] = useState({
    nome_produto: ofertaInicial.nome_produto,
    marca: ofertaInicial.marca ?? '',
    categoria: ofertaInicial.categoria ?? '',
    data_validade: ofertaInicial.data_validade,
    quantidade: String(ofertaInicial.quantidade),
    preco_original: valorParaTexto(ofertaInicial.preco_original),
    preco_promocional: valorParaTexto(ofertaInicial.preco_promocional),
  })
  const [precoSugerido, setPrecoSugerido] = useState(ofertaInicial.preco_sugerido)
  const [urlImagem, setUrlImagem] = useState(ofertaInicial.url_imagem)
  const [fotoNova, setFotoNova] = useState(null)
  const [carregando, setCarregando] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  const editavel = status === 'ATIVA' || status === 'RASCUNHO'

  function alterar(evento) {
    const { name, value } = evento.target
    setForm((atual) => ({ ...atual, [name]: value }))
    setSucesso('')
  }

  function escolherFoto(evento) {
    const arquivo = evento.target.files?.[0]
    if (!arquivo) return
    if (fotoNova) URL.revokeObjectURL(fotoNova.previa)
    setFotoNova({ arquivo, previa: URL.createObjectURL(arquivo) })
    setSucesso('')
  }

  async function executar(mensagem, acao) {
    setErro('')
    setSucesso('')
    setCarregando(mensagem)
    try {
      await acao()
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando('')
    }
  }

  // Só altera se a oferta ainda estiver no status visto na tela (ex.: a tarefa agendada pode tê-la vencido).
  async function atualizar(campos) {
    const { data, error } = await supabase
      .from('oferta')
      .update(campos)
      .eq('id', ofertaInicial.id)
      .eq('status', status)
      .select('id')
    if (error) throw new Error('Não foi possível salvar. Tente de novo.')
    if (data.length === 0) throw new Error('Esta oferta mudou de situação. Atualize a página e confira.')
  }

  function recalcularPreco() {
    const original = lerValor(form.preco_original)
    if (!form.data_validade) return setErro('Informe a data de validade.')
    if (!(original > 0)) return setErro('Informe o preço original, por exemplo 12,90.')

    executar('Calculando...', async () => {
      const resultado = await chamarFuncao('sugerir-preco', {
        reconhecimento_id: ofertaInicial.reconhecimento_ia_id,
        data_validade: form.data_validade,
        preco_original: original,
      })
      setPrecoSugerido(resultado.preco_sugerido)
      setForm((atual) => ({ ...atual, preco_promocional: valorParaTexto(resultado.preco_sugerido) }))
      setSucesso(`Preço recalculado com ${Math.round(resultado.desconto * 100)}% de desconto. Salve para confirmar.`)
    })
  }

  // Grava o formulário; com "publicar", o rascunho também passa a aparecer para os consumidores.
  function salvar(publicar) {
    const problema = validar(form)
    if (problema) return setErro(problema)
    if (publicar && Number(form.quantidade) < 1) return setErro('Informe a quantidade disponível para publicar.')

    executar(publicar ? 'Publicando...' : 'Salvando...', async () => {
      let url = urlImagem
      if (fotoNova) {
        const caminho = await enviarFotoProduto(estabelecimentoId, fotoNova.arquivo)
        url = supabase.storage.from('produtos').getPublicUrl(caminho).data.publicUrl
        // Se a gravação abaixo falhar, a nova tentativa não reenvia a foto.
        setUrlImagem(url)
        setFotoNova(null)
      }

      await atualizar({
        nome_produto: form.nome_produto.trim(),
        marca: form.marca.trim() || null,
        categoria: form.categoria || null,
        data_validade: form.data_validade,
        quantidade: Number(form.quantidade),
        preco_original: lerValor(form.preco_original),
        preco_promocional: lerValor(form.preco_promocional),
        preco_sugerido: precoSugerido,
        url_imagem: url,
        ...(publicar ? { status: 'ATIVA', publicada_em: new Date().toISOString() } : {}),
      })
      if (publicar) setStatus('ATIVA')
      setSucesso(publicar ? 'Oferta publicada. Ela já aparece para os consumidores.' : 'Alterações salvas.')
    })
  }

  function encerrar() {
    if (!window.confirm('Encerrar esta oferta? Ela sai da lista pública e não poderá ser reaberta.')) return

    executar('Encerrando...', async () => {
      await atualizar({ status: 'ENCERRADA', encerrada_em: new Date().toISOString() })
      setStatus('ENCERRADA')
      setSucesso('Oferta encerrada. Ela está na aba "Encerradas" do painel.')
    })
  }

  return (
    <form onSubmit={(evento) => { evento.preventDefault(); salvar(false) }}>
      <div className="foto-e-status">
        <img src={fotoNova?.previa ?? urlImagem} alt={form.nome_produto} />
        <div>
          <span className={`selo-status ${status.toLowerCase()}`}>{ROTULO_STATUS[status]}</span>
          {editavel && (
            <label className="botao-arquivo">
              Trocar foto
              <input type="file" accept="image/*" capture="environment" hidden onChange={escolherFoto} />
            </label>
          )}
        </div>
      </div>

      {!editavel && <p className="aviso">Esta oferta está {ROTULO_STATUS[status].toLowerCase()} e não pode mais ser alterada.</p>}

      <fieldset className="sem-borda" disabled={!editavel || !!carregando}>
        <Campo rotulo="Nome do produto" name="nome_produto" maxLength={150} value={form.nome_produto} onChange={alterar} />
        <div className="grupo">
          <Campo rotulo="Marca" opcional name="marca" maxLength={80} value={form.marca} onChange={alterar} />
          <label className="campo">
            <span>Categoria</span>
            <select name="categoria" value={form.categoria} onChange={alterar} required>
              <option value="">Selecione</option>
              {CATEGORIAS.map((categoria) => <option key={categoria}>{categoria}</option>)}
            </select>
          </label>
        </div>
        <div className="grupo">
          <Campo rotulo="Validade" name="data_validade" type="date" value={form.data_validade} onChange={alterar} />
          <Campo rotulo="Quantidade" name="quantidade" type="number" min={0} step={1} value={form.quantidade} onChange={alterar} />
        </div>
        <div className="grupo">
          <Campo rotulo="Preço original (R$)" name="preco_original" inputMode="decimal" value={form.preco_original} onChange={alterar} />
          <Campo rotulo="Preço final (R$)" name="preco_promocional" inputMode="decimal" value={form.preco_promocional} onChange={alterar} />
        </div>

        {editavel && (
          <>
            {precoSugerido !== null && <p className="dica">Último preço sugerido: {formatarMoeda(precoSugerido)}</p>}
            <button type="button" className="secundario botao-largo" onClick={recalcularPreco}>Recalcular preço sugerido</button>
          </>
        )}
      </fieldset>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {sucesso && <p className="sucesso" role="status">{sucesso}</p>}

      {editavel && (
        <div className="botoes-empilhados">
          {status === 'RASCUNHO' && (
            <button type="button" className="botao-largo" disabled={!!carregando} onClick={() => salvar(true)}>Publicar oferta</button>
          )}
          <button type="submit" className={status === 'RASCUNHO' ? 'secundario botao-largo' : 'botao-largo'} disabled={!!carregando}>
            {carregando || 'Salvar alterações'}
          </button>
          <button type="button" className="secundario botao-largo" disabled={!!carregando} onClick={encerrar}>Encerrar oferta</button>
          <p className="dica">Ao encerrar, a oferta sai da lista pública e vai para a aba "Encerradas".</p>
        </div>
      )}
    </form>
  )
}

// Tela 12 · RF-07, RF-12
export default function EditarOferta() {
  const { id } = useParams()
  const { estabelecimentoId } = useOutletContext()
  const [resultado, setResultado] = useState({ id: null, oferta: null, erro: false })

  useEffect(() => {
    let ativo = true
    const consulta = /^\d+$/.test(id)
      ? supabase.from('oferta').select('*').eq('id', id).eq('estabelecimento_id', estabelecimentoId).maybeSingle()
      : Promise.resolve({ data: null, error: null })

    consulta.then(({ data, error }) => {
      if (ativo) setResultado({ id, oferta: data, erro: !!error })
    })
    return () => { ativo = false }
  }, [id, estabelecimentoId])

  const carregou = resultado.id === id

  return (
    <section className="pagina formulario">
      <Link to="/estabelecimento/painel" className="voltar"><Icone nome="voltar" tamanho={18} /> Painel</Link>
      <h1>Editar oferta</h1>

      {!carregou && <p className="dica">Carregando...</p>}
      {carregou && resultado.erro && <p className="erro" role="alert">Não foi possível carregar a oferta. Tente de novo.</p>}
      {carregou && !resultado.erro && !resultado.oferta && <p>Oferta não encontrada entre as ofertas da sua loja.</p>}
      {carregou && resultado.oferta && (
        <FormularioOferta key={resultado.oferta.id} ofertaInicial={resultado.oferta} estabelecimentoId={estabelecimentoId} />
      )}
    </section>
  )
}
