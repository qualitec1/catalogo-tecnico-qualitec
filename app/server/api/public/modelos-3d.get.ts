import { defineEventHandler, setHeader } from 'h3'
import type { ListaModelos3d, Modelo3d } from '../../../types/modelo3d'

// Lista dos produtos que têm visualização 3D, lida do pacote 3D, que é publicado à parte.
// Modelo novo aparece aqui sem publicar o catálogo de novo. Se o pacote não responder, a lista sai vazia e os cartões ficam sem o botão.
const ESPERA_MS = 4000
const IDIOMAS = ['pt', 'en', 'es'] as const

const texto = (v: unknown): string => (typeof v === 'string' ? v.trim().slice(0, 120) : '')

/** Aceita só o formato esperado: endereços sempre dentro do pacote, nunca de outro site. */
export function lerModelos(dados: any, base: string): Modelo3d[] {
  if (dados?.formato !== 1 || !Array.isArray(dados.modelos)) return []
  return dados.modelos.slice(0, 2000).flatMap((m: any): Modelo3d[] => {
    const paginas = IDIOMAS.map((i) => texto(m?.paginas?.[i]))
    const [codigo, diametro, classe, slug] = [m?.codigo, m?.diametro, m?.classe, m?.slug].map(texto)
    if (m?.publicar !== true || !codigo || !diametro || typeof m?.classe !== 'string' || !slug) return []
    if (paginas.some((p) => !/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/i.test(p))) return []
    return [{ codigo, diametro, classe, slug, paginas: { pt: base + paginas[0], en: base + paginas[1], es: base + paginas[2] } }]
  })
}

export default defineEventHandler(async (event): Promise<ListaModelos3d> => {
  const base = String(useRuntimeConfig(event).modelos3dUrl || '').replace(/\/+$/, '')
  try {
    if (!base) throw new Error('endereço do pacote 3D não configurado')
    const dados = await $fetch(`${base}/modelos.json`, { timeout: ESPERA_MS, retry: 0 })
    setHeader(event, 'Cache-Control', 'public, max-age=60, s-maxage=300')
    return { modelos: lerModelos(dados, base) }
  } catch (err: any) {
    console.warn('[modelos-3d] pacote 3D indisponível:', err?.message)
    setHeader(event, 'Cache-Control', 'public, max-age=0, s-maxage=30')
    return { modelos: [] }
  }
})
