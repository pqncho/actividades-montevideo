import "./style.css";

import {
  ACTIVIDADES_MOCK,
  IDS_ACTIVIDADES_COTIDIANAS,
} from "../data/actividades";
import { filtrarActividades } from "../domain/filtrarActividades";
import { adaptarActividades } from "./adapters/actividadAdapter";
import { crearTarjetaActividad } from "./components/activityCard";
import { montarArmadorPlanes } from "./components/planBuilder";
import { mostrarDetalleActividad } from "./components/activityDetail";
import {
  escribirFiltros,
  montarFiltros,
  type TipoPanelFiltros,
} from "./components/filters";
import {
  copiarFiltros,
  filtrosVacios,
  type ActividadVista,
  type FiltrosSeleccionados,
} from "./types";

const TAMANIO_PAGINA = 20;

function buscarElemento<T extends HTMLElement>(selector: string): T {
  const elemento = document.querySelector<T>(selector);
  if (!elemento) {
    throw new Error(`Falta un elemento de la interfaz: ${selector}`);
  }
  return elemento;
}

const panelDesktop = buscarElemento<HTMLElement>("#desktop-filters");
const panelMobile = buscarElemento<HTMLElement>("#mobile-filters");
const catalogo = buscarElemento<HTMLElement>("#catalog-view");
const ficha = buscarElemento<HTMLElement>("#detail-view");
const listado = buscarElemento<HTMLElement>("#activities-container");
const resumen = buscarElemento<HTMLElement>("#results-summary");
const sinResultados = buscarElemento<HTMLElement>("#no-results");
const botonVerMas = buscarElemento<HTMLButtonElement>("#load-more");
const botonVolver = buscarElemento<HTMLButtonElement>("#back-to-list");
const botonCerrarFiltros = buscarElemento<HTMLButtonElement>(
  "#close-mobile-filters",
);
const tituloFicha = buscarElemento<HTMLElement>("#activity-detail-title");

const actividades: ActividadVista[] = adaptarActividades(ACTIVIDADES_MOCK);

function obtenerResultados(filtros: FiltrosSeleccionados): ActividadVista[] {
  return adaptarActividades(filtrarActividades(ACTIVIDADES_MOCK, filtros));
}

let filtrosAplicados = filtrosVacios();
let filtrosBorradorMobile = filtrosVacios();
let cantidadVisible = TAMANIO_PAGINA;
let resultados = obtenerResultados(filtrosAplicados);
let botonAnterior: HTMLButtonElement | null = null;

function actualizarResumen(): void {
  const visibles = Math.min(cantidadVisible, resultados.length);
  resumen.textContent = `Mostrando ${visibles} de ${resultados.length} actividades`;
  sinResultados.hidden = resultados.length !== 0;
  botonVerMas.hidden = visibles >= resultados.length;
}

function renderizarListado(): void {
  listado.replaceChildren();
  const limite = Math.min(cantidadVisible, resultados.length);

  for (let i = 0; i < limite; i++) {
    listado.append(crearTarjetaActividad(resultados[i]));
  }

  actualizarResumen();
}

function aplicarFiltros(filtros: FiltrosSeleccionados): void {
  filtrosAplicados = copiarFiltros(filtros);
  filtrosBorradorMobile = copiarFiltros(filtrosAplicados);
  cantidadVisible = TAMANIO_PAGINA;
  resultados = obtenerResultados(filtrosAplicados);

  escribirFiltros(panelDesktop, filtrosAplicados);
  escribirFiltros(panelMobile, filtrosAplicados);
  renderizarListado();
}

function cerrarPanelMobile(): void {
  botonCerrarFiltros.click();
}

function quitarTodosLosFiltros(): void {
  aplicarFiltros(filtrosVacios());
  cerrarPanelMobile();
}

function manejarCambioFiltros(
  panel: TipoPanelFiltros,
  nuevos: FiltrosSeleccionados,
): void {
  if (panel === "desktop") {
    aplicarFiltros(nuevos);
  } else {
    filtrosBorradorMobile = copiarFiltros(nuevos);
  }
}

montarFiltros(panelDesktop, "desktop", {
  alCambiar: manejarCambioFiltros,
  alQuitarTodos: quitarTodosLosFiltros,
  alAplicarMobile: () => {},
});

montarFiltros(panelMobile, "mobile", {
  alCambiar: manejarCambioFiltros,
  alQuitarTodos: quitarTodosLosFiltros,
  alAplicarMobile: () => {
    aplicarFiltros(filtrosBorradorMobile);
    cerrarPanelMobile();
  },
});

buscarElemento<HTMLElement>("#mobileFilters").addEventListener(
  "show.bs.offcanvas",
  () => {
    filtrosBorradorMobile = copiarFiltros(filtrosAplicados);
    escribirFiltros(panelMobile, filtrosAplicados);
  },
);

buscarElemento<HTMLButtonElement>("#clear-filters").addEventListener(
  "click",
  quitarTodosLosFiltros,
);

botonVerMas.addEventListener("click", () => {
  const inicio = Math.min(cantidadVisible, resultados.length);
  cantidadVisible += TAMANIO_PAGINA;
  const fin = Math.min(cantidadVisible, resultados.length);

  for (let i = inicio; i < fin; i++) {
    listado.append(crearTarjetaActividad(resultados[i]));
  }

  actualizarResumen();
});

function abrirFicha(actividad: ActividadVista, boton: HTMLButtonElement): void {
  botonAnterior = boton;
  mostrarDetalleActividad(actividad);
  catalogo.hidden = true;
  ficha.hidden = false;
  window.scrollTo(0, 0);
  tituloFicha.focus();
}

function volverAlListado(): void {
  ficha.hidden = true;
  catalogo.hidden = false;
  if (botonAnterior && botonAnterior.isConnected) {
    botonAnterior.focus();
  } else {
    buscarElemento<HTMLElement>("#catalog-title").focus();
  }
}

listado.addEventListener("click", (evento: MouseEvent) => {
  if (!(evento.target instanceof Element)) {
    return;
  }
  const boton = evento.target.closest<HTMLButtonElement>(
    "button[data-actividad-id]",
  );
  if (!boton) {
    return;
  }

  const id = Number(boton.dataset.actividadId);
  const actividad = actividades.find((elemento) => elemento.idActividad === id);
  if (actividad) {
    abrirFicha(actividad, boton);
  }
});

botonVolver.addEventListener("click", volverAlListado);

buscarElemento<HTMLAnchorElement>("#brand-link").addEventListener(
  "click",
  (evento) => {
    evento.preventDefault();
    if (!ficha.hidden) {
      volverAlListado();
    }
  },
);

montarArmadorPlanes(
  buscarElemento<HTMLElement>(".catalog-hero"),
  ACTIVIDADES_MOCK,
  {
    alVerActividad: (id, boton) => {
      const actividad = actividades.find((item) => item.idActividad === id);
      if (actividad) {
        abrirFicha(actividad, boton);
      }
    },
    alExplorarCatalogo: (criterios) => {
      aplicarFiltros({
        tiempoMax: criterios.tiempoMax,
        presupuestoMax: criterios.presupuestoMax,
        zonas: [],
        intereses: [],
        contexto: criterios.contexto,
      });
      const estadoCatalogo = buscarElemento<HTMLElement>("#results-summary");
      estadoCatalogo.tabIndex = -1;
      estadoCatalogo.focus();
    },
    opciones: {
      idsCotidianas: IDS_ACTIVIDADES_COTIDIANAS,
      maxResultados: 24,
    },
  },
);

aplicarFiltros(filtrosVacios());
