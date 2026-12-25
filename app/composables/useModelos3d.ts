import type { ListaModelos3d, Modelo3d } from '~/types/modelo3d'

interface Ficha { nameCode: string; specs?: { label: string; value: string }[] }

const limpo = (v: unknown) => String(v ?? '').trim().toUpperCase()
const valores = (p: Ficha) => (p.specs ?? []).map((s) => String(s?.value ?? ''))
/** Diâmetros em polegadas e classes PN escritos na ficha, sem depender do idioma do rótulo. */
const diametros = (p: Ficha) => valores(p).flatMap((v) => v.match(/(?:\d+\.)?\d+(?:\/\d+)?"/g) ?? [])
const classes = (p: Ficha) => valores(p).flatMap((v) => v.match(/\bPN\s?\d+/gi) ?? []).map((c) => limpo(c).replace(/\s/g, ''))

/** O modelo só vale se código, diâmetro e classe de pressão baterem. Modelo sem classe PN na ficha do fabricante só serve a cartão também sem PN. Em dúvida, devolve null e o cartão fica sem botão. */
const mesmaClasse = (p: Ficha, classe: string) => (classe ? classes(p).includes(limpo(classe)) : !classes(p).length)
export function modeloDoProduto(produto: Ficha, modelos: Modelo3d[]): Modelo3d | null {
  const achados = modelos.filter((m) =>
    limpo(m.codigo) === limpo(produto.nameCode) && diametros(produto).includes(m.diametro) && mesmaClasse(produto, m.classe))
  return achados.length === 1 ? achados[0]! : null
}

/** Modelos 3D disponíveis. A lista é pequena e é pedida depois que o catálogo abre; nenhum modelo é baixado aqui. */
export default function useModelos3d() {
  const modelos = useState<Modelo3d[]>('modelos-3d', () => [])

  const carregarModelos = async () => {
    if (modelos.value.length) return
    try {
      modelos.value = (await $fetch<ListaModelos3d>('/api/public/modelos-3d', { timeout: 8000, retry: 0 })).modelos ?? []
    } catch {
      modelos.value = [] // serviço 3D fora do ar: o catálogo segue igual, sem os botões
    }
  }

  return { modelos, carregarModelos, modeloDe: (produto: Ficha) => modeloDoProduto(produto, modelos.value) }
}
