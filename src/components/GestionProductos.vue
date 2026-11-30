<template>
  <div class="fixed inset-0 z-40 flex flex-col bg-slate-50">
    <header
      class="bg-slate-900 text-white px-2 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] flex items-center gap-1"
    >
      <button
        @click="$emit('cerrar')"
        aria-label="Volver"
        class="w-11 h-11 rounded-xl flex items-center justify-center active:bg-slate-800"
      >
        <ArrowLeft :size="22" />
      </button>
      <h2 class="font-extrabold text-base truncate">Productos</h2>
    </header>

    <div class="flex-1 overflow-y-auto overscroll-contain">
      <div class="max-w-lg mx-auto p-4 pb-[calc(env(safe-area-inset-bottom)+2rem)] space-y-4">
        <button
          @click="nuevo"
          :disabled="establecimientos.length === 0"
          class="w-full h-12 rounded-2xl bg-emerald-600 text-white font-extrabold flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-40"
        >
          <Plus :size="20" /> Nuevo producto
        </button>

        <p
          v-if="establecimientos.length === 0"
          class="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold p-3"
        >
          Primero crea un supermercado (menú → Supermercados) para poder asignarle productos.
        </p>

        <div class="relative">
          <Search :size="18" class="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" />
          <input
            v-model="busqueda"
            type="search"
            placeholder="Buscar producto..."
            autocomplete="off"
            class="w-full h-12 pl-10 pr-4 rounded-2xl bg-white border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-base"
          />
        </div>

        <select
          v-model="filtroTienda"
          aria-label="Filtrar por supermercado"
          class="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 font-semibold text-sm"
        >
          <option value="todas">Todos los supermercados</option>
          <option v-for="est in establecimientos" :key="est.id" :value="est.id">
            {{ est.nombre }}
          </option>
        </select>

        <div v-if="filtrados.length === 0" class="text-center py-10 text-slate-500">
          <p class="text-4xl mb-2">{{ productos.length === 0 ? '📦' : '🔍' }}</p>
          <p class="font-bold text-slate-700">
            {{ productos.length === 0 ? 'Aún no tienes productos' : 'Sin resultados' }}
          </p>
        </div>

        <ul class="space-y-2.5">
          <li v-for="p in filtrados" :key="p.id">
            <button
              @click="editar(p)"
              class="w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 flex items-center gap-3 text-left active:bg-slate-50"
            >
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-1.5">
                  <span class="font-bold text-slate-900 truncate">{{ p.nombre }}</span>
                  <Star
                    v-if="p.es_basico"
                    :size="14"
                    class="fill-amber-400 text-amber-400 shrink-0"
                  />
                </span>
                <span class="flex flex-wrap items-center gap-1.5 mt-1">
                  <span
                    v-if="p.establecimiento"
                    class="text-[11px] font-bold text-white px-2 py-0.5 rounded-md"
                    :style="{ backgroundColor: p.establecimiento.color_hex }"
                  >
                    {{ p.establecimiento.nombre }}
                  </span>
                  <span v-if="p.ubicacion" class="text-xs text-slate-500 font-medium">
                    · {{ p.ubicacion.nombre }}
                  </span>
                </span>
                <EtiquetaOferta :producto="p" class="mt-1" />
              </span>
              <span class="text-right shrink-0">
                <span class="block text-sm font-extrabold tabular-nums">{{ formatEuro(p.precio) }}</span>
                <span class="block text-[11px] text-slate-400">Stock {{ p.stock_actual }}</span>
              </span>
              <ChevronRight :size="18" class="text-slate-300 shrink-0" />
            </button>
          </li>
        </ul>
      </div>
    </div>

    <!-- Formulario de producto (nuevo o edición) -->
    <FormularioProducto
      v-if="formAbierto"
      :producto="productoForm"
      :establecimiento-inicial="filtroTienda === 'todas' ? '' : filtroTienda"
      @cerrar="formAbierto = false"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ArrowLeft, Plus, ChevronRight, Search, Star } from 'lucide-vue-next';
import { useProductos } from '../composables/useProductos';
import { formatEuro } from '../utils/formato';
import FormularioProducto from './FormularioProducto.vue';
import EtiquetaOferta from './EtiquetaOferta.vue';

defineEmits(['cerrar']);

const { productos, establecimientos } = useProductos();

const busqueda = ref('');
const filtroTienda = ref('todas');
const formAbierto = ref(false);
const productoForm = ref(null); // null = producto nuevo

const normalizar = (s = '') =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const filtrados = computed(() => {
  const q = normalizar(busqueda.value);
  return productos.value.filter(
    (p) =>
      (filtroTienda.value === 'todas' || p.establecimiento_id === filtroTienda.value) &&
      normalizar(p.nombre).includes(q)
  );
});

const nuevo = () => {
  productoForm.value = null;
  formAbierto.value = true;
};

const editar = (p) => {
  productoForm.value = p;
  formAbierto.value = true;
};
</script>