import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Campo from '../../components/Campo'
import { supabase } from '../../lib/supabase'
import { UFS, buscarEnderecoPorCep, concluirCadastroPendente, traduzirErro } from '../../lib/estabelecimento'
import {
  cnpjValido, formatarCep, formatarCnpj, formatarTelefone, normalizarCnpj, somenteNumeros, telefoneValido,
} from '../../lib/formatos'

const FORMULARIO_VAZIO = {
  nome: '', telefoneResponsavel: '', email: '', senha: '', confirmarSenha: '',
  nomeFantasia: '', razaoSocial: '', cnpj: '', telefone: '', emailLoja: '',
  cep: '', logradouro: '', numero: '', bairro: '', cidade: '', uf: '',
  horario: '', formasPagamento: '', aceite: false,
}

// Campos que recebem máscara enquanto o usuário digita.
const MASCARAS = {
  telefoneResponsavel: formatarTelefone,
  telefone: formatarTelefone,
  cnpj: formatarCnpj,
  cep: formatarCep,
}

const vazioParaNull = (texto) => texto.trim() || null

function validar(form) {
  if (form.telefoneResponsavel && !telefoneValido(form.telefoneResponsavel)) {
    return 'Seu telefone precisa ter DDD + número, por exemplo (31) 98765-4321.'
  }
  if (!cnpjValido(form.cnpj)) return 'CNPJ inválido. Confira os caracteres digitados.'
  if (!telefoneValido(form.telefone)) return 'O telefone da loja precisa ter DDD + número, por exemplo (31) 3333-4444.'
  if (somenteNumeros(form.cep).length !== 8) return 'O CEP precisa ter 8 números.'
  if (form.senha.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (form.senha !== form.confirmarSenha) return 'As senhas não conferem.'
  if (!form.aceite) return 'É preciso aceitar a política de privacidade.'
  return null
}

// Tela 6 · RF-01, RNF-05
export default function Cadastro() {
  const navigate = useNavigate()
  const [form, setForm] = useState(FORMULARIO_VAZIO)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [confirmacaoEnviada, setConfirmacaoEnviada] = useState(false)

  function alterar(evento) {
    const { name, value, type, checked } = evento.target
    const mascara = MASCARAS[name]
    const novoValor = type === 'checkbox' ? checked : mascara ? mascara(value) : value
    setForm((atual) => ({ ...atual, [name]: novoValor }))
  }

  async function buscarCep() {
    const cep = somenteNumeros(form.cep)
    if (cep.length !== 8) return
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

  async function cadastrar(evento) {
    evento.preventDefault()
    setErro('')

    const problema = validar(form)
    if (problema) return setErro(problema)
    if (!supabase) return setErro('Supabase não configurado: preencha o arquivo .env.')

    setEnviando(true)
    try {
      const cnpj = normalizarCnpj(form.cnpj)
      const { data: existente } = await supabase.from('estabelecimento').select('id').eq('cnpj', cnpj).maybeSingle()
      if (existente) throw new Error('Já existe um estabelecimento com este CNPJ.')

      const cadastroPendente = {
        p_nome_responsavel: form.nome.trim(),
        p_telefone_responsavel: somenteNumeros(form.telefoneResponsavel) || null,
        p_nome_fantasia: form.nomeFantasia.trim(),
        p_razao_social: vazioParaNull(form.razaoSocial),
        p_cnpj: cnpj,
        p_telefone: somenteNumeros(form.telefone),
        p_email: vazioParaNull(form.emailLoja),
        p_cep: somenteNumeros(form.cep),
        p_logradouro: form.logradouro.trim(),
        p_numero: vazioParaNull(form.numero),
        p_bairro: form.bairro.trim(),
        p_cidade: form.cidade.trim(),
        p_uf: form.uf,
        p_horario_funcionamento: vazioParaNull(form.horario),
        p_formas_pagamento: vazioParaNull(form.formasPagamento),
      }

      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.senha,
        options: {
          data: { cadastro_pendente: cadastroPendente },
          emailRedirectTo: `${window.location.origin}/estabelecimento/login`,
        },
      })
      if (error) throw error
      // Com confirmação de e-mail ligada, o Supabase não avisa que o e-mail já existe: devolve um usuário sem identidades.
      if (data.user?.identities?.length === 0) throw new Error('Já existe uma conta com este e-mail.')

      if (data.session) {
        await concluirCadastroPendente(data.user)
        navigate('/estabelecimento/painel')
      } else {
        setConfirmacaoEnviada(true)
      }
    } catch (e) {
      setErro(traduzirErro(e))
    } finally {
      setEnviando(false)
    }
  }

  if (confirmacaoEnviada) {
    return (
      <section className="pagina formulario">
        <h1>Confirme seu e-mail</h1>
        <p>
          Enviamos um link de confirmação para <strong>{form.email}</strong>. Depois de confirmar, entre com seu
          e-mail e senha para concluir o cadastro do estabelecimento.
        </p>
        <Link to="/estabelecimento/login" className="botao">Ir para o login</Link>
      </section>
    )
  }

  return (
    <section className="pagina formulario">
      <h1>Cadastre seu estabelecimento</h1>
      <p className="subtitulo">Anuncie produtos próximos do vencimento e reduza perdas.</p>

      <form onSubmit={cadastrar}>
        <fieldset>
          <legend>Seus dados</legend>
          <Campo rotulo="Nome completo" name="nome" value={form.nome} onChange={alterar} autoComplete="name" />
          <Campo rotulo="Telefone" opcional name="telefoneResponsavel" type="tel" inputMode="numeric"
            placeholder="(31) 98765-4321" value={form.telefoneResponsavel} onChange={alterar} autoComplete="tel" />
          <Campo rotulo="E-mail (usado no login)" name="email" type="email" value={form.email} onChange={alterar}
            autoComplete="email" />
          <div className="grupo">
            <Campo rotulo="Senha" name="senha" type="password" minLength={6} value={form.senha} onChange={alterar}
              autoComplete="new-password" />
            <Campo rotulo="Confirmar senha" name="confirmarSenha" type="password" value={form.confirmarSenha}
              onChange={alterar} autoComplete="new-password" />
          </div>
        </fieldset>

        <fieldset>
          <legend>Estabelecimento</legend>
          <Campo rotulo="Nome fantasia" name="nomeFantasia" value={form.nomeFantasia} onChange={alterar} />
          <Campo rotulo="Razão social" opcional name="razaoSocial" value={form.razaoSocial} onChange={alterar} />
          <div className="grupo">
            <Campo rotulo="CNPJ" name="cnpj" placeholder="00.000.000/0000-00" autoCapitalize="characters"
              value={form.cnpj} onChange={alterar} />
            <Campo rotulo="Telefone da loja" name="telefone" type="tel" inputMode="numeric"
              placeholder="(31) 3333-4444" value={form.telefone} onChange={alterar} />
          </div>
          <Campo rotulo="E-mail da loja" opcional name="emailLoja" type="email" value={form.emailLoja}
            onChange={alterar} />
        </fieldset>

        <fieldset>
          <legend>Endereço</legend>
          <div className="grupo">
            <Campo rotulo="CEP" name="cep" inputMode="numeric" placeholder="00000-000" value={form.cep}
              onChange={alterar} onBlur={buscarCep} autoComplete="postal-code" />
            <Campo rotulo="Número" opcional name="numero" value={form.numero} onChange={alterar} />
          </div>
          <Campo rotulo="Rua / avenida" name="logradouro" value={form.logradouro} onChange={alterar} />
          <Campo rotulo="Bairro" name="bairro" value={form.bairro} onChange={alterar} />
          <div className="grupo">
            <Campo rotulo="Cidade" name="cidade" value={form.cidade} onChange={alterar} />
            <label className="campo">
              <span>UF</span>
              <select name="uf" value={form.uf} onChange={alterar} required>
                <option value="">Selecione</option>
                {UFS.map((uf) => <option key={uf}>{uf}</option>)}
              </select>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Informações para o consumidor</legend>
          <Campo rotulo="Horário de funcionamento" opcional name="horario" placeholder="Seg a sáb, 8h às 20h"
            value={form.horario} onChange={alterar} />
          <Campo rotulo="Formas de pagamento aceitas" opcional name="formasPagamento"
            placeholder="Pix, dinheiro, cartão na retirada" value={form.formasPagamento} onChange={alterar} />
          <p className="dica">Apenas informativo: o pagamento é combinado com o consumidor no chat.</p>
        </fieldset>

        <label className="aceite">
          <input type="checkbox" name="aceite" checked={form.aceite} onChange={alterar} required />
          <span>Li e aceito a política de privacidade e o tratamento dos meus dados conforme a LGPD.</span>
        </label>

        {erro && <p className="erro" role="alert">{erro}</p>}

        <button type="submit" disabled={enviando}>{enviando ? 'Cadastrando...' : 'Cadastrar'}</button>
      </form>

      <p className="rodape-formulario">
        Já tem cadastro? <Link to="/estabelecimento/login">Entrar</Link>
      </p>
    </section>
  )
}
