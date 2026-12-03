import type { HorarioVista } from "./types";

export const NO_DISPONIBLE = "No disponible";

export function textoDisponible(valor: string | null | undefined): string {
  return valor && valor.trim() ? valor.trim() : NO_DISPONIBLE;
}

export function formatearPrecio(precio: number | null): string {
  if (precio === null || !Number.isFinite(precio) || precio < 0) {
    return NO_DISPONIBLE;
  }
  if (precio === 0) {
    return "Gratis";
  }
  const parteEntera = String(Math.trunc(precio)).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ".",
  );
  return `$ ${parteEntera}`;
}

export function formatearDuracion(duracion: number | null): string {
  if (duracion === null || !Number.isFinite(duracion) || duracion < 0) {
    return NO_DISPONIBLE;
  }
  return `${duracion} min`;
}

function validarHora(hora: string | null): string {
  return hora !== null && /^([01]\d|2[0-3]):[0-5]\d$/.test(hora)
    ? hora
    : NO_DISPONIBLE;
}

export function formatearHorario(horario: HorarioVista): string {
  const dia = textoDisponible(horario.dia);
  const desde = validarHora(horario.horaDesde);
  const hasta = validarHora(horario.horaHasta);
  return `${dia}: ${desde} a ${hasta}`;
}

export function formatearHorarios(horarios: HorarioVista[]): string {
  return horarios.length
    ? horarios.map(formatearHorario).join("; ")
    : NO_DISPONIBLE;
}
