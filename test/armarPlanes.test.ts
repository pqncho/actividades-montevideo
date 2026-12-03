import { beforeEach, describe, expect, test, vi } from "vitest";
import type { Actividad } from "../src/domain/actividad";
import {
  armarPlanes,
  moverPasoEnPlan,
  quitarPasoDelPlan,
} from "../src/domain/armarPlanes";
import type { CriteriosPlan, PlanPropuesto } from "../src/domain/armarPlanes";
import { filtrarActividades } from "../src/domain/filtrarActividades";

vi.mock("../src/domain/filtrarActividades", () => ({
  filtrarActividades: vi.fn(),
}));

type DatosActividad = {
  precio?: number;
  duracion?: number;
  zona?: string | null;
  direccion?: string;
  categorias?: string[];
  contextos?: string[];
};

function crearActividad(id: number, datos: DatosActividad = {}): Actividad {
  const {
    precio = 100,
    duracion = 60,
    zona = "Centro",
    direccion = `Dirección ${id}`,
    categorias = [],
    contextos = [],
  } = datos;

  return {
    idAct: id,
    nombreAct: `Actividad ${id}`,
    precio,
    duracionEst: duracion,
    zona: zona === null ? undefined : { nomZona: zona, dirZona: direccion },
    categoria: categorias.map((tipoCat) => ({ tipoCat })),
    contextoActividad: contextos.map((contexto) => ({ contexto })),
  } as unknown as Actividad;
}

function conCampos(
  actividad: Actividad,
  cambios: Record<string, unknown>,
): Actividad {
  return { ...actividad, ...cambios } as unknown as Actividad;
}

function crearVarias(cantidad: number): Actividad[] {
  return Array.from({ length: cantidad }, (_, i) => crearActividad(i + 1));
}

function planDe(...actividades: Actividad[]): PlanPropuesto {
  return {
    pasos: actividades.map((actividad) => ({ actividad })),
    zona: "Zona no disponible",
    precioTotal: 0,
    duracionActividades: 0,
  };
}

function criteriosBase(cambios: Partial<CriteriosPlan> = {}): CriteriosPlan {
  return {
    contexto: "En pareja",
    presupuestoMax: 10000,
    tiempoMax: 10000,
    ...cambios,
  };
}

const idsDe = (plan: PlanPropuesto): number[] =>
  plan.pasos.map((paso) => paso.actividad.idAct);

const firmaDe = (plan: PlanPropuesto): string =>
  [...idsDe(plan)].sort((a, b) => a - b).join("-");

const firmas = (planes: PlanPropuesto[]): string[] => planes.map(firmaDe);

beforeEach(() => {
  vi.mocked(filtrarActividades)
    .mockReset()
    .mockImplementation((actividades) => [...actividades]);
});

