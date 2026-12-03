import { beforeEach, describe, expect, test } from "vitest";
import { ACTIVIDADES_MOCK } from "../src/data/actividades";
import { Actividad } from "../src/domain/actividad";
import { Categoria } from "../src/domain/categoria";
import { ContextoActividad } from "../src/domain/contAct";
import {
  filtrarActividades,
  type CriteriosFiltrado,
} from "../src/domain/filtrarActividades";
import { Zona } from "../src/domain/zona";

type OpcionesActividad = {
  nombre?: string;
  precio?: number;
  duracion?: number;
  zona?: string;
  categorias?: string[];
  contextos?: string[];
};

function crearActividad(opciones: OpcionesActividad = {}): Actividad {
  const actividad = new Actividad(
    opciones.nombre ?? "Actividad",
    "Descripción",
    opciones.precio ?? 100,
    opciones.duracion ?? 60,
    new Zona(opciones.zona ?? "Centro", "Dirección"),
  );
  for (const tipo of opciones.categorias ?? []) {
    actividad.agregarCategoria(new Categoria(tipo));
  }
  for (const contexto of opciones.contextos ?? []) {
    actividad.agregarContextoActividad(new ContextoActividad(contexto));
  }
  return actividad;
}

function corromper(
  actividad: Actividad,
  campos: Record<string, unknown>,
): Actividad {
  return Object.assign(actividad, campos);
}

const sinFiltros: CriteriosFiltrado = {
  tiempoMax: null,
  presupuestoMax: null,
  zonas: [],
  intereses: [],
  contexto: null,
};

function filtrar(
  actividades: readonly Actividad[],
  filtros: Partial<CriteriosFiltrado> = {},
): Actividad[] {
  return filtrarActividades(actividades, { ...sinFiltros, ...filtros });
}

function nombres(actividades: readonly Actividad[]): string[] {
  return actividades.map((a) => a.nombreAct);
}

let inventario: Actividad[];

beforeEach(() => {
  inventario = [
    crearActividad({
      nombre: "Zoológico",
      precio: 0,
      duracion: 60,
      zona: "Prado y Capurro",
      categorias: ["Aire libre y paseos"],
      contextos: ["En grupo"],
    }),
    crearActividad({
      nombre: "Café",
      precio: 500,
      duracion: 120,
      zona: "Centro",
      categorias: ["Gastronomía"],
      contextos: ["Solo", "En pareja"],
    }),
    crearActividad({
      nombre: "Atelier",
      precio: 1000,
      duracion: 240,
      zona: "Centro",
      categorias: ["Cultura y museos", "Gastronomía"],
      contextos: ["En pareja"],
    }),
    crearActividad({
      nombre: "Baile",
      precio: 2000,
      duracion: 300,
      zona: "Ciudad Vieja",
      categorias: ["Vida nocturna"],
      contextos: ["En grupo"],
    }),
  ];
});

describe("filtrarActividades - sin filtros", () => {
  test("debería devolver todas las actividades", () => {
    expect(filtrar(inventario)).toHaveLength(4);
  });

  test("debería devolver lista vacía si el catálogo está vacío", () => {
    expect(filtrar([])).toEqual([]);
  });

  test("debería devolver lista vacía si el catálogo está vacío aunque haya filtros", () => {
    expect(
      filtrar([], {
        tiempoMax: 60,
        presupuestoMax: 100,
        zonas: ["Centro"],
        intereses: ["Gastronomía"],
        contexto: "Solo",
      }),
    ).toEqual([]);
  });

  test("debería incluir registros incompletos, porque ningún criterio los necesita", () => {
    const incompleta = corromper(crearActividad({ nombre: "Incompleta" }), {
      _precio: undefined,
      _duracionEst: undefined,
      _zona: undefined,
    });

    expect(filtrar([incompleta, ...inventario])).toContain(incompleta);
  });
});

describe("filtrarActividades - tiempoMax", () => {
  test("debería incluir actividades con duración menor al máximo", () => {
    expect(nombres(filtrar(inventario, { tiempoMax: 90 }))).toEqual([
      "Zoológico",
    ]);
  });

  test("debería incluir actividades con duración igual al máximo (60, 120 y 240)", () => {
    expect(filtrar(inventario, { tiempoMax: 60 })).toHaveLength(1);
    expect(filtrar(inventario, { tiempoMax: 120 })).toHaveLength(2);
    expect(filtrar(inventario, { tiempoMax: 240 })).toHaveLength(3);
  });

  test("debería excluir actividades con duración mayor al máximo", () => {
    const resultado = filtrar(inventario, { tiempoMax: 119 });

    expect(nombres(resultado)).not.toContain("Café");
  });

  test("debería excluir todo si el máximo es 0", () => {
    expect(filtrar(inventario, { tiempoMax: 0 })).toEqual([]);
  });

  test("no debería aplicar el criterio si tiempoMax es null, ni siquiera a duraciones inválidas", () => {
    const actividad = corromper(crearActividad(), { _duracionEst: 0 });

    expect(filtrar([actividad], { tiempoMax: null })).toEqual([actividad]);
  });

  describe("datos inválidos", () => {
    test.each([
      ["0", 0],
      ["negativa", -15],
      ["NaN", NaN],
      ["Infinity", Infinity],
      ["undefined", undefined],
      ["un string", "60"],
    ])("debería excluir una duración %s", (_descripcion, valor) => {
      const actividad = corromper(crearActividad(), { _duracionEst: valor });

      expect(filtrar([actividad], { tiempoMax: Infinity })).toEqual([]);
    });
  });
});

