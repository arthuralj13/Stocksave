import { useSyncExternalStore } from 'react'

// Carrinho guardado no navegador: funciona sem login (o login só é pedido ao falar com o vendedor).
// Cada item guarda nome e loja para o carrinho continuar mostrando o produto mesmo se a oferta sair do ar.
// Nada fica reservado: a disponibilidade é confirmada pelo vendedor no chat.
const CHAVE = 'stocksave:carrinho'
const ouvintes = new Set()

function ler() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    return Array.isArray(salvo)
      ? salvo.filter((item) => Number.isInteger(item?.ofertaId) && Number.isInteger(item.quantidade) && item.quantidade > 0)
      : []
  } catch {
    return []
  }
}

let itens = ler()

function avisar() {
  ouvintes.forEach((ouvinte) => ouvinte())
}

function gravar(novos) {
  itens = novos
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novos))
  } catch {
    // Navegador sem armazenamento (ex.: aba anônima restrita): o carrinho vale só enquanto a página estiver aberta.
  }
  avisar()
}

// Mantém igual o carrinho de abas abertas ao mesmo tempo.
window.addEventListener('storage', (evento) => {
  if (evento.key !== CHAVE) return
  itens = ler()
  avisar()
})

function assinar(ouvinte) {
  ouvintes.add(ouvinte)
  return () => ouvintes.delete(ouvinte)
}

export function useCarrinho() {
  return useSyncExternalStore(assinar, () => itens)
}

// Soma com o que já estava no carrinho, sem passar da quantidade disponível.
export function adicionarAoCarrinho({ ofertaId, nome, estabelecimentoId, nomeLoja, quantidade, maximo }) {
  const existente = itens.find((item) => item.ofertaId === ofertaId)
  const total = Math.min(maximo, (existente?.quantidade ?? 0) + quantidade)
  const novo = { ofertaId, nome, estabelecimentoId, nomeLoja, quantidade: total }
  gravar(existente ? itens.map((item) => (item.ofertaId === ofertaId ? novo : item)) : [...itens, novo])
}

export function alterarQuantidade(ofertaId, quantidade) {
  gravar(itens.map((item) => (item.ofertaId === ofertaId ? { ...item, quantidade } : item)))
}

export function removerDoCarrinho(ofertaIds) {
  gravar(itens.filter((item) => !ofertaIds.includes(item.ofertaId)))
}