describe("moverPasoEnPlan", () => {
  const a1 = crearActividad(1, { zona: "Centro", precio: 100, duracion: 60 });
  const a2 = crearActividad(2, { zona: "Centro", precio: 250, duracion: 30 });
  const a3 = crearActividad(3, { zona: "Pocitos", precio: 50, duracion: 20 });

  test("debería subir una parada (dirección -1)", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = moverPasoEnPlan(plan, 1, -1);

    expect(idsDe(resultado)).toEqual([2, 1, 3]);
  });

  test("debería bajar una parada (dirección 1)", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = moverPasoEnPlan(plan, 1, 1);

    expect(idsDe(resultado)).toEqual([1, 3, 2]);
  });

  test("debería poder mover la primera parada hacia abajo y la última hacia arriba", () => {
    const plan = planDe(a1, a2, a3);

    expect(idsDe(moverPasoEnPlan(plan, 0, 1))).toEqual([2, 1, 3]);
    expect(idsDe(moverPasoEnPlan(plan, 2, -1))).toEqual([1, 3, 2]);
  });

  test.each([
    [0, -1],
    [2, 1],
    [-1, 1],
    [3, -1],
    [99, 1],
  ] as const)(
    "no debería cambiar el orden si el movimiento sale de rango (índice %i, dirección %i)",
    (indice, direccion) => {
      const plan = planDe(a1, a2, a3);

      const resultado = moverPasoEnPlan(plan, indice, direccion);

      expect(idsDe(resultado)).toEqual([1, 2, 3]);
    },
  );

  test("debería recalcular totales y zona aunque el plan recibido los tenga desactualizados", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = moverPasoEnPlan(plan, 0, 1);

    expect(resultado.precioTotal).toBe(400);
    expect(resultado.duracionActividades).toBe(110);
    expect(resultado.zona).toBe("Varias zonas");
  });

  test("no debería modificar el plan original", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = moverPasoEnPlan(plan, 0, 1);

    expect(resultado).not.toBe(plan);
    expect(resultado.pasos).not.toBe(plan.pasos);
    expect(idsDe(plan)).toEqual([1, 2, 3]);
    expect(plan.precioTotal).toBe(0);
  });

  test("debería conservar las mismas actividades (sin copiarlas ni modificarlas)", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = moverPasoEnPlan(plan, 0, 1);

    expect(resultado.pasos[0].actividad).toBe(a2);
    expect(resultado.pasos[1].actividad).toBe(a1);
    expect(a1.precio).toBe(100);
  });

  test("debería devolver un plan vacío válido si el plan no tiene paradas", () => {
    const resultado = moverPasoEnPlan(planDe(), 0, 1);

    expect(resultado.pasos).toEqual([]);
    expect(resultado.zona).toBe("Zona no disponible");
    expect(resultado.precioTotal).toBe(0);
    expect(resultado.duracionActividades).toBe(0);
  });
});

describe("quitarPasoDelPlan", () => {
  const a1 = crearActividad(1, { zona: "Centro", precio: 100, duracion: 60 });
  const a2 = crearActividad(2, { zona: "Pocitos", precio: 250, duracion: 30 });
  const a3 = crearActividad(3, { zona: "Centro", precio: 100, duracion: 60 });

  test("debería quitar la parada del índice indicado manteniendo el orden del resto", () => {
    const plan = planDe(a1, a2, a3);

    expect(idsDe(quitarPasoDelPlan(plan, 0))).toEqual([2, 3]);
    expect(idsDe(quitarPasoDelPlan(plan, 1))).toEqual([1, 3]);
    expect(idsDe(quitarPasoDelPlan(plan, 2))).toEqual([1, 2]);
  });

  test("debería recalcular precio total y duración", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = quitarPasoDelPlan(plan, 1);

    expect(resultado.precioTotal).toBe(200);
    expect(resultado.duracionActividades).toBe(120);
  });

  test("debería recalcular la zona: de 'Varias zonas' a una sola", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = quitarPasoDelPlan(plan, 1);

    expect(resultado.zona).toBe("Centro");
  });

  test("debería mantener 'Varias zonas' si siguen quedando zonas distintas", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = quitarPasoDelPlan(plan, 0);

    expect(resultado.zona).toBe("Varias zonas");
  });

  test("debería permitir una secuencia vacía al quitar la única parada", () => {
    const plan = planDe(a1);

    const resultado = quitarPasoDelPlan(plan, 0);

    expect(resultado.pasos).toEqual([]);
    expect(resultado.zona).toBe("Zona no disponible");
    expect(resultado.precioTotal).toBe(0);
    expect(resultado.duracionActividades).toBe(0);
  });

  test.each([-1, 3, 99])(
    "no debería quitar nada si el índice %i no existe",
    (indice) => {
      const plan = planDe(a1, a2, a3);

      const resultado = quitarPasoDelPlan(plan, indice);

      expect(idsDe(resultado)).toEqual([1, 2, 3]);
      expect(resultado.precioTotal).toBe(450);
    },
  );

  test("no debería modificar el plan original", () => {
    const plan = planDe(a1, a2, a3);

    const resultado = quitarPasoDelPlan(plan, 1);

    expect(resultado).not.toBe(plan);
    expect(idsDe(plan)).toEqual([1, 2, 3]);
  });
});

