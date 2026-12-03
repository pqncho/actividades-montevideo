import type { ActividadVista } from "../types";

const fotosPorLugar = [
  {
    url: new URL("../img/fotos/pocitos.webp", import.meta.url).href,
    ids: [1, 13, 14, 64, 65, 66, 69, 70, 71, 73, 75],
  },
  {
    url: new URL("../img/fotos/sarandi.webp", import.meta.url).href,
    ids: [3, 29, 35, 36],
  },
  {
    url: new URL("../img/fotos/sala-zitarrosa.webp", import.meta.url).href,
    ids: [4],
  },
  {
    url: new URL("../img/fotos/parque-rodo.webp", import.meta.url).href,
    ids: [5, 12, 53, 54, 55, 58, 59, 60, 63],
  },
  {
    url: new URL("../img/fotos/carrasco.webp", import.meta.url).href,
    ids: [6, 78, 80, 81, 84, 86],
  },
  {
    url: new URL("../img/fotos/teatro-solis.webp", import.meta.url).href,
    ids: [8],
  },
  {
    url: new URL("../img/fotos/museo-torres-garcia.webp", import.meta.url).href,
    ids: [9],
  },
  {
    url: new URL("../img/fotos/mercado-del-puerto.webp", import.meta.url).href,
    ids: [10],
  },
  {
    url: new URL("../img/fotos/tristan-narvaja.webp", import.meta.url).href,
    ids: [11],
  },
  {
    url: new URL("../img/fotos/estadio-centenario.webp", import.meta.url).href,
    ids: [18, 102],
  },
  {
    url: new URL("../img/fotos/jardin-botanico.webp", import.meta.url).href,
    ids: [19, 91],
  },
  {
    url: new URL("../img/fotos/museo-carnaval.webp", import.meta.url).href,
    ids: [20],
  },
  {
    url: new URL("../img/fotos/villa-biarritz.webp", import.meta.url).href,
    ids: [21, 68, 74],
  },
  {
    url: new URL("../img/fotos/cinemateca.webp", import.meta.url).href,
    ids: [24],
  },
  {
    url: new URL("../img/fotos/malvin.webp", import.meta.url).href,
    ids: [25, 76, 77, 79, 82, 83, 85],
  },
  {
    url: new URL("../img/fotos/fortaleza-cerro.webp", import.meta.url).href,
    ids: [27, 106],
  },
  {
    url: new URL("../img/fotos/plaza-zabala.webp", import.meta.url).href,
    ids: [28, 34, 38],
  },
  {
    url: new URL("../img/fotos/plaza-matriz.webp", import.meta.url).href,
    ids: [30, 32, 39],
  },
  {
    url: new URL("../img/fotos/plaza-independencia.webp", import.meta.url).href,
    ids: [31, 43, 50],
  },
  {
    url: new URL("../img/fotos/seregni.webp", import.meta.url).href,
    ids: [52, 56, 62],
  },
  {
    url: new URL("../img/fotos/prado.webp", import.meta.url).href,
    ids: [88, 89, 90, 93, 95, 96, 98],
  },
  {
    url: new URL("../img/fotos/rosedal.webp", import.meta.url).href,
    ids: [92, 94],
  },
  {
    url: new URL("../img/fotos/parque-batlle.webp", import.meta.url).href,
    ids: [100, 101, 105, 108, 111],
  },
  {
    url: new URL("../img/fotos/parque-rivera.webp", import.meta.url).href,
    ids: [103, 104, 109, 110],
  },
];

const fotosPorActividad = new Map<number, string>();
for (const foto of fotosPorLugar) {
  for (const id of foto.ids) {
    fotosPorActividad.set(id, foto.url);
  }
}

const imagenesPorCategoria: Record<string, string> = {
  "Cultura y museos": new URL("../img/demo-cultura.svg", import.meta.url).href,
  Gastronomía: new URL("../img/demo-gastronomia.svg", import.meta.url).href,
  "Aire libre y paseos": new URL("../img/demo-paseos.svg", import.meta.url)
    .href,
  "Música y espectáculos": new URL("../img/demo-musica.svg", import.meta.url)
    .href,
  "Vida nocturna": new URL("../img/demo-noche.svg", import.meta.url).href,
  "Deporte y recreación": new URL("../img/demo-deporte.svg", import.meta.url)
    .href,
  "Ferias y compras": new URL("../img/demo-ferias.svg", import.meta.url).href,
};
const imagenGenerica = new URL("../img/demo-generico.svg", import.meta.url)
  .href;

export function imagenDemoPara(actividad: ActividadVista): string {
  const foto = fotosPorActividad.get(actividad.idActividad);
  if (foto) {
    return foto;
  }

  for (const categoria of actividad.categorias) {
    if (imagenesPorCategoria[categoria]) {
      return imagenesPorCategoria[categoria];
    }
  }
  return imagenGenerica;
}