describe("filtrarActividades - presupuestoMax", () => {
  test("debería incluir actividades con precio menor al máximo", () => {
    expect(nombres(filtrar(inventario, { presupuestoMax: 700 }))).toEqual([
      "Café",
      "Zoológico",
    ]);
  });

  test("debería incluir actividades con precio igual al máximo (500, 1000 y 2000)", () => {
    expect(filtrar(inventario, { presupuestoMax: 500 })).toHaveLength(2);
    expect(filtrar(inventario, { presupuestoMax: 1000 })).toHaveLength(3);
    expect(filtrar(inventario, { presupuestoMax: 2000 })).toHaveLength(4);
  });

  test("debería excluir actividades con precio mayor al máximo", () => {
    const resultado = filtrar(inventario, { presupuestoMax: 499 });

    expect(nombres(resultado)).not.toContain("Café");
  });

  test("con presupuesto 0 debería incluir solo las gratuitas", () => {
    expect(nombres(filtrar(inventario, { presupuestoMax: 0 }))).toEqual([
      "Zoológico",
    ]);
  });

  test("no debería aplicar el criterio si presupuestoMax es null, ni siquiera a precios inválidos", () => {
    const actividad = corromper(crearActividad(), { _precio: -1 });

    expect(filtrar([actividad], { presupuestoMax: null })).toEqual([actividad]);
  });

  describe("datos inválidos", () => {
    test.each([
      ["negativo", -10],
      ["NaN", NaN],
      ["Infinity", Infinity],
      ["undefined", undefined],
      ["un string", "100"],
    ])("debería excluir un precio %s", (_descripcion, valor) => {
      const actividad = corromper(crearActividad(), { _precio: valor });

      expect(filtrar([actividad], { presupuestoMax: Infinity })).toEqual([]);
    });
  });
});

describe("filtrarActividades - zonas", () => {
  test("debería incluir las actividades de la zona elegida", () => {
    expect(nombres(filtrar(inventario, { zonas: ["Ciudad Vieja"] }))).toEqual([
      "Baile",
    ]);
  });

  test("debería aplicar OR entre varias zonas", () => {
    const resultado = filtrar(inventario, {
      zonas: ["Centro", "Ciudad Vieja"],
    });

    expect(nombres(resultado)).toEqual(["Atelier", "Baile", "Café"]);
  });

  test("no debería filtrar si la lista de zonas está vacía", () => {
    expect(filtrar(inventario, { zonas: [] })).toHaveLength(4);
  });

  test("debería devolver lista vacía si ninguna actividad está en esas zonas", () => {
    expect(filtrar(inventario, { zonas: ["Otras zonas"] })).toEqual([]);
  });

  test("debería comparar el nombre de la zona exactamente (distingue mayúsculas)", () => {
    expect(filtrar(inventario, { zonas: ["centro"] })).toEqual([]);
  });

  test("debería excluir actividades sin zona cuando hay filtro de zonas", () => {
    const sinZona = corromper(crearActividad(), { _zona: undefined });

    expect(filtrar([sinZona], { zonas: ["Centro"] })).toEqual([]);
  });
});