describe("armarPlanes - criterios inválidos", () => {
  const casos: [string, Partial<CriteriosPlan>][] = [
    ["contexto vacío", { contexto: "" }],
    ["contexto con solo espacios", { contexto: "   " }],
    ["presupuesto negativo", { presupuestoMax: -1 }],
    ["presupuesto NaN", { presupuestoMax: NaN }],
    ["presupuesto infinito", { presupuestoMax: Infinity }],
    ["tiempo 0", { tiempoMax: 0 }],
    ["tiempo negativo", { tiempoMax: -10 }],
    ["tiempo NaN", { tiempoMax: NaN }],
    ["tiempo infinito", { tiempoMax: Infinity }],
    ["cantidadMax 0", { cantidadMax: 0 }],
    ["cantidadMax mayor a 5", { cantidadMax: 6 }],
    ["cantidadMax negativa", { cantidadMax: -1 }],
    ["cantidadMax con decimales", { cantidadMax: 2.5 }],
    ["cantidadMax NaN", { cantidadMax: NaN }],
  ];

  test.each(casos)("debería devolver [] con %s", (_nombre, cambios) => {
    const planes = armarPlanes(crearVarias(3), criteriosBase(cambios));

    expect(planes).toEqual([]);
  });

  test("no debería consultar el filtro si los criterios son inválidos", () => {
    armarPlanes(crearVarias(3), criteriosBase({ contexto: "" }));

    expect(filtrarActividades).not.toHaveBeenCalled();
  });
});

describe("armarPlanes - criterios en el límite (válidos)", () => {
  test("debería aceptar presupuesto 0 con actividades gratuitas", () => {
    const actividades = [
      crearActividad(1, { precio: 0 }),
      crearActividad(2, { precio: 0 }),
    ];

    const planes = armarPlanes(
      actividades,
      criteriosBase({ presupuestoMax: 0 }),
    );

    expect(firmas(planes)).toEqual(["1-2"]);
    expect(planes[0].precioTotal).toBe(0);
  });

  test.each([1, 5])("debería aceptar cantidadMax %i", (cantidadMax) => {
    const planes = armarPlanes(crearVarias(6), criteriosBase({ cantidadMax }));

    expect(planes.length).toBeGreaterThan(0);
    expect(planes[0].pasos).toHaveLength(cantidadMax);
  });

  test("debería aceptar un contexto con espacios alrededor mientras no quede vacío", () => {
    const planes = armarPlanes(
      crearVarias(2),
      criteriosBase({ contexto: "  Solo  " }),
    );

    expect(planes.length).toBeGreaterThan(0);
  });
});

describe("armarPlanes - sin resultados", () => {
  test("debería devolver [] si no hay actividades", () => {
    expect(armarPlanes([], criteriosBase())).toEqual([]);
  });

  test("debería devolver [] si el filtro no deja ninguna actividad", () => {
    vi.mocked(filtrarActividades).mockReturnValueOnce([]);

    expect(armarPlanes(crearVarias(3), criteriosBase())).toEqual([]);
  });
});

