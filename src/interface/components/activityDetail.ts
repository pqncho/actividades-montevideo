import {
  formatearDuracion,
  formatearHorarios,
  formatearPrecio,
  textoDisponible,
} from "../format";
import { imagenDemoPara } from "../demo/imagenesDemo";
import type { ActividadVista } from "../types";

function agregarDato(
  lista: HTMLDListElement,
  etiqueta: string,
  valor: string,
): void {
  const titulo = document.createElement("dt");
  titulo.className = "col-sm-4 detail-field-label mb-1";
  titulo.textContent = etiqueta;

  const detalle = document.createElement("dd");
  detalle.className = "col-sm-8 detail-field-value mb-3";
  detalle.textContent = valor;
  lista.append(titulo, detalle);
}

export function mostrarDetalleActividad(actividad: ActividadVista): void {
  const titulo = document.querySelector<HTMLElement>("#activity-detail-title");
  const contenedor = document.querySelector<HTMLElement>(
    "#activity-detail-container",
  );
  const imagenContenedor = document.querySelector<HTMLElement>(
    "#activity-detail-image",
  );
  if (!titulo || !contenedor || !imagenContenedor) {
    return;
  }

  titulo.textContent = textoDisponible(actividad.nombreAc);
  contenedor.replaceChildren();
  imagenContenedor.replaceChildren();

  const imagen = document.createElement("img");
  imagen.src = imagenDemoPara(actividad);
  imagen.alt = "";
  imagen.decoding = "async";
  imagenContenedor.append(imagen);

  const descripcion = document.createElement("p");
  descripcion.className = "detail-description mb-4";
  descripcion.textContent = textoDisponible(actividad.descripcion);

  const datos = document.createElement("dl");
  datos.className = "row detail-fields mb-4";
  agregarDato(datos, "Zona", textoDisponible(actividad.zona));
  agregarDato(datos, "Dirección", textoDisponible(actividad.direccion));
  agregarDato(
    datos,
    "Días y horarios de atención",
    formatearHorarios(actividad.horarios),
  );
  agregarDato(datos, "Precio por persona", formatearPrecio(actividad.precio));
  agregarDato(
    datos,
    "Duración estimada",
    formatearDuracion(actividad.duracionEst),
  );

  const botonDestino = document.createElement("a");
  botonDestino.className =
    "btn btn-primary detail-action d-inline-flex align-items-center justify-content-center";
  botonDestino.textContent = "Cómo llegar ↗";

  if (actividad.direccion && actividad.direccion.trim()) {
    botonDestino.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(actividad.direccion.trim())}`;
    botonDestino.target = "_blank";
    botonDestino.rel = "noopener noreferrer";
    botonDestino.setAttribute(
      "aria-label",
      "Cómo llegar con Google Maps (se abre en otra pestaña)",
    );
  } else {
    botonDestino.classList.add("disabled");
    botonDestino.setAttribute("aria-disabled", "true");
    botonDestino.setAttribute("tabindex", "-1");
    botonDestino.title = "Dirección no disponible";
  }

  contenedor.append(descripcion, datos, botonDestino);
}
