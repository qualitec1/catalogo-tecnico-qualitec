import { nextTick, type Ref } from 'vue'

type Texto = 'searchQuery' | 'selectedCategory' | 'selectedFamily' | 'selectedSubcategory' | 'selectedSegment'
type Filtros = Record<Texto, Ref<string>> & { activePage: Ref<number>; isSearchOpen: Ref<boolean>; currentLang: Ref<string> }
interface Guardado { quando: number; endereco: string; produto: number; altura: number; filtros: Record<string, string | number | boolean> }

const CHAVE = 'catalogo-retorno-3d'
const VALIDADE_MS = 2 * 60 * 60 * 1000

/** Guarda filtros, busca, página, idioma e posição ao sair para a página 3D, e devolve tudo quando a pessoa volta. */
export default function useRetorno3d(filtros: Filtros) {
  const endereco = () => location.pathname + location.search
  const cartao = (id: number) => document.querySelector<HTMLElement>(`[data-produto="${id}"]`)

  const guardar = (produto: number) => {
    const valores = Object.fromEntries(Object.entries(filtros).map(([nome, r]) => [nome, r.value]))
    const dados: Guardado = { quando: Date.now(), endereco: endereco(), produto, altura: cartao(produto)?.getBoundingClientRect().top ?? 0, filtros: valores }
    try { sessionStorage.setItem(CHAVE, JSON.stringify(dados)) } catch { /* navegador sem armazenamento: volta ao início do catálogo */ }
  }

  const ler = (): Guardado | null => {
    try {
      const dados = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null') as Guardado | null
      sessionStorage.removeItem(CHAVE)
      const voltou = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'back_forward'
      return dados && voltou && dados.endereco === endereco() && Date.now() - dados.quando < VALIDADE_MS ? dados : null
    } catch { return null }
  }

  /** Chamar depois de carregar os produtos e de aplicar os filtros do endereço. */
  const restaurar = async () => {
    const dados = ler()
    if (!dados) return
    const { activePage, ...resto } = filtros
    for (const [nome, r] of Object.entries(resto) as [string, Ref<unknown>][]) if (typeof dados.filtros[nome] === typeof r.value) r.value = dados.filtros[nome]
    await nextTick() // mudar um filtro volta para a página 1; por isso a página vem depois
    activePage.value = Number(dados.filtros.activePage) || 1
    await nextTick()
    const posicionar = () => { const alvo = cartao(dados.produto); if (alvo) window.scrollBy({ top: alvo.getBoundingClientRect().top - dados.altura, behavior: 'instant' }) }
    posicionar()
    // As letras do site podem chegar depois e mudar a altura dos cartões. Se a pessoa já rolou, a posição é dela.
    let rolou = false
    const marcar = () => { rolou = true }
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(e, marcar, { once: true, passive: true })
    await document.fonts?.ready
    requestAnimationFrame(() => { if (!rolou) posicionar() })
  }

  return { guardar, restaurar }
}