describe("armarPlanes - uso del filtro general", () => {
  test("debería llamar al filtro una vez con las actividades y los criterios estrictos", () => {
    const actividades = crearVarias(3);

    armarPlanes(
      actividades,
      criteriosBase({
        contexto: "En pareja",
        presupuestoMax: 1000,
        tiempoMax: 120,
      }),
    );

    expect(filtrarActividades).toHaveBeenCalledTimes(1);
    expect(filtrarActividades).toHaveBeenCalledWith(actividades, {
      tiempoMax: 120,
      presupuestoMax: 1000,
      zonas: [],
      intereses: [],
      contexto: "En pareja",
    });
  });

  test("no debería pasar los intereses al filtro (son preferencias, no requisitos)", () => {
    armarPlanes(crearVarias(2), criteriosBase({ intereses: ["Gastronomía"] }));

    expect(filtrarActividades).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ intereses: [] }),
    );
  });

  test("debería armar planes únicamente con las actividades que devuelve el filtro", () => {
    const a1 = crearActividad(1);
    const a2 = crearActividad(2);
    const a3 = crearActividad(3);
    vi.mocked(filtrarActividades).mockReturnValueOnce([a2]);

    const planes = armarPlanes([a1, a2, a3], criteriosBase());

    expect(planes).toHaveLength(1);
    expect(idsDe(planes[0])).toEqual([2]);
  });
});

describe("armarPlanes - candidatas válidas", () => {
  test("debería devolver un plan completo para una única actividad", () => {
    const actividad = crearActividad(1, {
      precio: 100,
      duracion: 60,
      zona: "Centro",
    });

    const planes = armarPlanes([actividad], criteriosBase());

    expect(planes).toEqual([
      {
        pasos: [{ actividad }],
        zona: "Centro",
        precioTotal: 100,
        duracionActividades: 60,
      },
    ]);
  });

  const invalidas: [string, Record<string, unknown>][] = [
    ["sin id", { idAct: undefined }],
    ["id no entero", { idAct: 1.5 }],
    ["precio NaN", { precio: NaN }],
    ["precio infinito", { precio: Infinity }],
    ["precio negativo", { precio: -1 }],
    ["duración NaN", { duracionEst: NaN }],
    ["duración infinita", { duracionEst: Infinity }],
    ["duración 0", { duracionEst: 0 }],
    ["duración negativa", { duracionEst: -30 }],
  ];

  test.each(invalidas)(
    "debería descartar actividades con %s",
    (_nombre, cambios) => {
      const valida = crearActividad(10);
      const invalida = conCampos(crearActividad(11), cambios);

      const planes = armarPlanes([valida, invalida], criteriosBase());

      expect(planes.map(idsDe)).toEqual([[10]]);
    },
  );

  test("debería aceptar el id 0 y el precio 0", () => {
    const actividad = crearActividad(0, { precio: 0 });

    const planes = armarPlanes([actividad], criteriosBase());

    expect(planes.map(idsDe)).toEqual([[0]]);
  });

  test("debería quedarse con la primera actividad cuando hay ids repetidos", () => {
    const primera = crearActividad(1);
    const repetida = conCampos(crearActividad(1), { nombreAct: "Repetida" });

    const planes = armarPlanes([primera, repetida], criteriosBase());

    expect(planes).toHaveLength(1);
    expect(planes[0].pasos).toHaveLength(1);
    expect(planes[0].pasos[0].actividad).toBe(primera);
  });
});

