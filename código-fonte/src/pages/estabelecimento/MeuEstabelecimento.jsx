import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import Campo from '../../components/Campo'
import { UFS, buscarEnderecoPorCep } from '../../lib/estabelecimento'
import { formatarCep, formatarCnpj, formatarTelefone, somenteNumeros, telefoneValido } from '../../lib/formatos'
import { supabase } from '../../lib/supabase'
import Icone from '../../components/Icone'

const MASCARAS = { telefone: formatarTelefone, cep: formatarCep }

const vazioParaNull = (texto) => texto.trim() || null

function validar(form) {
  for (const [campo, rotulo] of [['nome_fantasia', 'o nome do estabelecimento'], ['logradouro', 'a rua ou avenida'],
    ['bairro', 'o bairro'], ['cidade', 'a cidade']]) {
    if (!form[campo].trim()) return `Informe ${rotulo}.`
  }
  if (!telefoneValido(form.telefone)) return 'O telefone da loja precisa ter DDD + número, por exemplo (31) 3333-4444.'
  if (somenteNumeros(form.cep).length !== 8) return 'O CEP precisa ter 8 números.'
  return null
}

function FormularioEstabelecimento({ inicial, estabelecimentoId }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    nome_fantasia: inicial.nome_fantasia,
    razao_social: inicial.razao_social ?? '',
    telefone: formatarTelefone(inicial.telefone),
    email: inicial.email ?? '',
    cep: formatarCep(inicial.cep),
    logradouro: inicial.logradouro,
    numero: inicial.numero ?? '',
    bairro: inicial.bairro,
    cidade: inicial.cidade,
    uf: inicial.uf,
    horario_funcionamento: inicial.horario_funcionamento ?? '',
    formas_pagamento: inicial.formas_pagamento ?? '',
  })
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  function alterar(evento) {
    const { name, value } = evento.target
    const mascara = MASCARAS[name]
    setForm((atual) => ({ ...atual, [name]: mascara ? mascara(value) : value }))
    setSucesso('')
  }

  async function buscarCep() {
    const cep = somenteNumeros(form.cep)
    if (cep.length !== 8 || cep === inicial.cep) return
    const endereco = await buscarEnderecoPorCep(cep)
    if (!endereco) return
    setForm((atual) => ({
      ...atual,
      logradouro: endereco.logradouro || atual.logradouro,
      bairro: endereco.bairro || atual.bairro,
      cidade: endereco.localidade || atual.cidade,
      uf: endereco.uf || atual.uf,
    }))
  }

  async function salvar(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')

    const problema = validar(form)
    if (problema) return setErro(problema)

    setSalvando(true)
    try {
      // Só colunas que o banco permite alterar; o CNPJ fica de fora.
      const { data, error } = await supabase
        .from('estabelecimento')
        .update({
          nome_fantasia: form.nome_fantasia.trim(),
          razao_social: vazioParaNull(form.razao_social),
          telefone: somenteNumeros(form.telefone),
          email: vazioParaNull(form.email),
          cep: somenteNumeros(form.cep),
          logradouro: form.logradouro.trim(),
          numero: vazioParaNull(form.numero),
          bairro: form.bairro.trim(),
          cidade: form.cidade.trim(),
          uf: form.uf,
          horario_funcionamento: vazioParaNull(form.horario_funcionamento),
          formas_pagamento: vazioParaNull(form.formas_pagamento),
        })
        .eq('id', estabelecimentoId)
        .select('id')
      if (error || data.length === 0) throw new Error('Não foi possível salvar. Tente de novo.')
      setSucesso('Alterações salvas.')
    } catch (e) {
      setErro(e.message)
    } finally {
      setSalvando(false)
    }
  }

  async function sair() {
    await supabase.auth.signOut()
    navigate('/estabelecimento/login')
  }

  return (
    <form onSubmit={salvar}>
      <fieldset>
        <legend>Estabelecimento</legend>
        <Campo rotulo="Nome do estabelecimento" name="nome_fantasia" maxLength={120} value={form.nome_fantasia} onChange={alterar} />
        <Campo rotulo="Razão social" opcional name="razao_social" maxLength={150} value={form.razao_social} onChange={alterar} />
        <div className="grupo">
          <Campo rotulo="CNPJ" name="cnpj" value={formatarCnpj(inicial.cnpj)} disabled />
          <Campo rotulo="Telefone" name="telefone" type="tel" inputMode="numeric" placeholder="(31) 3333-4444"
            value={form.telefone} onChange={alterar} />
        </div>
        <p className="dica">O CNPJ não pode ser alterado depois do cadastro.</p>
        <Campo rotulo="E-mail da loja" opcional name="email" type="email" maxLength={150} value={form.email} onChange={alterar} />
      </fieldset>

      <fieldset>
        <legend>Endereço</legend>
        <div className="grupo">
          <Campo rotulo="CEP" name="cep" inputMode="numeric" placeholder="00000-000" value={form.cep}
            onChange={alterar} onBlur={buscarCep} />
          <Campo rotulo="Número" opcional name="numero" maxLength={10} value={form.numero} onChange={alterar} />
        </div>
        <Campo rotulo="Rua / avenida" name="logradouro" maxLength={150} value={form.logradouro} onChange={alterar} />
        <Campo rotulo="Bairro" name="bairro" maxLength={80} value={form.bairro} onChange={alterar} />
        <div className="grupo">
          <Campo rotulo="Cidade" name="cidade" maxLength={80} value={form.cidade} onChange={alterar} />
          <label className="campo">
            <span>UF</span>
            <select name="uf" value={form.uf} onChange={alterar} required>
              {UFS.map((uf) => <option key={uf}>{uf}</option>)}
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Informações para o consumidor</legend>
        <Campo rotulo="Horário de funcionamento" opcional name="horario_funcionamento" maxLength={200}
          placeholder="Seg a sáb, 8h às 20h" value={form.horario_funcionamento} onChange={alterar} />
        <Campo rotulo="Formas de pagamento aceitas" opcional name="formas_pagamento" maxLength={200}
          placeholder="Pix, dinheiro, cartão na retirada" value={form.formas_pagamento} onChange={alterar} />
        <p className="dica">Apenas informativo: o pagamento é combinado com o consumidor no chat.</p>
      </fieldset>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {sucesso && <p className="sucesso" role="status">{sucesso}</p>}

      <div className="botoes-empilhados">
        <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alterações'}</button>
        <button type="button" className="secundario botao-largo" onClick={sair}>Sair da conta</button>
      </div>
    </form>
  )
}

// Tela 14 · RF-13
export default function MeuEstabelecimento() {
  const { estabelecimentoId } = useOutletContext()
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    let ativo = true
    supabase.from('estabelecimento').select('*').eq('id', estabelecimentoId).maybeSingle().then(({ data, error }) => {
      if (ativo) setResultado({ estabelecimento: data, erro: !!error || !data })
    })
    return () => { ativo = false }
  }, [estabelecimentoId])

  return (
    <section className="pagina formulario">
      <Link to="/estabelecimento/painel" className="voltar"><Icone nome="voltar" tamanho={18} /> Painel</Link>
      <h1>Meu estabelecimento</h1>

      {!resultado && <p className="dica">Carregando...</p>}
      {resultado?.erro && <p className="erro" role="alert">Não foi possível carregar os dados da loja. Tente de novo.</p>}
      {resultado && !resultado.erro && (
        <FormularioEstabelecimento inicial={resultado.estabelecimento} estabelecimentoId={estabelecimentoId} />
      )}
    </section>
  )
}
