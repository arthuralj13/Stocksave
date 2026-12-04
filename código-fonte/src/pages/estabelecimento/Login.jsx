import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Campo from '../../components/Campo'
import { supabase } from '../../lib/supabase'
import { buscarMeuEstabelecimentoId, concluirCadastroPendente, traduzirErro } from '../../lib/estabelecimento'

// Tela 7 · RF-02
export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()
    setErro('')
    if (!supabase) return setErro('Supabase não configurado: preencha o arquivo .env.')

    setEnviando(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
      if (error) throw error

      let estabelecimentoId = await buscarMeuEstabelecimentoId()
      if (!estabelecimentoId) {
        await concluirCadastroPendente(data.user)
        estabelecimentoId = await buscarMeuEstabelecimentoId()
      }
      if (!estabelecimentoId) {
        await supabase.auth.signOut()
        throw new Error('Esta conta não está vinculada a um estabelecimento.')
      }

      navigate('/estabelecimento/painel')
    } catch (e) {
      setErro(traduzirErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="pagina formulario estreito">
      <h1>Entrar</h1>
      <p className="subtitulo">Área do estabelecimento</p>

      <form onSubmit={entrar}>
        <Campo rotulo="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          autoComplete="email" />
        <Campo rotulo="Senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
          autoComplete="current-password" />

        {erro && <p className="erro" role="alert">{erro}</p>}

        <button type="submit" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
      </form>

      <p className="rodape-formulario">
        Ainda não tem cadastro? <Link to="/estabelecimento/cadastro">Cadastre seu estabelecimento</Link>
      </p>
    </section>
  )
}
