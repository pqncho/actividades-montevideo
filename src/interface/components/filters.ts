import type { FiltrosSeleccionados } from "../types";

type Opcion = { valor: string; etiqueta: string };
export type TipoPanelFiltros = "desktop" | "mobile";

type AccionesFiltros = {
  alCambiar: (panel: TipoPanelFiltros, nuevos: FiltrosSeleccionados) => void;
  alQuitarTodos: () => void;
  alAplicarMobile: () => void;
};

const tiempos: Opcion[] = [
  { valor: "60", etiqueta: "Hasta 60 minutos" },
  { valor: "120", etiqueta: "Hasta 120 minutos" },
  { valor: "240", etiqueta: "Hasta 240 minutos" },
];

const presupuestos: Opcion[] = [
  { valor: "0", etiqueta: "Gratis" },
  { valor: "500", etiqueta: "Hasta $500" },
  { valor: "1000", etiqueta: "Hasta $1.000" },
  { valor: "2000", etiqueta: "Hasta $2.000" },
];

const zonas: Opcion[] = [
  { valor: "Ciudad Vieja", etiqueta: "Ciudad Vieja" },
  { valor: "Centro", etiqueta: "Centro" },
  { valor: "Cordón y Parque Rodó", etiqueta: "Cordón y Parque Rodó" },
  { valor: "Pocitos y Punta Carretas", etiqueta: "Pocitos y Punta Carretas" },
  { valor: "Malvín y Carrasco", etiqueta: "Malvín y Carrasco" },
  { valor: "Prado y Capurro", etiqueta: "Prado y Capurro" },
  { valor: "Otras zonas", etiqueta: "Otras zonas" },
];

const intereses: Opcion[] = [
  { valor: "Cultura y museos", etiqueta: "Cultura y museos" },
  { valor: "Gastronomía", etiqueta: "Gastronomía" },
  { valor: "Aire libre y paseos", etiqueta: "Aire libre y paseos" },
  { valor: "Música y espectáculos", etiqueta: "Música y espectáculos" },
  { valor: "Vida nocturna", etiqueta: "Vida nocturna" },
  { valor: "Deporte y recreación", etiqueta: "Deporte y recreación" },
  { valor: "Ferias y compras", etiqueta: "Ferias y compras" },
];

const contextos: Opcion[] = [
  { valor: "Solo", etiqueta: "Solo" },
  { valor: "En pareja", etiqueta: "En pareja" },
  { valor: "En grupo", etiqueta: "En grupo" },
];

function crearOpciones(
  prefijo: string,
  nombre: string,
  opciones: Opcion[],
  tipo: "radio" | "checkbox",
): string {
  let resultado = "";

  for (let i = 0; i < opciones.length; i++) {
    const opcion = opciones[i];
    const id = `${prefijo}-${nombre}-${i}`;
    resultado += `
      <div class="form-check filter-option">
        <input class="form-check-input" type="${tipo}" id="${id}"
          name="${prefijo}-${nombre}" data-grupo="${nombre}" value="${opcion.valor}" />
        <label class="form-check-label" for="${id}">${opcion.etiqueta}</label>
      </div>`;
  }

  return resultado;
}

function crearGrupo(
  prefijo: string,
  nombre: string,
  titulo: string,
  opciones: Opcion[],
  tipo: "radio" | "checkbox",
): string {
  const limpiarIndividual = `<button type="button" class="btn btn-link filter-clear-group p-0" data-limpiar-grupo="${nombre}" aria-label="Quitar filtro de ${titulo}">Quitar</button>`;

  return `
    <fieldset class="filter-group">
      <legend class="filter-heading"><span>${titulo}</span>${limpiarIndividual}</legend>
      ${crearOpciones(prefijo, nombre, opciones, tipo)}
    </fieldset>`;
}

function radioSeleccionado(
  contenedor: HTMLElement,
  grupo: string,
): number | null {
  const elemento = contenedor.querySelector<HTMLInputElement>(
    `input[data-grupo="${grupo}"]:checked`,
  );
  return elemento ? Number(elemento.value) : null;
}

function opcionUnica(contenedor: HTMLElement, grupo: string): string | null {
  return (
    contenedor.querySelector<HTMLInputElement>(
      `input[data-grupo="${grupo}"]:checked`,
    )?.value ?? null
  );
}

function opcionesMultiples(contenedor: HTMLElement, grupo: string): string[] {
  const marcadas = contenedor.querySelectorAll<HTMLInputElement>(
    `input[data-grupo="${grupo}"]:checked`,
  );
  const valores: string[] = [];
  marcadas.forEach((marcada) => {
    valores.push(marcada.value);
  });
  return valores;
}

