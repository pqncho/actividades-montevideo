export type HorarioVista = {
  dia: string | null;
  horaDesde: string | null;
  horaHasta: string | null;
};

export type ActividadVista = {
  idActividad: number;
  nombreAc: string | null;
  descripcion: string | null;
  precio: number | null;
  duracionEst: number | null;
  zona: string | null;
  direccion: string | null;
  categorias: string[];
  horarios: HorarioVista[];
  contextos: string[];
};

export type FiltrosSeleccionados = {
  tiempoMax: number | null;
  presupuestoMax: number | null;
  zonas: string[];
  intereses: string[];
  contexto: string | null;
};

export function filtrosVacios(): FiltrosSeleccionados {
  return {
    tiempoMax: null,
    presupuestoMax: null,
    zonas: [],
    intereses: [],
    contexto: null,
  };
}

export function copiarFiltros(
  filtros: FiltrosSeleccionados,
): FiltrosSeleccionados {
  return {
    ...filtros,
    zonas: [...filtros.zonas],
    intereses: [...filtros.intereses],
  };
}
