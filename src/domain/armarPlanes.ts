import type { Actividad } from "./actividad";
import { filtrarActividades } from "./filtrarActividades";

export type CriteriosPlan = {
  contexto: string;
  presupuestoMax: number;
  tiempoMax: number;
  cantidadMax?: number;

  intereses?: string[];
};

export type OpcionesArmado = {
  idsCotidianas?: ReadonlySet<number>;
  maxResultados?: number;
};

export type PasoPlan = { actividad: Actividad };

export type PlanPropuesto = {
  pasos: PasoPlan[];
  zona: string;
  precioTotal: number;
  duracionActividades: number;
};

function zonaDe(actividad: Actividad): string {
  return actividad.zona?.nomZona?.trim() ?? "";
}

function categoriasDe(actividad: Actividad): string[] {
  const resultado: string[] = [];
  for (const categoria of actividad.categoria ?? []) {
    const nombre = categoria?.tipoCat?.trim();
    if (nombre) {
      resultado.push(nombre);
    }
  }
  return resultado;
}

function prepararPlan(pasos: readonly PasoPlan[]): PlanPropuesto {
  let precioTotal = 0;
  let duracionActividades = 0;
  const zonas = new Set<string>();
  for (const paso of pasos) {
    precioTotal += paso.actividad.precio;
    duracionActividades += paso.actividad.duracionEst;
    const zona = zonaDe(paso.actividad);
    if (zona) {
      zonas.add(zona);
    }
  }
  let zona = "Zona no disponible";
  if (zonas.size === 1) {
    zona = [...zonas][0];
  } else if (zonas.size > 1) {
    zona = "Varias zonas";
  }
  return { pasos: [...pasos], zona, precioTotal, duracionActividades };
}

export function moverPasoEnPlan(
  plan: PlanPropuesto,
  indice: number,
  direccion: -1 | 1,
): PlanPropuesto {
  const pasos = [...plan.pasos];
  const destino = indice + direccion;
  if (
    indice >= 0 &&
    indice < pasos.length &&
    destino >= 0 &&
    destino < pasos.length
  ) {
    const temporal = pasos[indice];
    pasos[indice] = pasos[destino];
    pasos[destino] = temporal;
  }
  return prepararPlan(pasos);
}

export function quitarPasoDelPlan(
  plan: PlanPropuesto,
  indice: number,
): PlanPropuesto {
  const pasos = plan.pasos.filter((_, posicion) => posicion !== indice);
  return prepararPlan(pasos);
}

function criteriosValidos(criterios: CriteriosPlan): boolean {
  const cantidad = criterios.cantidadMax ?? 4;
  return (
    criterios.contexto.trim().length > 0 &&
    Number.isFinite(criterios.presupuestoMax) &&
    criterios.presupuestoMax >= 0 &&
    Number.isFinite(criterios.tiempoMax) &&
    criterios.tiempoMax > 0 &&
    Number.isInteger(cantidad) &&
    cantidad >= 1 &&
    cantidad <= 5
  );
}

function candidatasCompatibles(
  actividades: readonly Actividad[],
  criterios: CriteriosPlan,
): Actividad[] {
  const filtros = {
    tiempoMax: criterios.tiempoMax,
    presupuestoMax: criterios.presupuestoMax,
    zonas: [],
    intereses: [],
    contexto: criterios.contexto,
  };
  const filtradas = filtrarActividades(actividades, filtros);
  const candidatas: Actividad[] = [];
  const ids = new Set<number>();
  for (const actividad of filtradas) {
    const id = actividad.idAct;
    if (
      !Number.isInteger(id) ||
      ids.has(id) ||
      !Number.isFinite(actividad.precio) ||
      !Number.isFinite(actividad.duracionEst) ||
      actividad.precio < 0 ||
      actividad.duracionEst <= 0
    ) {
      continue;
    }
    ids.add(id);
    candidatas.push(actividad);
  }
  return candidatas;
}

function coincideConIntereses(
  actividad: Actividad,
  intereses: readonly string[],
): boolean {
  const categorias = categoriasDe(actividad);
  let coincide = false;

  for (const categoria of categorias) {
    for (const interes of intereses) {
      if (categoria.toLowerCase() === interes.trim().toLowerCase()) {
        coincide = true;
      }
    }
  }

  return coincide;
}

