// Reglas de las ofertas. Se guarda la REGLA (no el precio final), así que si el precio base
// del producto cambia (p. ej. al escanear un ticket), el cálculo se actualiza solo.

export const MECANICAS = [
  { valor: 'lleva_paga', texto: 'Lleva N y paga M (3x2, 2x1…)' },
  { valor: 'segunda_porcentaje', texto: 'Segunda unidad con descuento (2ª al 50%…)' },
  { valor: 'pack_precio', texto: 'Pack a precio fijo (2 por 5 €…)' },
  { valor: 'rebaja_porcentaje', texto: 'Rebaja directa en % (-20%…)' },
];

const num = (v) => Number(v) || 0;
const redondear = (n) => Math.round(n * 100) / 100;

// Número con formato español: 2,5 en lugar de 2.5
const fmt = (n) => num(n).toLocaleString('es-ES', { maximumFractionDigits: 2 });

// ¿La oferta de este producto está activa ahora mismo?
// Requiere tipo asignado, interruptor "activa" y, si hay fecha de fin, que no haya pasado.
export const ofertaVigente = (producto) => {
  if (!producto?.tipo_oferta || !producto.oferta_activa) return false;
  if (producto.oferta_hasta) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(`${producto.oferta_hasta}T00:00:00`);
    if (fin < hoy) return false; // el último día de oferta sigue contando
  }
  return true;
};

export const costeSinOferta = (producto, cantidad) =>
  redondear(num(producto?.precio) * Math.max(0, Math.floor(num(cantidad))));

// Coste de `cantidad` unidades del producto, aplicando la oferta SOLO si está vigente
export const costeLinea = (producto, cantidad) => {
  const p = num(producto?.precio);
  const q = Math.max(0, Math.floor(num(cantidad)));
  const base = p * q;
  if (!ofertaVigente(producto)) return redondear(base);

  const t = producto.tipo_oferta;
  let coste = base;

  switch (t.mecanica) {
    case 'lleva_paga': {
      // 3x2: de cada 3 unidades, se pagan 2
      const n = num(t.unidades_lleva);
      const m = num(t.unidades_paga);
      if (n >= 2 && m >= 1 && m < n) {
        const grupos = Math.floor(q / n);
        coste = (grupos * m + (q - grupos * n)) * p;
      }
      break;
    }
    case 'segunda_porcentaje': {
      // 2ª al 50%: de cada 2 unidades, la segunda lleva descuento
      const pares = Math.floor(q / 2);
      coste = (q - pares) * p + pares * p * (1 - num(t.porcentaje) / 100);
      break;
    }
    case 'pack_precio': {
      // 2 por 5 €: cada pack completo cuesta el precio fijo (si no sale más caro que sueltos)
      const n = num(t.unidades_lleva);
      if (n >= 1) {
        const grupos = Math.floor(q / n);
        coste = grupos * Math.min(num(t.precio_pack), n * p) + (q - grupos * n) * p;
      }
      break;
    }
    case 'rebaja_porcentaje': {
      coste = base * (1 - num(t.porcentaje) / 100);
      break;
    }
  }
  return redondear(coste);
};

export const ahorroLinea = (producto, cantidad) =>
  Math.max(0, redondear(costeSinOferta(producto, cantidad) - costeLinea(producto, cantidad)));

// Texto corto que se muestra en la etiqueta: "3x2", "2ª unidad al 50%"…
export const nombreAutomatico = (t) => {
  switch (t.mecanica) {
    case 'lleva_paga':
      return `${num(t.unidades_lleva)}x${num(t.unidades_paga)}`;
    case 'segunda_porcentaje':
      return `2ª unidad al ${fmt(t.porcentaje)}%`;
    case 'pack_precio':
      return `${num(t.unidades_lleva)} por ${fmt(t.precio_pack)} €`;
    case 'rebaja_porcentaje':
      return `-${fmt(t.porcentaje)}%`;
    default:
      return '';
  }
};

// Explicación en lenguaje natural para las listas
export const descripcionTipo = (t) => {
  switch (t.mecanica) {
    case 'lleva_paga':
      return `Te llevas ${num(t.unidades_lleva)} y pagas ${num(t.unidades_paga)}`;
    case 'segunda_porcentaje':
      return `La segunda unidad con un ${fmt(t.porcentaje)}% de descuento`;
    case 'pack_precio':
      return `${num(t.unidades_lleva)} unidades por ${fmt(t.precio_pack)} €`;
    case 'rebaja_porcentaje':
      return `${fmt(t.porcentaje)}% de descuento en cada unidad`;
    default:
      return '';
  }
};

// "05/12" para mostrar hasta cuándo vale la oferta
export const fechaCorta = (fechaIso) => {
  if (!fechaIso) return '';
  const d = new Date(`${fechaIso}T00:00:00`);
  return isNaN(d) ? '' : d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' });
};
