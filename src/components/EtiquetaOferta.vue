<template>
  <!-- Oferta activa ahora -->
  <span
    v-if="vigente"
    class="flex w-fit max-w-full items-center gap-1 rounded-md bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-slate-950"
  >
    <Tag :size="12" class="shrink-0" />
    <span class="truncate">
      ¡En oferta ahora! {{ producto.tipo_oferta.nombre
      }}<template v-if="hasta"> · hasta {{ hasta }}</template>
    </span>
  </span>

  <!-- Alarma: "a veces" está en oferta -->
  <span
    v-else-if="producto?.tipo_oferta"
    class="flex w-fit max-w-full items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-800"
  >
    <Tag :size="12" class="shrink-0" />
    <span class="truncate">¡Ojo! A veces en oferta: {{ producto.tipo_oferta.nombre }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue';
import { Tag } from 'lucide-vue-next';
import { ofertaVigente, fechaCorta } from '../utils/ofertas';

const props = defineProps({
  producto: { type: Object, default: null },
});

const vigente = computed(() => ofertaVigente(props.producto));
const hasta = computed(() => fechaCorta(props.producto?.oferta_hasta));
</script>
