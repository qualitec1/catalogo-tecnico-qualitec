import type { LanguageCode } from '~/composables/useTranslations'

/** Um modelo 3D publicado no pacote e o cartão do catálogo a que ele pertence. */
export interface Modelo3d {
  codigo: string
  diametro: string
  /** Classe PN, ou texto vazio quando a ficha do fabricante não traz classe. */
  classe: string
  slug: string
  paginas: Record<LanguageCode, string>
}

/** Resposta de /api/public/modelos-3d. Lista vazia quando o serviço 3D não responde. */
export interface ListaModelos3d {
  modelos: Modelo3d[]
}
