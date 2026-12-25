<template>
  <a
    v-if="modelo"
    data-botao-3d
    :href="`${modelo.paginas[currentLang] ?? modelo.paginas.pt}#catalogo`"
    :aria-label="`${t.view3d}: ${product.nameCode}, ${product.title}, ${variante}`"
    :title="`${t.view3d}: ${product.nameCode}, ${variante}`"
    class="botao-3d"
    :style="estilo"
    @click="$emit('abrir', product.id)"
  >
    <span class="material-symbols-outlined" aria-hidden="true">view_in_ar</span>
    {{ t.view3d }}
  </a>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import useModelos3d from '~/composables/useModelos3d'
import useSiteSettings from '~/composables/useSiteSettings'
import useTranslations from '~/composables/useTranslations'

const props = defineProps<{ product: { id: number; nameCode: string; title: string; specs?: { label: string; value: string }[] } }>()
defineEmits<{ (e: 'abrir', id: number): void }>()

const { t, currentLang } = useTranslations()
const { siteSettings: ss } = useSiteSettings()
const { modeloDe } = useModelos3d()
const modelo = computed(() => modeloDe(props.product))
/** O cartão pode reunir vários diâmetros: o botão diz qual deles está modelado. */
const variante = computed(() => [modelo.value?.diametro, modelo.value?.classe].filter(Boolean).join(' '))

/** Mesmas cores e letras do botão da ficha, que o painel administrativo controla. */
const estilo = computed(() => ({
  '--fundo-3d': ss.value.btn_doc_bg_color,
  '--fundo-3d-sobre': ss.value.btn_doc_hover_color,
  color: ss.value.btn_doc_text_color,
  fontFamily: ss.value.btn_doc_font_family,
  fontWeight: ss.value.btn_doc_bold ? 'bold' : '600',
  textTransform: ss.value.btn_doc_uppercase ? 'uppercase' as const : 'none' as const,
}))
</script>

<style scoped>
/* Fica sobre a foto, no canto inferior direito, sem ocupar espaço no cartão. */
.botao-3d {
  position: absolute;
  right: 12px;
  bottom: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 30px;
  max-width: calc(100% - 24px);
  padding: 4px 13px 4px 10px;
  border-radius: 9999px;
  background: var(--fundo-3d, #376092);
  font-size: 11.5px;
  line-height: 1.15;
  letter-spacing: 0.05em;
  text-decoration: none;
  transition: background-color 0.15s;
}
.botao-3d:hover { background: var(--fundo-3d-sobre, #2b4c74); }
.botao-3d:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
/* Área de toque de pelo menos 44 px sem aumentar o botão. */
.botao-3d::after { content: ''; position: absolute; inset: -8px; }
.botao-3d .material-symbols-outlined { font-size: 18px; }
@media (prefers-reduced-motion: reduce) { .botao-3d { transition: none; } }
</style>
