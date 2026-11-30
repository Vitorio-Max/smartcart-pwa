<template>
  <div class="fixed inset-0 z-40 flex flex-col bg-slate-50">
    <header
      class="bg-slate-900 text-white px-2 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] flex items-center gap-1"
    >
      <button
        @click="atras"
        aria-label="Volver"
        class="w-11 h-11 rounded-xl flex items-center justify-center active:bg-slate-800"
      >
        <ArrowLeft :size="22" />
      </button>
      <h2 class="font-extrabold text-base truncate">{{ titulo }}</h2>
    </header>

    <div class="flex-1 overflow-y-auto overscroll-contain">
      <div class="max-w-lg mx-auto p-4 pb-[calc(env(safe-area-inset-bottom)+2rem)] space-y-4">
        <!-- ============ LISTA ============ -->
        <template v-if="vista === 'lista'">
          <p class="text-sm text-slate-600 leading-snug">
            Los tipos de oferta describen cómo funcionan las promociones (3x2, 2ª unidad al 50%…).
            Asígnalos a tus productos desde menú → Productos.
          </p>

          <button
            @click="nuevo"
            class="w-full h-12 rounded-2xl bg-emerald-600 text-white font-extrabold flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <Plus :size="20" /> Nuevo tipo de oferta
          </button>

          <div v-if="tiposOferta.length === 0" class="text-center py-10 text-slate-500">
            <p class="text-4xl mb-2">🏷️</p>
            <p class="font-bold text-slate-700">Aún no hay tipos de oferta</p>
          </div>

          <ul class="space-y-2.5">
            <li v-for="t in tiposOferta" :key="t.id">
              <button
                @click="editar(t)"
                class="w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 flex items-center gap-3 text-left active:bg-slate-50"
              >
                <span class="min-w-0 flex-1">
                  <span class="block font-bold text-slate-900 truncate">{{ t.nombre }}</span>
                  <span class="block text-xs text-slate-500">{{ descripcionTipo(t) }}</span>
                  <span class="block text-[11px] text-slate-400 mt-0.5">
                    {{ usoDe(t.id) }} {{ usoDe(t.id) === 1 ? 'producto' : 'productos' }}
                  </span>
                </span>
                <ChevronRight :size="18" class="text-slate-300 shrink-0" />
              </button>
            </li>
          </ul>
        </template>

        <!-- ============ FORMULARIO ============ -->
        <template v-else>
          <p
            v-if="error"
            role="alert"
            class="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold p-3"
          >
            {{ error }}
          </p>

          <div class="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
            <div>
              <label for="of-mecanica" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                Cómo funciona
              </label>
              <select
                id="of-mecanica"
                v-model="form.mecanica"
                class="w-full h-12 px-3 rounded-xl border border-slate-300 bg-white text-base"
              >
                <option v-for="m in MECANICAS" :key="m.valor" :value="m.valor">{{ m.texto }}</option>
              </select>
            </div>

            <!-- Datos según el tipo -->
            <div v-if="form.mecanica === 'lleva_paga'" class="grid grid-cols-2 gap-3">
              <div>
                <label for="of-lleva" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  Te llevas
                </label>
                <input
                  id="of-lleva"
                  v-model.number="form.unidades_lleva"
                  type="number"
                  inputmode="numeric"
                  min="2"
                  step="1"
                  class="w-full h-12 px-3 rounded-xl border border-slate-300 text-base tabular-nums"
                />
              </div>
              <div>
                <label for="of-paga" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  Pagas
                </label>
                <input
                  id="of-paga"
                  v-model.number="form.unidades_paga"
                  type="number"
                  inputmode="numeric"
                  min="1"
                  step="1"
                  class="w-full h-12 px-3 rounded-xl border border-slate-300 text-base tabular-nums"
                />
              </div>
            </div>

            <div v-else-if="form.mecanica === 'pack_precio'" class="grid grid-cols-2 gap-3">
              <div>
                <label for="of-pack-n" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  Unidades del pack
                </label>
                <input
                  id="of-pack-n"
                  v-model.number="form.unidades_lleva"
                  type="number"
                  inputmode="numeric"
                  min="1"
                  step="1"
                  class="w-full h-12 px-3 rounded-xl border border-slate-300 text-base tabular-nums"
                />
              </div>
              <div>
                <label for="of-pack-precio" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                  Precio del pack (€)
                </label>
                <input
                  id="of-pack-precio"
                  v-model.number="form.precio_pack"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="0.01"
                  class="w-full h-12 px-3 rounded-xl border border-slate-300 text-base tabular-nums"
                />
              </div>
            </div>

            <div v-else>
              <label for="of-pct" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                {{ form.mecanica === 'segunda_porcentaje' ? 'Descuento en la 2ª unidad (%)' : 'Descuento (%)' }}
              </label>
              <input
                id="of-pct"
                v-model.number="form.porcentaje"
                type="number"
                inputmode="decimal"
                min="1"
                max="100"
                step="1"
                class="w-full h-12 px-3 rounded-xl border border-slate-300 text-base tabular-nums"
              />
            </div>

            <div>
              <label for="of-nombre" class="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                Nombre en la etiqueta
              </label>
              <input
                id="of-nombre"
                v-model="form.nombre"
                type="text"
                maxlength="40"
                :placeholder="nombreAuto || 'Ej. 3x2'"
                class="w-full h-12 px-3 rounded-xl border border-slate-300 text-base"
              />
              <p class="text-[11px] text-slate-500 mt-1">
                Si lo dejas vacío se usa «{{ nombreAuto || '…' }}».
              </p>
            </div>

            <!-- Vista previa del cálculo -->
            <div
              v-if="ejemplo.length"
              class="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5"
            >
              <p class="text-xs font-extrabold uppercase text-slate-500">
                Ejemplo con un producto de 1,00 €
              </p>
              <ul class="grid grid-cols-2 gap-x-3 gap-y-1 text-sm text-slate-700">
                <li v-for="e in ejemplo" :key="e.q" class="flex justify-between">
                  <span>{{ e.q }} {{ e.q === 1 ? 'unidad' : 'unidades' }}</span>
                  <span class="font-bold tabular-nums">{{ formatEuro(e.coste) }}</span>
                </li>
              </ul>
            </div>
            <p v-else-if="problema" class="text-sm font-semibold text-amber-700">{{ problema }}</p>

            <button
              @click="guardar"
              :disabled="guardando || !!problema"
              class="w-full h-12 rounded-xl bg-emerald-600 text-white font-extrabold disabled:opacity-40 active:scale-[0.99] transition"
            >
              {{ guardando ? 'Guardando…' : editandoId ? 'Guardar cambios' : 'Crear tipo de oferta' }}
            </button>
          </div>

          <!-- Eliminar -->
          <div v-if="editandoId" class="bg-white rounded-2xl border border-red-100 p-4 space-y-3">
            <h3 class="font-extrabold text-red-700">Eliminar tipo de oferta</h3>
            <p class="text-sm text-slate-600">
              <template v-if="usoDe(editandoId) > 0">
                Lo usan {{ usoDe(editandoId) }} producto(s), que dejarán de mostrar la etiqueta de oferta.
              </template>
              <template v-else>Ningún producto lo usa ahora mismo.</template>
            </p>
            <button
              v-if="!confirmandoBorrado"
              @click="confirmandoBorrado = true"
              class="w-full h-12 rounded-xl border border-red-300 text-red-600 font-bold active:bg-red-50"
            >
              Eliminar tipo de oferta
            </button>
            <div v-else class="grid grid-cols-2 gap-2">
              <button
                @click="confirmandoBorrado = false"
                class="h-12 rounded-xl bg-slate-100 text-slate-800 font-bold"
              >
                Cancelar
              </button>
              <button
                @click="borrar"
                :disabled="guardando"
                class="h-12 rounded-xl bg-red-600 text-white font-extrabold disabled:opacity-50"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { ArrowLeft, Plus, ChevronRight } from 'lucide-vue-next';