export function leerFiltros(contenedor: HTMLElement): FiltrosSeleccionados {
  return {
    tiempoMax: radioSeleccionado(contenedor, "tiempo"),
    presupuestoMax: radioSeleccionado(contenedor, "presupuesto"),
    zonas: opcionesMultiples(contenedor, "zona"),
    intereses: opcionesMultiples(contenedor, "interes"),
    contexto: opcionUnica(contenedor, "contexto"),
  };
}

export function escribirFiltros(
  contenedor: HTMLElement,
  filtros: FiltrosSeleccionados,
): void {
  const elementos =
    contenedor.querySelectorAll<HTMLInputElement>("input[data-grupo]");
  elementos.forEach((elemento) => {
    const grupo = elemento.dataset.grupo;
    if (grupo === "tiempo") {
      elemento.checked =
        filtros.tiempoMax !== null &&
        Number(elemento.value) === filtros.tiempoMax;
    } else if (grupo === "presupuesto") {
      elemento.checked =
        filtros.presupuestoMax !== null &&
        Number(elemento.value) === filtros.presupuestoMax;
    } else if (grupo === "zona") {
      elemento.checked = filtros.zonas.includes(elemento.value);
    } else if (grupo === "interes") {
      elemento.checked = filtros.intereses.includes(elemento.value);
    } else if (grupo === "contexto") {
      elemento.checked = filtros.contexto === elemento.value;
    }
  });
}

export function montarFiltros(
  contenedor: HTMLElement,
  panel: TipoPanelFiltros,
  acciones: AccionesFiltros,
): void {
  contenedor.innerHTML = `
    <form id="${panel}-form-filtros" class="filters-form" autocomplete="off">
      ${
        panel === "desktop"
          ? `
        <div class="filters-top">
          <p class="section-eyebrow mb-1">HACÉLO A TU MANERA</p>
          <h2 class="fs-4 mb-1">Filtrá tu plan</h2>
          <p class="filters-intro mb-0">Un poco de tiempo, mil formas de aprovecharlo.</p>
        </div>`
          : ""
      }
      <div class="filters-fields">
        ${crearGrupo(panel, "tiempo", "Tiempo disponible", tiempos, "radio")}
        ${crearGrupo(panel, "presupuesto", "Presupuesto", presupuestos, "radio")}
        ${crearGrupo(panel, "zona", "Zona", zonas, "checkbox")}
        ${crearGrupo(panel, "interes", "Intereses", intereses, "checkbox")}
        ${crearGrupo(panel, "contexto", "Contexto social", contextos, "radio")}
      </div>
      <div class="filters-actions d-flex gap-2 flex-wrap">
        <button type="button" data-accion="quitar-todos" class="btn btn-outline-primary flex-fill">Quitar filtros</button>
        ${panel === "mobile" ? '<button type="button" data-accion="aplicar" class="btn btn-primary flex-fill">Aplicar filtros</button>' : ""}
      </div>
    </form>`;

  contenedor.addEventListener("change", (evento) => {
    if (evento.target instanceof HTMLInputElement) {
      acciones.alCambiar(panel, leerFiltros(contenedor));
    }
  });

  contenedor.addEventListener("click", (evento) => {
    const objetivo = evento.target;
    if (!(objetivo instanceof Element)) {
      return;
    }

    const quitarGrupo = objetivo.closest<HTMLButtonElement>(
      "button[data-limpiar-grupo]",
    );
    if (quitarGrupo) {
      const nombre = quitarGrupo.dataset.limpiarGrupo;
      const opciones = contenedor.querySelectorAll<HTMLInputElement>(
        `input[data-grupo="${nombre}"]`,
      );
      opciones.forEach((opcion) => {
        opcion.checked = false;
      });
      acciones.alCambiar(panel, leerFiltros(contenedor));
    }

    const quitarTodos = objetivo.closest<HTMLButtonElement>(
      'button[data-accion="quitar-todos"]',
    );
    if (quitarTodos) {
      acciones.alQuitarTodos();
    }

    const aplicar = objetivo.closest<HTMLButtonElement>(
      'button[data-accion="aplicar"]',
    );
    if (aplicar) {
      acciones.alAplicarMobile();
    }
  });

  contenedor
    .querySelector<HTMLFormElement>("form")
    ?.addEventListener("submit", (evento) => {
      evento.preventDefault();
      if (panel === "mobile") {
        acciones.alAplicarMobile();
      }
    });
}