describe("filtrarActividades - intereses", () => {
  test("debería incluir las actividades con la categoría elegida", () => {
    expect(
      nombres(filtrar(inventario, { intereses: ["Vida nocturna"] })),
    ).toEqual(["Baile"]);
  });

  test("debería aplicar OR entre varios intereses", () => {
    const resultado = filtrar(inventario, {
      intereses: ["Cultura y museos", "Vida nocturna"],
    });

    expect(nombres(resultado)).toEqual(["Atelier", "Baile"]);
  });

  test("debería incluir actividades multicategoría si alguna coincide", () => {
    const resultado = filtrar(inventario, { intereses: ["Gastronomía"] });

    expect(nombres(resultado)).toEqual(["Atelier", "Café"]);
  });

  test("no debería filtrar si la lista de intereses está vacía", () => {
    expect(filtrar(inventario, { intereses: [] })).toHaveLength(4);
  });

  test("debería excluir actividades sin categorías cuando hay filtro de intereses", () => {
    const sinCategorias = crearActividad({ categorias: [] });

    expect(filtrar([sinCategorias], { intereses: ["Gastronomía"] })).toEqual(
      [],
    );
  });

  test("debería devolver lista vacía si ninguna categoría coincide", () => {
    expect(filtrar(inventario, { intereses: ["Deportes"] })).toEqual([]);
  });

  test("debería ignorar categorías null entre valores válidos", () => {
    const actividad = corromper(crearActividad(), {
      _categoria: [null, new Categoria("Gastronomía")],
    });

    expect(filtrar([actividad], { intereses: ["Gastronomía"] })).toEqual([
      actividad,
    ]);
  });

  test("no debería incluir una actividad cuyas únicas categorías son null", () => {
    const actividad = corromper(crearActividad(), { _categoria: [null] });

    expect(filtrar([actividad], { intereses: ["Gastronomía"] })).toEqual([]);
  });

  test.each([
    ["null", null],
    ["undefined", undefined],
  ])("debería tratar una lista de categorías %s como vacía", (_d, valor) => {
    const actividad = corromper(crearActividad(), { _categoria: valor });

    expect(filtrar([actividad], { intereses: ["Gastronomía"] })).toEqual([]);
    expect(filtrar([actividad])).toEqual([actividad]);
  });
});

describe("filtrarActividades - contexto", () => {
  test("debería incluir las actividades con el contexto elegido", () => {
    expect(nombres(filtrar(inventario, { contexto: "En pareja" }))).toEqual([
      "Atelier",
      "Café",
    ]);
  });

  test("debería incluir actividades con varios contextos si alguno coincide", () => {
    expect(nombres(filtrar(inventario, { contexto: "Solo" }))).toEqual([
      "Café",
    ]);
  });

  test("debería excluir actividades sin contextos cuando hay filtro de contexto", () => {
    const sinContextos = crearActividad({ contextos: [] });

    expect(filtrar([sinContextos], { contexto: "Solo" })).toEqual([]);
  });

  test("debería devolver lista vacía si ningún contexto coincide", () => {
    expect(filtrar(inventario, { contexto: "En familia" })).toEqual([]);
  });

  test("no debería filtrar si el contexto es null", () => {
    expect(filtrar(inventario, { contexto: null })).toHaveLength(4);
  });

  test("debería comparar el contexto exactamente (distingue mayúsculas)", () => {
    expect(filtrar(inventario, { contexto: "solo" })).toEqual([]);
  });

  test("debería ignorar contextos null entre valores válidos", () => {
    const actividad = corromper(crearActividad(), {
      _contextoActividad: [null, new ContextoActividad("Solo")],
    });

    expect(filtrar([actividad], { contexto: "Solo" })).toEqual([actividad]);
  });

  test("no debería incluir una actividad cuyos únicos contextos son null", () => {
    const actividad = corromper(crearActividad(), {
      _contextoActividad: [null],
    });

    expect(filtrar([actividad], { contexto: "Solo" })).toEqual([]);
  });

  test.each([
    ["null", null],
    ["undefined", undefined],
  ])("debería tratar una lista de contextos %s como vacía", (_d, valor) => {
    const actividad = corromper(crearActividad(), {
      _contextoActividad: valor,
    });

    expect(filtrar([actividad], { contexto: "Solo" })).toEqual([]);
    expect(filtrar([actividad])).toEqual([actividad]);
  });
});

describe("filtrarActividades - combinación de criterios", () => {
  const filtrosCompletos: CriteriosFiltrado = {
    tiempoMax: 240,
    presupuestoMax: 1000,
    zonas: ["Centro", "Ciudad Vieja"],
    intereses: ["Gastronomía", "Cultura y museos"],
    contexto: "En pareja",
  };

  const cumpleTodo: OpcionesActividad = {
    nombre: "A",
    duracion: 240,
    precio: 1000,
    zona: "Centro",
    categorias: ["Gastronomía"],
    contextos: ["En pareja"],
  };

  test("debería aplicar AND entre todos los grupos activos", () => {
    expect(nombres(filtrarActividades(inventario, filtrosCompletos))).toEqual([
      "Atelier",
      "Café",
    ]);
  });

  test("debería incluir una actividad que cumple todos los criterios", () => {
    const catalogo = [crearActividad(cumpleTodo)];

    expect(filtrarActividades(catalogo, filtrosCompletos)).toHaveLength(1);
  });

  test.each([
    ["el tiempo", { duracion: 241 }],
    ["el presupuesto", { precio: 1001 }],
    ["la zona", { zona: "Cordón" }],
    ["el interés", { categorias: ["Deportes"] }],
    ["el contexto", { contextos: ["En familia"] }],
  ] as [string, OpcionesActividad][])(
    "debería excluir si solo falla %s",
    (_criterio, falla) => {
      const catalogo = [crearActividad({ ...cumpleTodo, ...falla })];

      expect(filtrarActividades(catalogo, filtrosCompletos)).toEqual([]);
    },
  );
});

