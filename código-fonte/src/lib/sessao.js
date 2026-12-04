import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Sessão atual: undefined enquanto verifica; null sem login (ou Supabase não configurado).
export function useSessao() {
  const [sessao, setSessao] = useState(supabase ? undefined : null)

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_evento, novaSessao) => setSessao(novaSessao))
    return () => data.subscription.unsubscribe()
  }, [])

  return sessao
}