import { useProductos } from '../composables/useProductos';
import {
  MECANICAS,
  costeLinea,
  nombreAutomatico,
  descripcionTipo,
} from '../utils/ofertas';
import { formatEuro } from '../utils/formato';

const emit = defineEmits(['cerrar']);

const { productos, tiposOferta, guardarTipoOferta, borrarTipoOferta } = useProductos();

const vista = ref('lista'); // 'lista' | 'form'
const editandoId = ref(null);
const guardando = ref(false);
const error = ref('');
const confirmandoBorrado = ref(false);

const formVacio = () => ({
  nombre: '',
  mecanica: 'lleva_paga',
  unidades_lleva: 3,
  unidades_paga: 2,
  porcentaje: 50,
  precio_pack: 5,
});
const form = reactive(formVacio());

const num = (v) => Number(v) || 0;

const usoDe = (id) => productos.value.filter((p) => p.tipo_oferta_id === id).length;

const titulo = computed(() => {
  if (vista.value === 'lista') return 'Tipos de oferta';
  return editandoId.value ? 'Editar tipo de oferta' : 'Nuevo tipo de oferta';
});

// Solo se envían los datos que usa la mecánica elegida; el resto va a null
const campos = computed(() => {
  const base = {
    mecanica: form.mecanica,
    unidades_lleva: null,
    unidades_paga: null,
    porcentaje: null,
    precio_pack: null,
  };
  switch (form.mecanica) {
    case 'lleva_paga':
      return {
        ...base,
        unidades_lleva: Math.round(num(form.unidades_lleva)),
        unidades_paga: Math.round(num(form.unidades_paga)),
      };
    case 'pack_precio':
      return {
        ...base,
        unidades_lleva: Math.round(num(form.unidades_lleva)),
        precio_pack: num(form.precio_pack),
      };
    default: // segunda_porcentaje y rebaja_porcentaje
      return { ...base, porcentaje: num(form.porcentaje) };
  }
});

