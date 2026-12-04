import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Campo from './Campo'
import {
  buscarSituacaoConsumidor, criarPerfilConsumidor, entrarComGoogle, erroDoLoginNaUrl, nomeDaContaGoogle,
} from '../lib/consumidor'
import { formatarTelefone, somenteNumeros, telefoneValido } from '../lib/formatos'
import { useSessao } from '../lib/sessao'
import { supabase } from '../lib/supabase'

function EntrarComGoogle() {
  const location = useLocation()
  const [erro, setErro] = useState(erroDoLoginNaUrl() ? 'O login com o Google não foi concluído. Tente de novo.' : '')
  const [abrindo, setAbrindo] = useState(false)

  async function entrar() {
    setErro('')
    setAbrindo(true)
    try {
      await entrarComGoogle(location.pathname + location.search)
    } catch (e) {
      setErro(e.message)
      setAbrindo(false)
    }
  }

  return (
    <section className="pagina formulario estreito">
      <h1>Entre para continuar</h1>
      <p>Para falar com o vendedor, entre com sua conta Google. Não é preciso criar senha.</p>
      <p className="dica">Usamos sua conta só para a loja saber com quem está conversando. Seu carrinho continua salvo.</p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button type="button" className="botao-google botao-largo" disabled={abrindo} onClick={entrar}>
        {abrindo ? 'Abrindo o Google...' : 'Entrar com Google'}
      </button>
    </section>
  )
}

function PrimeiroAcesso({ usuario, aoConcluir }) {
  const [nome, setNome] = useState(nomeDaContaGoogle(usuario))
  const [telefone, setTelefone] = useState('')
  const [aceite, setAceite] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  async function concluir(evento) {
    evento.preventDefault()
    setErro('')
    if (!nome.trim()) return setErro('Informe seu nome.')
    if (telefone && !telefoneValido(telefone)) return setErro('O telefone precisa ter DDD + número, por exemplo (31) 98765-4321.')
    if (!aceite) return setErro('É preciso aceitar a política de privacidade.')

    setSalvando(true)
    try {
      aoConcluir(await criarPerfilConsumidor(usuario, { nome, telefone: somenteNumeros(telefone) }))
    } catch (e) {
      setErro(e.message)
      setSalvando(false)
    }
  }

  return (
    <section className="pagina formulario estreito">
      <h1>Quase lá</h1>
      <p className="subtitulo">Confira como a loja vai ver você nas conversas.</p>
      <form onSubmit={concluir}>
        <Campo rotulo="Seu nome" name="nome" maxLength={120} autoComplete="name" value={nome}
          onChange={(e) => setNome(e.target.value)} />
        <Campo rotulo="E-mail" name="email" value={usuario.email ?? ''} disabled />
        <Campo rotulo="Telefone" opcional name="telefone" type="tel" inputMode="numeric" placeholder="(31) 98765-4321"
          value={telefone} onChange={(e) => setTelefone(formatarTelefone(e.target.value))} autoComplete="tel" />
        <label className="aceite">
          <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} required />
          <span>Li e aceito a política de privacidade e o tratamento dos meus dados conforme a LGPD.</span>
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Continuar'}</button>
      </form>
    </section>
  )
}

// Libera as conversas com o vendedor só para consumidores logados com o Google (RF-17).
// Ofertas, carrinho e StockBot continuam abertos para todos.
export default function RotaConsumidor() {
  const sessao = useSessao()
  const usuario = sessao?.user ?? null
  const [situacao, setSituacao] = useState({ usuarioId: null })

  useEffect(() => {
    if (!usuario?.id) return
    let ativo = true
    buscarSituacaoConsumidor(usuario.id).then(
      (resultado) => ativo && setSituacao({ usuarioId: usuario.id, ...resultado }),
      () => ativo && setSituacao({ usuarioId: usuario.id, erro: true }),
    )
    return () => { ativo = false }
  }, [usuario?.id])

  if (sessao === undefined) return <p className="pagina dica">Carregando...</p>
  if (!usuario) return <EntrarComGoogle />
  if (situacao.usuarioId !== usuario.id) return <p className="pagina dica">Carregando...</p>

  if (situacao.erro) {
    return <p className="pagina erro" role="alert">Não foi possível carregar seus dados. Atualize a página.</p>
  }

  if (situacao.ehLoja) {
    return (
      <section className="pagina formulario estreito">
        <h1>Você entrou como estabelecimento</h1>
        <p>Esta conta é de uma loja. Para comprar como consumidor, saia e entre com outra conta Google.</p>
        <button type="button" className="botao-largo" onClick={() => supabase.auth.signOut()}>Sair</button>
      </section>
    )
  }

  if (!situacao.perfil) {
    return <PrimeiroAcesso usuario={usuario} aoConcluir={(perfil) => setSituacao((atual) => ({ ...atual, perfil }))} />
  }

  return <Outlet context={{ consumidor: situacao.perfil }} />
}
