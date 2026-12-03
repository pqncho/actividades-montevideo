import {
  formatearDuracion,
  formatearPrecio,
  textoDisponible,
  NO_DISPONIBLE,
} from "../format";
import { imagenDemoPara } from "../demo/imagenesDemo";
import type { ActividadVista } from "../types";

export function crearTarjetaActividad(actividad: ActividadVista): HTMLElement {
  const columna = document.createElement("div");
  columna.className = "col";

  const tarjeta = document.createElement("article");
  tarjeta.className = "card activity-card h-100";

  const fila = document.createElement("div");
  fila.className = "row g-0 h-100";

  const columnaImagen = document.createElement("div");
  columnaImagen.className = "col-4 col-md-12 col-xl-5";

  const cubierta = document.createElement("div");
  cubierta.className = "activity-card-visual";

  const imagen = document.createElement("img");
  imagen.src = imagenDemoPara(actividad);
  imagen.alt = "";
  imagen.loading = "lazy";
  imagen.decoding = "async";

  cubierta.append(imagen);
  columnaImagen.append(cubierta);

  const columnaContenido = document.createElement("div");
  columnaContenido.className = "col-8 col-md-12 col-xl-7";
  const cuerpo = document.createElement("div");
  cuerpo.className = "card-body activity-card-inner d-flex flex-column h-100";

  const titulo = document.createElement("h2");
  titulo.className = "card-title mb-2";
  titulo.textContent = textoDisponible(actividad.nombreAc);

  const bloqueCategorias = document.createElement("div");
  bloqueCategorias.className = "d-flex flex-wrap gap-1";
  const categorias = actividad.categorias.filter(
    (valor) => valor.trim() !== "",
  );
  const visibles = categorias.length ? categorias : [NO_DISPONIBLE];
  for (const categoria of visibles) {
    const etiqueta = document.createElement("span");
    etiqueta.className = "activity-card-category";
    etiqueta.textContent = categoria;
    bloqueCategorias.append(etiqueta);
  }

  const zona = document.createElement("p");
  zona.className = "activity-card-zone mb-2";
  zona.textContent = textoDisponible(actividad.zona);

  const metadatos = document.createElement("div");
  metadatos.className = "activity-card-metadata";
  const precio = document.createElement("span");
  precio.className = "activity-card-price";
  precio.textContent = `Precio por persona: ${formatearPrecio(actividad.precio)}`;
  const duracion = document.createElement("span");
  duracion.className = "activity-card-duration";
  duracion.textContent = `Duración: ${formatearDuracion(actividad.duracionEst)}`;
  metadatos.append(precio, duracion);

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "btn btn-outline-primary card-action mt-auto";
  boton.textContent = "Ver actividad";
  boton.dataset.actividadId = String(actividad.idActividad);
  boton.setAttribute(
    "aria-label",
    `Ver ficha de ${textoDisponible(actividad.nombreAc)}`,
  );

  cuerpo.append(titulo, bloqueCategorias, zona, metadatos, boton);
  columnaContenido.append(cuerpo);
  fila.append(columnaImagen, columnaContenido);
  tarjeta.append(fila);
  columna.append(tarjeta);
  return columna;
}