describe("armarPlanes - restricciones de presupuesto, tiempo y cantidad", () => {
  test("no debería superar el presupuesto máximo y debería mostrar primero los planes con más paradas", () => {
    const cara = crearActividad(1, { precio: 450 });
    const b = crearActividad(2, { precio: 100 });
    const c = crearActividad(3, { precio: 100 });
    const d = crearActividad(4, { precio: 100 });

    const planes = armarPlanes(
      [cara, b, c, d],
      criteriosBase({ presupuestoMax: 500 }),
    );

    expect(firmas(planes)).toEqual(["2-3-4", "1"]);
    for (const plan of planes) {
      expect(plan.precioTotal).toBeLessThanOrEqual(500);
    }
  });

  test("debería permitir que el precio total sea exactamente el presupuesto máximo", () => {
    const actividades = [crearActividad(1), crearActividad(2)];

    const planes = armarPlanes(
      actividades,
      criteriosBase({ presupuestoMax: 200 }),
    );

    expect(firmas(planes)).toEqual(["1-2"]);
    expect(planes[0].precioTotal).toBe(200);
  });

  test("no debería superar el tiempo máximo", () => {
    const planes = armarPlanes(
      crearVarias(3),
      criteriosBase({ tiempoMax: 130 }),
    );

    expect(planes.length).toBeGreaterThan(0);
    for (const plan of planes) {
      expect(plan.duracionActividades).toBeLessThanOrEqual(130);
      expect(plan.pasos).toHaveLength(2);
    }
  });

  test("debería permitir que la duración total sea exactamente el tiempo máximo", () => {
    const planes = armarPlanes(
      [crearActividad(1), crearActividad(2)],
      criteriosBase({ tiempoMax: 120 }),
    );

    expect(firmas(planes)).toEqual(["1-2"]);
    expect(planes[0].duracionActividades).toBe(120);
  });

  test("debería usar un máximo de 4 paradas por defecto", () => {
    const planes = armarPlanes(crearVarias(6), criteriosBase());

    expect(planes.length).toBeGreaterThan(0);
    for (const plan of planes) {
      expect(plan.pasos).toHaveLength(4);
    }
  });

  test("debería respetar cantidadMax cuando se indica", () => {
    const planes = armarPlanes(
      crearVarias(6),
      criteriosBase({ cantidadMax: 5 }),
    );

    for (const plan of planes) {
      expect(plan.pasos).toHaveLength(5);
    }
  });

  test("con cantidadMax 1 debería devolver un plan por actividad", () => {
    const planes = armarPlanes(
      crearVarias(6),
      criteriosBase({ cantidadMax: 1 }),
    );

    expect(planes).toHaveLength(6);
    for (const plan of planes) {
      expect(plan.pasos).toHaveLength(1);
    }
  });

  test("no debería repetir una actividad dentro del mismo plan", () => {
    const planes = armarPlanes(crearVarias(6), criteriosBase());

    for (const plan of planes) {
      expect(new Set(idsDe(plan)).size).toBe(plan.pasos.length);
    }
  });
});

describe("armarPlanes - cálculo de zona y totales del plan", () => {
  test("debería usar el nombre de la zona si todas las paradas son de la misma", () => {
    const planes = armarPlanes(
      [crearActividad(1), crearActividad(2)],
      criteriosBase(),
    );

    expect(planes[0].zona).toBe("Centro");
  });

  test("debería ignorar espacios al comparar zonas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: " Centro " }),
        crearActividad(2, { zona: "Centro" }),
      ],
      criteriosBase(),
    );

    expect(planes).toHaveLength(1);
    expect(planes[0].zona).toBe("Centro");
  });

  test("debería informar 'Varias zonas' si hay paradas de zonas distintas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: "Centro" }),
        crearActividad(2, { zona: "Pocitos" }),
      ],
      criteriosBase(),
    );

    expect(planes).toHaveLength(1);
    expect(planes[0].zona).toBe("Varias zonas");
  });

  test("debería informar 'Zona no disponible' si ninguna actividad tiene zona", () => {
    const planes = armarPlanes(
      [crearActividad(1, { zona: null })],
      criteriosBase(),
    );

    expect(planes[0].zona).toBe("Zona no disponible");
  });

  test("debería sumar precio y duración de todas las paradas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { precio: 100, duracion: 30 }),
        crearActividad(2, { precio: 250, duracion: 45 }),
        crearActividad(3, { precio: 0, duracion: 15 }),
      ],
      criteriosBase(),
    );

    expect(planes).toHaveLength(1);
    expect(planes[0].precioTotal).toBe(350);
    expect(planes[0].duracionActividades).toBe(90);
  });
});