// Motivo por el que los datos aún no valen (cadena vacía si todo está bien)
const problema = computed(() => {
  const c = campos.value;
  switch (c.mecanica) {
    case 'lleva_paga':
      if (c.unidades_lleva < 2) return 'Te llevas al menos 2 unidades.';
      if (c.unidades_paga < 1) return 'Pagas al menos 1 unidad.';
      if (c.unidades_paga >= c.unidades_lleva) {
        return 'Debes pagar menos unidades de las que te llevas (por ejemplo, llevas 3 y pagas 2).';
      }
      return '';
    case 'pack_precio':
      if (c.unidades_lleva < 1) return 'El pack tiene al menos 1 unidad.';
      if (form.precio_pack === '' || c.precio_pack < 0) return 'Indica el precio del pack.';
      return '';
    default:
      return c.porcentaje > 0 && c.porcentaje <= 100
        ? ''
        : 'El descuento debe ser mayor que 0 y como máximo 100 %.';
  }
});

const nombreAuto = computed(() => (problema.value ? '' : nombreAutomatico(campos.value)));

// Cuánto costarían 1, 2, 3 y 4 unidades de un producto de 1 €
const ejemplo = computed(() => {
  if (problema.value) return [];
  const producto = { precio: 1, oferta_activa: true, tipo_oferta: campos.value };
  return [1, 2, 3, 4].map((q) => ({ q, coste: costeLinea(producto, q) }));
});

const nuevo = () => {
  error.value = '';
  confirmandoBorrado.value = false;
  editandoId.value = null;
  Object.assign(form, formVacio());
  vista.value = 'form';
};

const editar = (t) => {
  error.value = '';
  confirmandoBorrado.value = false;
  editandoId.value = t.id;
  Object.assign(form, formVacio(), {
    nombre: t.nombre,
    mecanica: t.mecanica,
    unidades_lleva: t.unidades_lleva ?? 2,
    unidades_paga: t.unidades_paga ?? 1,
    porcentaje: Number(t.porcentaje) || 50,
    precio_pack: Number(t.precio_pack) || 0,
  });
  vista.value = 'form';
};

const atras = () => {
  if (vista.value === 'form') {
    vista.value = 'lista';
    editandoId.value = null;
    error.value = '';
  } else {
    emit('cerrar');
  }
};

const guardar = async () => {
  if (guardando.value || problema.value) return;
  guardando.value = true;
  error.value = '';
  try {
    await guardarTipoOferta({
      id: editandoId.value,
      nombre: form.nombre.trim() || nombreAuto.value,
      ...campos.value,
    });
    vista.value = 'lista';
    editandoId.value = null;
  } catch (e) {
    console.error(e);
    error.value =
      e?.code === '23505'
        ? 'Ya existe un tipo de oferta con ese nombre.'
        : 'No se pudo guardar. Comprueba que has creado la tabla tipos_oferta en Supabase.';
  } finally {
    guardando.value = false;
  }
};

const borrar = async () => {
  if (guardando.value) return;
  guardando.value = true;
  error.value = '';
  try {
    await borrarTipoOferta(editandoId.value);
    vista.value = 'lista';
    editandoId.value = null;
  } catch (e) {
    console.error(e);
    error.value = 'No se pudo eliminar el tipo de oferta.';
    confirmandoBorrado.value = false;
  } finally {
    guardando.value = false;
  }
};
</script>
