import type { Actividad } from "../../domain/actividad";
import type { ActividadVista, HorarioVista } from "../types";

function adaptarHorarios(actividad: Actividad): HorarioVista[] {
  const horarios: HorarioVista[] = [];

  for (const horario of actividad.horarios ?? []) {
    horarios.push({
      dia: horario.dia ?? null,
      horaDesde: horario.horaDesde ?? null,
      horaHasta: horario.horaHasta ?? null,
    });
  }

  return horarios;
}

function obtenerCategorias(actividad: Actividad): string[] {
  const categorias: string[] = [];

  for (const categoria of actividad.categoria ?? []) {
    if (categoria.tipoCat) {
      categorias.push(categoria.tipoCat);
    }
  }

  return categorias;
}

function obtenerContextos(actividad: Actividad): string[] {
  const contextos: string[] = [];

  for (const contexto of actividad.contextoActividad ?? []) {
    if (contexto.contexto) {
      contextos.push(contexto.contexto);
    }
  }

  return contextos;
}

export function adaptarActividad(actividad: Actividad): ActividadVista {
  return {
    idActividad: actividad.idAct,
    nombreAc: actividad.nombreAct ?? null,
    descripcion: actividad.descAct ?? null,
    precio: actividad.precio ?? null,
    duracionEst: actividad.duracionEst ?? null,
    zona: actividad.zona?.nomZona ?? null,
    direccion: actividad.zona?.dirZona ?? null,
    categorias: obtenerCategorias(actividad),
    horarios: adaptarHorarios(actividad),
    contextos: obtenerContextos(actividad),
  };
}

export function adaptarActividades(actividades: Actividad[]): ActividadVista[] {
  const resultado: ActividadVista[] = [];

  for (const actividad of actividades) {
    resultado.push(adaptarActividad(actividad));
  }

  return resultado;
}