describe("armarPlanes - selección de paradas", () => {
  test("debería ignorar categorías con tipoCat nulo, indefinido o vacío", () => {
    const actividad1 = conCampos(crearActividad(1), {
      categoria: [
        undefined,
        { tipoCat: null },
        { tipoCat: undefined },
        { tipoCat: "   " },
        { tipoCat: "Cultura" },
      ],
    });

    const actividad2 = conCampos(crearActividad(2), {
      categoria: [],
    });

    const actividad3 = conCampos(crearActividad(3), {
      categoria: undefined,
    });

    const planes = armarPlanes(
      [actividad1, actividad2, actividad3],
      criteriosBase({
        cantidadMax: 1,
        intereses: ["Cultura"],
      }),
    );

    expect(firmas(planes)).toEqual(["1", "2", "3"]);
  });

  test("debería preferir la actividad de la misma zona que la última elegida", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: "Centro", precio: 100 }),
        crearActividad(2, { zona: "Pocitos", precio: 100 }),
        crearActividad(3, { zona: "Centro", precio: 300 }),
      ],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(firmas(planes)).toEqual(["1-3", "1-2"]);
  });

  test("debería ignorar zonas vacías al comparar zonas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: null }),
        crearActividad(2, { zona: "Centro" }),
        crearActividad(3, { zona: null }),
      ],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(firmas(planes)).toEqual(["1-2", "1-3"]);
    expect(planes[0].zona).toBe("Centro");
    expect(planes[1].zona).toBe("Zona no disponible");
  });

  test("debería dar prioridad a los intereses (sin distinguir mayúsculas ni espacios)", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: "Centro", categorias: ["Cultura"] }),
        crearActividad(2, { zona: "Pocitos", categorias: ["Gastronomía"] }),
        crearActividad(3, { zona: "Centro", categorias: ["Aire libre"] }),
      ],
      criteriosBase({ cantidadMax: 2, intereses: ["  GASTRONOMÍA "] }),
    );

    expect(firmas(planes)).toEqual(["1-2", "2-3"]);
  });

  test("no debería excluir actividades que no coinciden con los intereses", () => {
    const planes = armarPlanes(
      crearVarias(3),
      criteriosBase({ cantidadMax: 1, intereses: ["Deportes"] }),
    );

    expect(firmas(planes)).toEqual(["1", "2", "3"]);
  });
});

describe("armarPlanes - selección de paradas por preferencias", () => {
  test("debería preferir actividades que no son cotidianas", () => {
    const planes = armarPlanes(
      crearVarias(3),
      criteriosBase({ cantidadMax: 2 }),
      { idsCotidianas: new Set([2]) },
    );

    expect(firmas(planes)).toEqual(["1-3", "1-2"]);
  });

  test("debería preferir actividades con una categoría que todavía no está en el plan", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { categorias: ["Cultura"] }),
        crearActividad(2, { categorias: ["Cultura"] }),
        crearActividad(3, { categorias: ["Gastronomía"] }),
      ],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(firmas(planes)).toEqual(["1-3", "2-3"]);
  });

  test("debería preferir actividades en una dirección distinta a las ya elegidas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { direccion: "Av. A" }),
        crearActividad(2, { direccion: "Av. A" }),
        crearActividad(3, { direccion: "Av. B" }),
      ],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(firmas(planes)).toEqual(["1-3", "2-3"]);
  });

  test("debería desempatar eligiendo la primera candidata de la lista", () => {
    const planes = armarPlanes(
      crearVarias(3),
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(firmas(planes)).toEqual(["1-2", "1-3"]);
  });
});