function valorCandidata(
  candidata: Actividad,
  elegidas: readonly Actividad[],
  opciones: OpcionesArmado,
  criterios: CriteriosPlan,
): number {
  const ultima = elegidas[elegidas.length - 1];
  let valor = 0;
  if (coincideConIntereses(candidata, criterios.intereses ?? [])) {
    valor += 40;
  }
  if (zonaDe(candidata) && zonaDe(candidata) === zonaDe(ultima)) {
    valor += 35;
  }
  if (!opciones.idsCotidianas?.has(candidata.idAct)) {
    valor += 15;
  }
  const categoriasElegidas = new Set(elegidas.flatMap(categoriasDe));
  if (
    categoriasDe(candidata).some(
      (categoria) => !categoriasElegidas.has(categoria),
    )
  ) {
    valor += 20;
  }
  if (
    !elegidas.some(
      (actividad) =>
        actividad.zona?.dirZona &&
        actividad.zona.dirZona === candidata.zona?.dirZona,
    )
  ) {
    valor += 5;
  }
  return valor;
}

function construirDesde(
  primera: Actividad,
  candidatas: readonly Actividad[],
  criterios: CriteriosPlan,
  opciones: OpcionesArmado,
): PlanPropuesto {
  const elegidas: Actividad[] = [primera];
  let presupuestoRestante = criterios.presupuestoMax - primera.precio;
  let tiempoRestante = criterios.tiempoMax - primera.duracionEst;
  const cantidadMax = criterios.cantidadMax ?? 4;

  while (elegidas.length < cantidadMax) {
    let mejor: Actividad | null = null;
    let mejorPuntaje = Number.NEGATIVE_INFINITY;
    for (const candidata of candidatas) {
      if (
        elegidas.some((actividad) => actividad.idAct === candidata.idAct) ||
        candidata.precio > presupuestoRestante ||
        candidata.duracionEst > tiempoRestante
      ) {
        continue;
      }
      const puntaje = valorCandidata(candidata, elegidas, opciones, criterios);
      if (puntaje > mejorPuntaje) {
        mejorPuntaje = puntaje;
        mejor = candidata;
      }
    }
    if (!mejor) {
      break;
    }
    elegidas.push(mejor);
    presupuestoRestante -= mejor.precio;
    tiempoRestante -= mejor.duracionEst;
  }
  const pasos: PasoPlan[] = [];
  for (const actividad of elegidas) {
    const paso: PasoPlan = { actividad };
    pasos.push(paso);
  }
  const plan = prepararPlan(pasos);
  return plan;
}

function contarOrganizadas(
  plan: PlanPropuesto,
  opciones: OpcionesArmado,
): number {
  return plan.pasos.filter(
    (paso) => !opciones.idsCotidianas?.has(paso.actividad.idAct),
  ).length;
}

function contarPreferidas(
  plan: PlanPropuesto,
  intereses: readonly string[],
): number {
  let cantidad = 0;
  for (const paso of plan.pasos) {
    if (coincideConIntereses(paso.actividad, intereses)) {
      cantidad++;
    }
  }
  return cantidad;
}

function compararPlanes(
  a: PlanPropuesto,
  b: PlanPropuesto,
  opciones: OpcionesArmado,
  criterios: CriteriosPlan,
): number {
  if (a.pasos.length !== b.pasos.length) {
    return b.pasos.length - a.pasos.length;
  }
  const intereses = criterios.intereses ?? [];
  if (intereses.length > 0) {
    const cantidadA = contarPreferidas(a, intereses);
    const cantidadB = contarPreferidas(b, intereses);
    if (cantidadA !== cantidadB) {
      return cantidadB - cantidadA;
    }
  }
  const organizadasA = contarOrganizadas(a, opciones);
  const organizadasB = contarOrganizadas(b, opciones);
  if (organizadasA !== organizadasB) {
    return organizadasB - organizadasA;
  }
  if ((a.zona === "Varias zonas") !== (b.zona === "Varias zonas")) {
    return a.zona === "Varias zonas" ? 1 : -1;
  }
  return a.precioTotal - b.precioTotal;
}

export function armarPlanes(
  actividades: readonly Actividad[],
  criterios: CriteriosPlan,
  opciones: OpcionesArmado = {},
): PlanPropuesto[] {
  if (!criteriosValidos(criterios)) {
    return [];
  }
  const candidatas = candidatasCompatibles(actividades, criterios);
  const planes: PlanPropuesto[] = [];
  const firmas = new Set<string>();
  for (const candidata of candidatas) {
    const plan = construirDesde(candidata, candidatas, criterios, opciones);
    const firma = plan.pasos
      .map((paso) => paso.actividad.idAct)
      .sort((a, b) => a - b)
      .join("-");
    if (firmas.has(firma)) {
      continue;
    }
    firmas.add(firma);
    planes.push(plan);
  }
  planes.sort((a, b) => compararPlanes(a, b, opciones, criterios));
  const limite = Math.max(1, Math.min(opciones.maxResultados ?? 24, 60));
  return planes.slice(0, limite);
}
