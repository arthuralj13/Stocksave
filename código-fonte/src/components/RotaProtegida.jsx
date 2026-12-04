import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'

// Libera a área do estabelecimento só para responsáveis logados (RF-02).
// Um consumidor logado com a conta Google também é barrado aqui.
export default function RotaProtegida() {
  // undefined = verificando; null = sem acesso; número = id do estabelecimento do responsável.
  const [estabelecimentoId, setEstabelecimentoId] = useState(supabase ? undefined : null)

  useEffect(() => {
    if (!supabase) return

    async function verificar(sessao) {
      if (!sessao) return setEstabelecimentoId(null)
      const { data } = await supabase.rpc('meu_estabelecimento_id')
      setEstabelecimentoId(data ?? null)
    }

    // O setTimeout evita chamar o Supabase de dentro do próprio aviso de sessão (recomendação do supabase-js).
    const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      setTimeout(() => verificar(sessao), 0)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (estabelecimentoId === undefined) return <p className="pagina">Carregando...</p>
  if (!estabelecimentoId) return <Navigate to="/estabelecimento/login" replace />
  return <Outlet context={{ estabelecimentoId }} />
}
