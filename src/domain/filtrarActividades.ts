import type { Actividad } from "./actividad";

export type CriteriosFiltrado = {
  tiempoMax: number | null;
  presupuestoMax: number | null;
  zonas: readonly string[];
  intereses: readonly string[];
  contexto: string | null;
};

function coincideTiempo(
  actividad: Actividad,
  tiempoMax: number | null,
): boolean {
  if (tiempoMax === null) {
    return true;
  }
  const duracion = actividad.duracionEst;
  return (
    typeof duracion === "number" &&
    Number.isFinite(duracion) &&
    duracion > 0 &&
    duracion <= tiempoMax
  );
}

function coincidePresupuesto(
  actividad: Actividad,
  presupuestoMax: number | null,
): boolean {
  if (presupuestoMax === null) {
    return true;
  }
  const precio = actividad.precio;
  return (
    typeof precio === "number" &&
    Number.isFinite(precio) &&
    precio >= 0 &&
    precio <= presupuestoMax
  );
}

function coincideZona(actividad: Actividad, zonas: readonly string[]): boolean {
  if (zonas.length === 0) {
    return true;
  }
  const nombreZona = actividad.zona?.nomZona;
  return typeof nombreZona === "string" && zonas.includes(nombreZona);
}

function coincideIntereses(
  actividad: Actividad,
  intereses: readonly string[],
): boolean {
  if (intereses.length === 0) {
    return true;
  }
  for (const categoria of actividad.categoria ?? []) {
    if (categoria && intereses.includes(categoria.tipoCat)) {
      return true;
    }
  }
  return false;
}

function coincideContexto(
  actividad: Actividad,
  contextoElegido: string | null,
): boolean {
  if (contextoElegido === null) {
    return true;
  }
  for (const contexto of actividad.contextoActividad ?? []) {
    if (contexto && contexto.contexto === contextoElegido) {
      return true;
    }
  }
  return false;
}

export function filtrarActividades(
  actividades: readonly Actividad[],
  filtros: CriteriosFiltrado,
): Actividad[] {
  const resultado: Actividad[] = [];

  for (const actividad of actividades) {
    if (
      coincideTiempo(actividad, filtros.tiempoMax) &&
      coincidePresupuesto(actividad, filtros.presupuestoMax) &&
      coincideZona(actividad, filtros.zonas) &&
      coincideIntereses(actividad, filtros.intereses) &&
      coincideContexto(actividad, filtros.contexto)
    ) {
      resultado.push(actividad);
    }
  }

  resultado.sort((a, b) => {
    const nombreA = a.nombreAct ?? "";
    const nombreB = b.nombreAct ?? "";
    return nombreA.localeCompare(nombreB, "es", { sensitivity: "base" });
  });

  return resultado;
}