describe("armarPlanes - planes repetidos", () => {
  test("no debería repetir planes con las mismas actividades en distinto orden", () => {
    const planes = armarPlanes(
      [crearActividad(1), crearActividad(2)],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(planes).toHaveLength(1);
  });

  test("debería devolver firmas únicas", () => {
    const planes = armarPlanes(crearVarias(6), criteriosBase());

    const todas = firmas(planes);
    expect(new Set(todas).size).toBe(todas.length);
  });
});

describe("armarPlanes - orden de los planes", () => {
  test("debería desempatar por precio cuando las actividades organizadas y las zonas empatan", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { precio: 300, zona: "Centro" }),
        crearActividad(2, { precio: 100, zona: "Centro" }),
      ],
      criteriosBase({ cantidadMax: 1 }),
      { idsCotidianas: new Set() },
    );

    expect(firmas(planes)).toEqual(["2", "1"]);
    expect(planes.map((plan) => plan.precioTotal)).toEqual([100, 300]);
  });

  test("debería poner primero el plan de una sola zona aunque el de varias zonas se genere antes", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: "Centro" }),
        crearActividad(2, { zona: "Pocitos" }),
        crearActividad(3, { zona: "Pocitos" }),
      ],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(planes[0].zona).toBe("Pocitos");
    expect(planes[1].zona).toBe("Varias zonas");
  });

  test("debería mostrar primero los planes con más paradas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { precio: 450 }),
        crearActividad(2),
        crearActividad(3),
        crearActividad(4),
      ],
      criteriosBase({ presupuestoMax: 500 }),
    );

    expect(planes[0].pasos.length).toBeGreaterThan(planes[1].pasos.length);
  });

  test("debería mostrar primero los planes con más actividades de interés", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { categorias: ["Cultura"] }),
        crearActividad(2, { categorias: ["Gastronomía"] }),
      ],
      criteriosBase({ cantidadMax: 1, intereses: ["Gastronomía"] }),
    );

    expect(firmas(planes)).toEqual(["2", "1"]);
  });
});

describe("armarPlanes - orden de los planes por desempates", () => {
  test("debería priorizar los intereses por encima de las actividades organizadas", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { categorias: ["Cultura"] }),
        crearActividad(2, { categorias: ["Gastronomía"] }),
      ],
      criteriosBase({ cantidadMax: 1, intereses: ["Gastronomía"] }),
      { idsCotidianas: new Set([2]) },
    );

    expect(firmas(planes)).toEqual(["2", "1"]);
  });

  test("debería mostrar primero los planes con más actividades organizadas (no cotidianas)", () => {
    const planes = armarPlanes(
      [crearActividad(1), crearActividad(2)],
      criteriosBase({ cantidadMax: 1 }),
      { idsCotidianas: new Set([1]) },
    );

    expect(firmas(planes)).toEqual(["2", "1"]);
  });

  test("debería priorizar las actividades organizadas por encima del precio", () => {
    const planes = armarPlanes(
      [crearActividad(1, { precio: 50 }), crearActividad(2, { precio: 500 })],
      criteriosBase({ cantidadMax: 1 }),
      { idsCotidianas: new Set([1]) },
    );

    expect(firmas(planes)).toEqual(["2", "1"]);
  });

  test("debería dejar al final los planes de 'Varias zonas', aunque sean más baratos", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { zona: "Centro", precio: 100 }),
        crearActividad(2, { zona: "Pocitos", precio: 100 }),
        crearActividad(3, { zona: "Centro", precio: 300 }),
      ],
      criteriosBase({ cantidadMax: 2 }),
    );

    expect(planes[0].zona).toBe("Centro");
    expect(planes[0].precioTotal).toBe(400);
    expect(planes[1].zona).toBe("Varias zonas");
    expect(planes[1].precioTotal).toBe(200);
  });

  test("debería ordenar por precio total ascendente cuando todo lo demás empata", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { precio: 300 }),
        crearActividad(2, { precio: 100 }),
        crearActividad(3, { precio: 200 }),
      ],
      criteriosBase({ cantidadMax: 1 }),
    );

    expect(firmas(planes)).toEqual(["2", "3", "1"]);
  });
});