describe("filtrarActividades - orden del resultado", () => {
  test("debería ordenar alfabéticamente por nombre", () => {
    expect(nombres(filtrar(inventario))).toEqual([
      "Atelier",
      "Baile",
      "Café",
      "Zoológico",
    ]);
  });

  test("debería ignorar mayúsculas y minúsculas al ordenar", () => {
    const catalogo = [
      crearActividad({ nombre: "bicicleta" }),
      crearActividad({ nombre: "Acuario" }),
      crearActividad({ nombre: "Caminata" }),
    ];

    expect(nombres(filtrar(catalogo))).toEqual([
      "Acuario",
      "bicicleta",
      "Caminata",
    ]);
  });

  test("debería ignorar tildes al ordenar", () => {
    const catalogo = [
      crearActividad({ nombre: "Barco" }),
      crearActividad({ nombre: "Árbol" }),
      crearActividad({ nombre: "Cine" }),
    ];

    expect(nombres(filtrar(catalogo))).toEqual(["Árbol", "Barco", "Cine"]);
  });

  test("debería ordenar solo las actividades que pasan el filtro", () => {
    const resultado = filtrar(inventario, { presupuestoMax: 500 });

    expect(nombres(resultado)).toEqual(["Café", "Zoológico"]);
  });

  test("debería poner primero las actividades sin nombre, sin importar el orden de entrada", () => {
    const sinNombre = corromper(crearActividad(), { _nombreAct: undefined });
    const conNombre = crearActividad({ nombre: "Zeta" });

    expect(filtrar([conNombre, sinNombre])).toEqual([sinNombre, conNombre]);
    expect(filtrar([sinNombre, conNombre])).toEqual([sinNombre, conNombre]);
  });
});

describe("filtrarActividades - inmutabilidad", () => {
  test("no debería modificar el orden del catálogo original", () => {
    const antes = [...inventario];

    filtrar(inventario);

    expect(inventario).toEqual(antes);
    expect(nombres(inventario)[0]).toBe("Zoológico");
  });

  test("no debería quitar elementos del catálogo original al filtrar", () => {
    filtrar(inventario, { presupuestoMax: 0 });

    expect(inventario).toHaveLength(4);
  });

  test("debería devolver una lista nueva aunque no haya filtros", () => {
    const resultado = filtrar(inventario);

    expect(resultado).not.toBe(inventario);
  });

  test("debería devolver las mismas instancias, no copias", () => {
    const resultado = filtrar(inventario);

    for (const actividad of resultado) {
      expect(inventario).toContain(actividad);
    }
  });
});

describe("filtrarActividades - catálogo real (ACTIVIDADES_MOCK)", () => {
  test("debería procesar las 111 actividades sin filtros", () => {
    expect(filtrar(ACTIVIDADES_MOCK)).toHaveLength(111);
  });

  test("no debería alterar el catálogo original", () => {
    const originales = [...ACTIVIDADES_MOCK];

    filtrar(ACTIVIDADES_MOCK);

    expect(ACTIVIDADES_MOCK).toEqual(originales);
  });

  test("debería devolver todo el catálogo ordenado alfabéticamente", () => {
    const resultado = filtrar(ACTIVIDADES_MOCK);

    for (let i = 1; i < resultado.length; i++) {
      const comparacion = resultado[i - 1].nombreAct.localeCompare(
        resultado[i].nombreAct,
        "es",
        { sensitivity: "base" },
      );
      expect(comparacion).toBeLessThanOrEqual(0);
    }
  });

  test("debería devolver solo actividades gratuitas con presupuesto 0", () => {
    const resultado = filtrar(ACTIVIDADES_MOCK, { presupuestoMax: 0 });

    expect(resultado.every((a) => a.precio === 0)).toBe(true);
  });

  test("debería devolver solo actividades dentro del tiempo máximo", () => {
    const resultado = filtrar(ACTIVIDADES_MOCK, { tiempoMax: 60 });

    expect(resultado.every((a) => a.duracionEst <= 60)).toBe(true);
  });
});

describe("filtrarActividades - escala", () => {
  test("debería admitir un catálogo de 500 actividades", () => {
    const catalogo = Array.from(
      { length: 500 },
      (_, i) => inventario[i % inventario.length],
    );

    const resultado = filtrar(catalogo, { presupuestoMax: 500 });

    expect(resultado).toHaveLength(250);
  });
});
