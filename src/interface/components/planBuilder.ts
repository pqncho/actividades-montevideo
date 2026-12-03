import "./planBuilder.css";

import type { Actividad } from "../../domain/actividad";
import {
  armarPlanes,
  moverPasoEnPlan,
  quitarPasoDelPlan,
  type CriteriosPlan,
  type OpcionesArmado,
  type PasoPlan,
  type PlanPropuesto,
} from "../../domain/armarPlanes";
import { adaptarActividad } from "../adapters/actividadAdapter";
import { imagenDemoPara } from "../demo/imagenesDemo";
import { formatearDuracion, formatearPrecio } from "../format";

type AccionesArmador = {
  opciones?: OpcionesArmado;
  alVerActividad: (_id: number, _boton: HTMLButtonElement) => void;
  alExplorarCatalogo: (_criterios: CriteriosPlan) => void;
};

type MedioTransporte = "walking" | "transit" | "driving";

function crearElemento<K extends keyof HTMLElementTagNameMap>(
  etiqueta: K,
  clase: string,
  texto = "",
): HTMLElementTagNameMap[K] {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

function crearBotonEdicion(
  etiqueta: string,
  accion: string,
  indice: number,
  deshabilitado = false,
): HTMLButtonElement {
  const boton = crearElemento(
    "button",
    "btn btn-sm btn-outline-secondary",
    etiqueta,
  );
  boton.type = "button";
  boton.dataset.planEditar = accion;
  boton.dataset.indice = String(indice);
  boton.disabled = deshabilitado;
  return boton;
}

function crearPaso(paso: PasoPlan, indice: number, total: number): HTMLElement {
  const tarjeta = crearElemento("article", "plan-step");
  const numero = crearElemento("div", "plan-step-index", String(indice + 1));
  numero.setAttribute("aria-label", `Parada ${indice + 1}`);

  const imagen = crearElemento("img", "plan-step-image");
  imagen.src = imagenDemoPara(adaptarActividad(paso.actividad));
  imagen.alt = "";
  imagen.loading = "lazy";
  imagen.decoding = "async";

  const contenido = crearElemento("div", "plan-step-content flex-grow-1");
  contenido.append(
    crearElemento("h4", "plan-step-name mb-1", paso.actividad.nombreAct),
    crearElemento(
      "p",
      "plan-step-meta mb-1",
      `${formatearDuracion(paso.actividad.duracionEst)} · ${formatearPrecio(paso.actividad.precio)} por persona`,
    ),
    crearElemento(
      "p",
      "plan-step-meta mb-2",
      paso.actividad.zona?.nomZona ?? "Zona no disponible",
    ),
  );
  const acciones = crearElemento("div", "plan-step-actions");
  const subir = crearBotonEdicion("↑ Subir", "subir", indice, indice === 0);
  const bajar = crearBotonEdicion(
    "↓ Bajar",
    "bajar",
    indice,
    indice === total - 1,
  );
  const quitar = crearBotonEdicion("Quitar", "quitar", indice);
  subir.setAttribute(
    "aria-label",
    `Subir ${paso.actividad.nombreAct} una posición`,
  );
  bajar.setAttribute(
    "aria-label",
    `Bajar ${paso.actividad.nombreAct} una posición`,
  );
  quitar.setAttribute(
    "aria-label",
    `Quitar ${paso.actividad.nombreAct} del plan`,
  );
  const detalle = crearElemento(
    "button",
    "btn btn-sm btn-outline-primary",
    "Ver actividad",
  );
  detalle.type = "button";
  detalle.dataset.planActividadId = String(paso.actividad.idAct);
  detalle.setAttribute(
    "aria-label",
    `Ver ficha de ${paso.actividad.nombreAct}`,
  );
  acciones.append(subir, bajar, quitar, detalle);
  contenido.append(acciones);
  tarjeta.append(numero, imagen, contenido);
  return tarjeta;
}

function direccionPaso(paso: PasoPlan): string | null {
  const direccion = paso.actividad.zona?.dirZona?.trim();
  if (!direccion) {
    return null;
  }
  return direccion.toLowerCase().includes("montevideo")
    ? `${direccion}, Uruguay`
    : `${direccion}, Montevideo, Uruguay`;
}

function crearEnlaceRuta(
  direcciones: readonly string[],
  medio: MedioTransporte,
  texto: string,
): HTMLAnchorElement {
  const enlace = crearElemento(
    "a",
    "btn btn-outline-primary plan-route-link",
    texto,
  );
  const parametros = new URLSearchParams({ api: "1", travelmode: medio });
  if (direcciones.length === 1) {
    parametros.set("destination", direcciones[0]);
  } else {
    parametros.set("origin", direcciones[0]);
    parametros.set("destination", direcciones[direcciones.length - 1]);
    if (direcciones.length > 2) {
      parametros.set("waypoints", direcciones.slice(1, -1).join("|"));
    }
  }
  enlace.href = `https://www.google.com/maps/dir/?${parametros.toString()}`;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  enlace.setAttribute(
    "aria-label",
    `${texto}: abrir rutas en Google Maps en una pestaña nueva`,
  );
  return enlace;
}

function enlacesTransporte(direcciones: readonly string[]): HTMLElement {
  const enlaces = crearElemento("div", "plan-route-links");
  enlaces.append(
    crearEnlaceRuta(direcciones, "walking", "Caminando"),
    crearEnlaceRuta(direcciones, "transit", "Transporte público"),
    crearEnlaceRuta(direcciones, "driving", "En auto"),
  );
  return enlaces;
}

function contenidoRutas(plan: PlanPropuesto): HTMLElement {
  const contenido = crearElemento("div", "");
  const direcciones = plan.pasos.map(direccionPaso);
  contenido.append(
    crearElemento(
      "p",
      "mb-3",
      "Consultá en Google Maps las rutas, distancias y tiempos de traslado para organizar la salida. El orden de las paradas es editable.",
    ),
  );
  if (direcciones.some((direccion) => direccion === null)) {
    contenido.append(
      crearElemento(
        "p",
        "mb-0",
        "Falta una dirección para generar la ruta completa.",
      ),
    );
    return contenido;
  }
  const rutas = direcciones as string[];
  contenido.append(
    crearElemento(
      "h5",
      "plan-route-subtitle",
      rutas.length === 1 ? "Cómo llegar" : "Recorrido completo",
    ),
    enlacesTransporte(rutas),
  );
  if (rutas.length > 2) {
    contenido.append(
      crearElemento(
        "p",
        "plan-route-note mt-2 mb-0",
        "Google Maps puede limitar los puntos intermedios según el dispositivo. También podés consultar cada tramo.",
      ),
    );
  }
  for (let i = 1; i < rutas.length; i++) {
    contenido.append(
      crearElemento("h5", "plan-route-subtitle mt-3", `Tramo ${i} → ${i + 1}`),
      enlacesTransporte([rutas[i - 1], rutas[i]]),
    );
  }
  return contenido;
}

function crearPregunta(
  id: string,
  titulo: string,
  contenido: HTMLElement,
  abierta: boolean,
): HTMLElement {
  const item = crearElemento("div", "accordion-item");
  const encabezado = crearElemento("h5", "accordion-header");
  encabezado.id = `${id}-titulo`;
  const boton = crearElemento(
    "button",
    `accordion-button${abierta ? "" : " collapsed"}`,
    titulo,
  );
  boton.type = "button";
  boton.setAttribute("data-bs-toggle", "collapse");
  boton.setAttribute("data-bs-target", `#${id}`);
  boton.setAttribute("aria-expanded", String(abierta));
  boton.setAttribute("aria-controls", id);
  encabezado.append(boton);
  const desplegable = crearElemento(
    "div",
    `accordion-collapse collapse${abierta ? " show" : ""}`,
  );
  desplegable.id = id;
  desplegable.setAttribute("aria-labelledby", encabezado.id);
  const cuerpo = crearElemento("div", "accordion-body");
  cuerpo.append(contenido);
  desplegable.append(cuerpo);
  item.append(encabezado, desplegable);
  return item;
}

function crearAyudaRecorrido(plan: PlanPropuesto): HTMLElement {
  const ayuda = crearElemento("section", "plan-route-help mt-4");
  ayuda.setAttribute("aria-labelledby", "plan-rutas-titulo");
  const titulo = crearElemento(
    "h4",
    "plan-route-heading fw-bold mb-1",
    "Organizá tu recorrido",
  );
  titulo.id = "plan-rutas-titulo";
  const acordeon = crearElemento("div", "accordion plan-route-accordion");
  const duracion = crearElemento(
    "p",
    "mb-0",
    `Las actividades suman ${formatearDuracion(plan.duracionActividades)}. Este valor no incluye traslados, que podés consultar en Google Maps.`,
  );
  const horarios = crearElemento(
    "p",
    "mb-0",
    "Este es un orden sugerido, no una reserva ni una agenda con horas asignadas. Revisá los días y horarios en cada ficha antes de salir.",
  );
  acordeon.append(
    crearPregunta(
      "plan-maps",
      "¿Cómo voy de una actividad a otra?",
      contenidoRutas(plan),
      true,
    ),
    crearPregunta("plan-duracion", "¿Cuánto dura mi salida?", duracion, false),
    crearPregunta(
      "plan-horarios",
      "¿Tengo que verificar los horarios?",
      horarios,
      false,
    ),
  );
  ayuda.append(
    titulo,
    crearElemento("p", "plan-route-intro mb-3", "Información antes de salir."),
    acordeon,
  );
  return ayuda;
}

function crearTarjetaPlan(plan: PlanPropuesto): HTMLElement {
  const tarjeta = crearElemento("article", "plan-option card p-3 p-lg-4");
  const titulo = crearElemento("h3", "h5 fw-bold mb-2", "Tu plan sugerido");
  const resumen = crearElemento(
    "p",
    "plan-option-summary mb-1",
    `${plan.pasos.length} ${plan.pasos.length === 1 ? "parada" : "paradas"} · ${formatearPrecio(plan.precioTotal)} por persona · ${formatearDuracion(plan.duracionActividades)} de actividades`,
  );
  const zona = crearElemento(
    "p",
    "plan-disclaimer mb-3",
    `Zona: ${plan.zona}. Podés cambiar el orden o quitar paradas.`,
  );
  tarjeta.append(titulo, resumen, zona);
  if (plan.pasos.length === 0) {
    tarjeta.append(
      crearElemento(
        "p",
        "mb-0",
        "Quitaste todas las actividades. Usá ‘Ver otro plan’ para empezar uno nuevo.",
      ),
    );
  } else {
    for (let i = 0; i < plan.pasos.length; i++) {
      tarjeta.append(crearPaso(plan.pasos[i], i, plan.pasos.length));
    }
    tarjeta.append(crearAyudaRecorrido(plan));
  }
  return tarjeta;
}

function leerCriterios(formulario: HTMLFormElement): CriteriosPlan {
  const datos = new FormData(formulario);
  const intereses: string[] = [];
  const seleccionados = datos.getAll("intereses");

  for (const seleccionado of seleccionados) {
    intereses.push(String(seleccionado));
  }

  const criterios: CriteriosPlan = {
    contexto: String(datos.get("contexto") ?? ""),
    presupuestoMax: Number(datos.get("presupuesto") ?? 0),
    tiempoMax: Number(datos.get("tiempo") ?? 0),
    cantidadMax: Number(datos.get("cantidad") ?? 4),
    intereses,
  };

  return criterios;
}

const HTML_ARMADOR = `
  <p class="section-eyebrow mb-1">NO SABÉS QUÉ HACER</p>
  <h2 id="plan-builder-title" class="fw-bold mb-2">Armá una salida en Montevideo</h2>
  <p class="plan-intro mb-3">Elegí tus preferencias y descubrí una secuencia de hasta cinco actividades. Después podés moverlas, quitar las que no te gusten y consultar el recorrido en Google Maps.</p>
  <form class="row g-3" id="plan-builder-form">
    <div class="col-12 col-sm-6 col-xl-3">
      <label for="plan-contexto" class="form-label fw-semibold">¿Con quién?</label>
      <select id="plan-contexto" class="form-select" name="contexto">
        <option>Solo</option><option selected>En pareja</option><option>En grupo</option>
      </select>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
      <label for="plan-presupuesto" class="form-label fw-semibold">Presupuesto total por persona</label>
      <select id="plan-presupuesto" class="form-select" name="presupuesto">
        <option value="0">Gratis</option><option value="500">Hasta $500</option>
        <option value="1000">Hasta $1.000</option><option value="2000" selected>Hasta $2.000</option>
        <option value="3000">Hasta $3.000</option><option value="5000">Hasta $5.000</option>
      </select>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
      <label for="plan-tiempo" class="form-label fw-semibold">Tiempo para actividades</label>
      <select id="plan-tiempo" class="form-select" name="tiempo">
        <option value="60">Hasta 60 min</option><option value="120">Hasta 120 min</option>
        <option value="240" selected>Hasta 240 min</option><option value="360">Hasta 6 horas</option>
        <option value="480">Hasta 8 horas</option>
      </select>
    </div>
    <div class="col-12 col-sm-6 col-xl-3">
      <label for="plan-cantidad" class="form-label fw-semibold">Paradas máximas</label>
      <select id="plan-cantidad" class="form-select" name="cantidad">
        <option value="1">1 parada</option><option value="2">Hasta 2</option>
        <option value="3">Hasta 3</option><option value="4" selected>Hasta 4</option>
        <option value="5">Hasta 5</option>
      </select>
    </div>
    <div class="col-12">
      <details class="plan-interests border rounded-3 p-3">
        <summary class="fw-semibold">¿Tenés algún interés en particular? <span class="plan-interest-hint fw-normal">(opcional)</span></summary>
        <p class="plan-interest-description mb-3 mt-2" id="plan-intereses-ayuda">Elegí los que más te gusten. Los priorizamos, pero podemos sumar otras actividades para que descubras opciones nuevas.</p>
        <button type="button" class="btn btn-link plan-clear-interests p-0 mb-3" data-plan-limpiar-intereses="true" aria-label="Quitar intereses seleccionados">Quitar intereses</button>
        <fieldset aria-describedby="plan-intereses-ayuda">
          <legend class="visually-hidden">Intereses que querés priorizar</legend>
          <div class="row g-2">
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Cultura y museos"><span class="form-check-label">Cultura y museos</span></label></div>
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Gastronomía"><span class="form-check-label">Gastronomía</span></label></div>
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Aire libre y paseos"><span class="form-check-label">Aire libre y paseos</span></label></div>
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Música y espectáculos"><span class="form-check-label">Música y espectáculos</span></label></div>
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Vida nocturna"><span class="form-check-label">Vida nocturna</span></label></div>
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Deporte y recreación"><span class="form-check-label">Deporte y recreación</span></label></div>
            <div class="col-12 col-md-6 col-xl-4"><label class="form-check"><input class="form-check-input" type="checkbox" name="intereses" value="Ferias y compras"><span class="form-check-label">Ferias y compras</span></label></div>
          </div>
        </fieldset>
      </details>
    </div>
    <div class="col-12 d-grid d-sm-flex justify-content-sm-end">
      <button type="submit" class="btn btn-primary px-4">Armar mi plan</button>
    </div>
  </form>
  <div class="plan-results mt-4" id="plan-builder-results" aria-live="polite" aria-atomic="false"></div>
`;

function mostrarEstadoVacio(contenedor: HTMLElement): void {
  contenedor.replaceChildren(
    crearElemento(
      "p",
      "mb-3",
      "No encontramos actividades que cumplan esas condiciones. Probá ampliar el presupuesto o el tiempo.",
    ),
  );
  const explorar = crearElemento(
    "button",
    "btn btn-outline-primary",
    "Explorar actividades del catálogo",
  );
  explorar.type = "button";
  explorar.dataset.planExplorar = "true";
  contenedor.append(explorar);
}

type EstadoArmador = {
  criterios: CriteriosPlan;
  planes: PlanPropuesto[];
  indice: number;
  actual: PlanPropuesto | null;
};

function dibujarResultados(
  resultados: HTMLElement,
  estado: EstadoArmador,
): void {
  if (!estado.actual) {
    mostrarEstadoVacio(resultados);
    return;
  }
  resultados.replaceChildren();
  resultados.append(
    crearElemento(
      "p",
      "plan-disclaimer mb-2",
      `Propuesta ${estado.indice + 1} de ${estado.planes.length}. Sin horarios asignados; verificá apertura y traslados antes de salir.`,
    ),
    crearTarjetaPlan(estado.actual),
  );
  if (estado.indice < estado.planes.length - 1) {
    const siguiente = crearElemento(
      "button",
      "btn btn-primary plan-more mt-3",
      "Ver otro plan →",
    );
    siguiente.type = "button";
    siguiente.dataset.planSiguiente = "true";
    resultados.append(siguiente);
  } else if (estado.planes.length > 0) {
    const mensaje =
      estado.planes.length === 1
        ? "Esta es la única propuesta generada para esta búsqueda. Podés cambiar tus preferencias y armar otra."
        : "Ya viste todas las propuestas generadas para esta búsqueda. Podés cambiar tus preferencias y armar otra.";
    const aviso = crearElemento("p", "plan-end-message mt-3 mb-0", mensaje);
    aviso.setAttribute("role", "status");
    resultados.append(aviso);
  }
}

function editarPlan(
  boton: HTMLButtonElement,
  resultados: HTMLElement,
  estado: EstadoArmador,
): void {
  if (!estado.actual) {
    return;
  }
  const indice = Number(boton.dataset.indice);
  const accion = boton.dataset.planEditar;
  if (accion === "quitar") {
    estado.actual = quitarPasoDelPlan(estado.actual, indice);
  } else if (accion === "subir" || accion === "bajar") {
    estado.actual = moverPasoEnPlan(
      estado.actual,
      indice,
      accion === "subir" ? -1 : 1,
    );
  }
  dibujarResultados(resultados, estado);
  const focoIndice =
    accion === "quitar"
      ? Math.min(indice, estado.actual.pasos.length - 1)
      : indice + (accion === "subir" ? -1 : 1);
  const botones = resultados.querySelectorAll<HTMLButtonElement>(
    `button[data-plan-editar="${accion}"]`,
  );
  if (botones.length > 0) {
    botones[Math.max(0, focoIndice)]?.focus();
  } else {
    resultados
      .querySelector<HTMLButtonElement>("button[data-plan-siguiente]")
      ?.focus();
  }
}

function procesarClick(
  evento: MouseEvent,
  resultados: HTMLElement,
  estado: EstadoArmador,
  acciones: AccionesArmador,
): void {
  if (!(evento.target instanceof Element)) {
    return;
  }
  const detalle = evento.target.closest<HTMLButtonElement>(
    "button[data-plan-actividad-id]",
  );
  if (detalle) {
    acciones.alVerActividad(Number(detalle.dataset.planActividadId), detalle);
    return;
  }
  if (evento.target.closest("button[data-plan-explorar]")) {
    acciones.alExplorarCatalogo(estado.criterios);
    return;
  }
  if (
    evento.target.closest("button[data-plan-siguiente]") &&
    estado.indice < estado.planes.length - 1
  ) {
    estado.indice++;
    estado.actual = estado.planes[estado.indice];
    dibujarResultados(resultados, estado);
    const titulo = resultados.querySelector<HTMLElement>(".plan-option h3");
    if (titulo) {
      titulo.tabIndex = -1;
      titulo.focus();
    }
    return;
  }
  const editar = evento.target.closest<HTMLButtonElement>(
    "button[data-plan-editar]",
  );
  if (editar) {
    editarPlan(editar, resultados, estado);
  }
}

function conectarEventos(
  seccion: HTMLElement,
  actividades: readonly Actividad[],
  acciones: AccionesArmador,
): void {
  const formulario =
    seccion.querySelector<HTMLFormElement>("#plan-builder-form");
  const resultados = seccion.querySelector<HTMLElement>(
    "#plan-builder-results",
  );
  if (!formulario || !resultados) {
    throw new Error("No se pudo montar el armador de planes.");
  }
  const estado: EstadoArmador = {
    criterios: leerCriterios(formulario),
    planes: [],
    indice: 0,
    actual: null,
  };
  formulario.addEventListener("click", (evento) => {
    if (!(evento.target instanceof Element)) {
      return;
    }
    if (!evento.target.closest("button[data-plan-limpiar-intereses]")) {
      return;
    }
    const intereses = formulario.querySelectorAll<HTMLInputElement>(
      'input[name="intereses"]',
    );
    intereses.forEach((interes) => {
      interes.checked = false;
    });
  });
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    estado.criterios = leerCriterios(formulario);
    const opciones = acciones.opciones ?? {};
    estado.planes = armarPlanes(actividades, estado.criterios, opciones);
    estado.indice = 0;
    estado.actual = estado.planes[0] ?? null;
    dibujarResultados(resultados, estado);
    resultados.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  resultados.addEventListener("click", (evento) =>
    procesarClick(evento, resultados, estado, acciones),
  );
}

export function montarArmadorPlanes(
  despuesDe: HTMLElement,
  actividades: readonly Actividad[],
  acciones: AccionesArmador,
): void {
  const seccion = crearElemento("section", "plan-builder my-4 p-3 p-lg-4");
  seccion.setAttribute("aria-labelledby", "plan-builder-title");
  seccion.innerHTML = HTML_ARMADOR;
  despuesDe.after(seccion);
  conectarEventos(seccion, actividades, acciones);
}