describe("armarPlanes - límite de resultados", () => {
  test("debería devolver como máximo 24 planes por defecto", () => {
    const planes = armarPlanes(
      crearVarias(30),
      criteriosBase({ cantidadMax: 1 }),
    );

    expect(planes).toHaveLength(24);
  });

  test("debería respetar maxResultados", () => {
    const planes = armarPlanes(
      crearVarias(30),
      criteriosBase({ cantidadMax: 1 }),
      { maxResultados: 5 },
    );

    expect(planes).toHaveLength(5);
  });

  test("debería limitar maxResultados a 60", () => {
    const planes = armarPlanes(
      crearVarias(70),
      criteriosBase({ cantidadMax: 1 }),
      { maxResultados: 100 },
    );

    expect(planes).toHaveLength(60);
  });

  test.each([0, -5])(
    "debería devolver al menos 1 plan si maxResultados es %i",
    (maxResultados) => {
      const planes = armarPlanes(
        crearVarias(5),
        criteriosBase({ cantidadMax: 1 }),
        { maxResultados },
      );

      expect(planes).toHaveLength(1);
    },
  );

  test("debería devolver todos los planes si hay menos que el límite", () => {
    const planes = armarPlanes(
      crearVarias(3),
      criteriosBase({ cantidadMax: 1 }),
      { maxResultados: 10 },
    );

    expect(planes).toHaveLength(3);
  });

  test("debería devolver los mejores planes al recortar", () => {
    const planes = armarPlanes(
      [
        crearActividad(1, { precio: 300 }),
        crearActividad(2, { precio: 100 }),
        crearActividad(3, { precio: 200 }),
      ],
      criteriosBase({ cantidadMax: 1 }),
      { maxResultados: 2 },
    );

    expect(firmas(planes)).toEqual(["2", "3"]);
  });
});

describe("armarPlanes - efectos secundarios", () => {
  test("no debería modificar la lista de actividades recibida", () => {
    const actividades = crearVarias(4);
    const copia = [...actividades];

    armarPlanes(actividades, criteriosBase());

    expect(actividades).toEqual(copia);
    expect(actividades).toHaveLength(4);
  });

  test("debería usar las mismas instancias de actividad recibidas (sin copiarlas)", () => {
    const actividad = crearActividad(1);

    const planes = armarPlanes([actividad], criteriosBase());

    expect(planes[0].pasos[0].actividad).toBe(actividad);
  });

  test("debería funcionar sin el parámetro opciones", () => {
    expect(() => armarPlanes(crearVarias(3), criteriosBase())).not.toThrow();
  });

  test("debería devolver el mismo resultado en llamadas repetidas", () => {
    const actividades = crearVarias(5);

    const primera = armarPlanes(actividades, criteriosBase());
    const segunda = armarPlanes(actividades, criteriosBase());

    expect(firmas(segunda)).toEqual(firmas(primera));
  });
});

test("integración: armarPlanes con el filtrarActividades real (contexto, presupuesto y tiempo)", async () => {
  const { filtrarActividades: filtrarActividadesReal } = await vi.importActual<
    typeof import("../src/domain/filtrarActividades")
  >("../src/domain/filtrarActividades");
  vi.mocked(filtrarActividades).mockImplementation(filtrarActividadesReal);

  const actividades = [
    crearActividad(1, {
      precio: 100,
      duracion: 60,
      contextos: ["En pareja"],
    }),
    crearActividad(2, {
      precio: 300,
      duracion: 45,
      contextos: ["En pareja"],
    }),
    crearActividad(3, {
      precio: 80,
      duracion: 120,
      contextos: ["En pareja"],
    }),
    crearActividad(4, {
      precio: 90,
      duracion: 30,
      contextos: ["Solo"],
    }),
    crearActividad(5, {
      precio: 600,
      duracion: 30,
      contextos: ["En pareja"],
    }),
  ];

  const planes = armarPlanes(
    actividades,
    criteriosBase({
      contexto: "En pareja",
      presupuestoMax: 350,
      tiempoMax: 90,
      cantidadMax: 3,
    }),
  );

  expect(filtrarActividades).toHaveBeenCalledWith(actividades, {
    tiempoMax: 90,
    presupuestoMax: 350,
    zonas: [],
    intereses: [],
    contexto: "En pareja",
  });
  expect(firmas(planes)).toEqual(["1", "2"]);
});
