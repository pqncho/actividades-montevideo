import { beforeEach, describe, expect, test } from "vitest";
import { Actividad } from "../src/domain/actividad";
import { Categoria } from "../src/domain/categoria";
import { ContextoActividad } from "../src/domain/contAct";
import { Horario } from "../src/domain/horario";
import { Zona } from "../src/domain/zona";

function crearActividadBase(): Actividad {
  return new Actividad(
    "Visita al museo",
    "Recorrido guiado",
    500,
    90,
    new Zona("Centro", "Av. 18 de Julio 1000"),
  );
}

let actividad: Actividad;

beforeEach(() => {
  actividad = crearActividadBase();
});

describe("Actividad - constructor", () => {
  test("debería inicializar nombre y descripción", () => {
    expect(actividad.nombreAct).toBe("Visita al museo");
    expect(actividad.descAct).toBe("Recorrido guiado");
  });

  test("debería inicializar precio y duración estimada", () => {
    expect(actividad.precio).toBe(500);
    expect(actividad.duracionEst).toBe(90);
  });

  test("debería inicializar la zona recibida", () => {
    expect(actividad.zona.nomZona).toBe("Centro");
  });

  test("debería inicializar horarios, categorías y contextos como listas vacías", () => {
    expect(actividad.horarios).toEqual([]);
    expect(actividad.categoria).toEqual([]);
    expect(actividad.contextoActividad).toEqual([]);
  });

  test("no debería asignar el id (no se recibe en el constructor)", () => {
    expect(actividad.idAct).toBeUndefined();
  });

  test("debería crear colecciones independientes por cada instancia", () => {
    const otra = new Actividad(
      "Otra",
      "Otra descripción",
      0,
      30,
      new Zona("Pocitos", "Av. Brasil 2000"),
    );

    actividad.agregarHorario(new Horario("Lunes", "09:00", "12:00"));

    expect(otra.horarios).toEqual([]);
  });

  test("debería rechazar un nombre vacío", () => {
    expect(
      () =>
        new Actividad(
          "",
          "Recorrido guiado",
          500,
          90,
          new Zona("Centro", "Av. 18 de Julio 1000"),
        ),
    ).toThrow("El nombre de la actividad no puede estar vacío");
  });

  test("debería rechazar un precio negativo", () => {
    expect(
      () =>
        new Actividad(
          "Visita al museo",
          "Recorrido guiado",
          -1,
          90,
          new Zona("Centro", "Av. 18 de Julio 1000"),
        ),
    ).toThrow("El precio debe ser mayor o igual a 0");
  });

  test("debería rechazar una duración menor o igual a 0", () => {
    expect(
      () =>
        new Actividad(
          "Visita al museo",
          "Recorrido guiado",
          500,
          0,
          new Zona("Centro", "Av. 18 de Julio 1000"),
        ),
    ).toThrow("La duración debe ser mayor estricto de 0");
  });
});

describe("Actividad - zona", () => {
  test("debería devolver la zona actual", () => {
    expect(actividad.zona.nomZona).toBe("Centro");
  });

  test("debería reemplazar la zona", () => {
    const zona = new Zona("Ciudad Vieja", "Sarandí 100");

    actividad.zona = zona;

    expect(actividad.zona).toBe(zona);
  });
});

describe("Actividad - horarios", () => {
  test("debería reemplazar la lista completa", () => {
    const horarios = [new Horario("Lunes", "09:00", "12:00")];

    actividad.horarios = horarios;

    expect(actividad.horarios).toBe(horarios);
  });

  test("debería permitir vaciar la lista", () => {
    actividad.agregarHorario(new Horario("Lunes", "09:00", "12:00"));

    actividad.horarios = [];

    expect(actividad.horarios).toEqual([]);
  });
});

describe("Actividad - categoria", () => {
  test("debería reemplazar la lista completa", () => {
    const categorias = [new Categoria("Cultura y museos")];

    actividad.categoria = categorias;

    expect(actividad.categoria).toBe(categorias);
  });

  test("debería permitir vaciar la lista", () => {
    actividad.agregarCategoria(new Categoria("Cultura y museos"));

    actividad.categoria = [];

    expect(actividad.categoria).toEqual([]);
  });
});

describe("Actividad - contextoActividad", () => {
  test("debería reemplazar la lista completa", () => {
    const contextos = [new ContextoActividad("Solo")];

    actividad.contextoActividad = contextos;

    expect(actividad.contextoActividad).toBe(contextos);
  });

  test("debería permitir vaciar la lista", () => {
    actividad.agregarContextoActividad(new ContextoActividad("Solo"));

    actividad.contextoActividad = [];

    expect(actividad.contextoActividad).toEqual([]);
  });
});

describe("Actividad - agregarHorario", () => {
  test("debería agregar un horario a la lista vacía", () => {
    const horario = new Horario("Lunes", "10:00", "12:00");

    actividad.agregarHorario(horario);

    expect(actividad.horarios).toEqual([horario]);
  });

  test("debería conservar los existentes y mantener el orden de inserción", () => {
    const horario1 = new Horario("Lunes", "10:00", "12:00");
    const horario2 = new Horario("Martes", "14:00", "16:00");

    actividad.agregarHorario(horario1);
    actividad.agregarHorario(horario2);

    expect(actividad.horarios).toEqual([horario1, horario2]);
  });

  test("debería agregar sobre la lista asignada con el setter", () => {
    const existente = new Horario("Lunes", "09:00", "12:00");
    const nuevo = new Horario("Martes", "09:00", "12:00");
    actividad.horarios = [existente];

    actividad.agregarHorario(nuevo);

    expect(actividad.horarios).toEqual([existente, nuevo]);
  });

  test("no debería modificar categorías ni contextos", () => {
    actividad.agregarHorario(new Horario("Lunes", "10:00", "12:00"));

    expect(actividad.categoria).toEqual([]);
    expect(actividad.contextoActividad).toEqual([]);
  });
});

describe("Actividad - agregarCategoria", () => {
  test("debería agregar una categoría a la lista vacía", () => {
    const categoria = new Categoria("Cultura y museos");

    actividad.agregarCategoria(categoria);

    expect(actividad.categoria).toEqual([categoria]);
  });

  test("debería conservar las existentes y mantener el orden de inserción", () => {
    const categoria1 = new Categoria("Cultura y museos");
    const categoria2 = new Categoria("Gastronomía");

    actividad.agregarCategoria(categoria1);
    actividad.agregarCategoria(categoria2);

    expect(actividad.categoria).toEqual([categoria1, categoria2]);
  });

  test("no debería modificar horarios ni contextos", () => {
    actividad.agregarCategoria(new Categoria("Cultura y museos"));

    expect(actividad.horarios).toEqual([]);
    expect(actividad.contextoActividad).toEqual([]);
  });
});

describe("Actividad - agregarContextoActividad", () => {
  test("debería agregar un contexto a la lista vacía", () => {
    const contexto = new ContextoActividad("En pareja");

    actividad.agregarContextoActividad(contexto);

    expect(actividad.contextoActividad).toEqual([contexto]);
  });

  test("debería conservar los existentes y mantener el orden de inserción", () => {
    const contexto1 = new ContextoActividad("En pareja");
    const contexto2 = new ContextoActividad("Solo");

    actividad.agregarContextoActividad(contexto1);
    actividad.agregarContextoActividad(contexto2);

    expect(actividad.contextoActividad).toEqual([contexto1, contexto2]);
  });

  test("no debería modificar horarios ni categorías", () => {
    actividad.agregarContextoActividad(new ContextoActividad("Solo"));

    expect(actividad.horarios).toEqual([]);
    expect(actividad.categoria).toEqual([]);
  });
});

describe("Actividad - nombreActividad", () => {
  test("debería actualizar el nombre", () => {
    actividad.nombreActividad = "Caminata";

    expect(actividad.nombreAct).toBe("Caminata");
  });

  test("debería recortar espacios al inicio y al final", () => {
    actividad.nombreActividad = "  Caminata  ";

    expect(actividad.nombreAct).toBe("Caminata");
  });

  test("debería conservar los espacios internos", () => {
    actividad.nombreActividad = " Caminata   larga ";

    expect(actividad.nombreAct).toBe("Caminata   larga");
  });

  test("debería lanzar error si el nombre es vacío", () => {
    expect(() => {
      actividad.nombreActividad = "";
    }).toThrow("El nombre de la actividad no puede estar vacío");
  });

  test("debería lanzar error si el nombre tiene solo espacios, tabs o saltos de línea", () => {
    expect(() => {
      actividad.nombreActividad = " \t\n ";
    }).toThrow("El nombre de la actividad no puede estar vacío");
  });

  test("debería conservar el nombre anterior si el nuevo es inválido", () => {
    expect(() => {
      actividad.nombreActividad = "   ";
    }).toThrow();

    expect(actividad.nombreAct).toBe("Visita al museo");
  });
});

describe("Actividad - descripcionActividad", () => {
  test("debería actualizar la descripción", () => {
    actividad.descripcionActividad = "Paseo por Montevideo";

    expect(actividad.descAct).toBe("Paseo por Montevideo");
  });

  test("debería recortar espacios al inicio y al final", () => {
    actividad.descripcionActividad = "  Paseo por Montevideo  ";

    expect(actividad.descAct).toBe("Paseo por Montevideo");
  });

  test("debería lanzar error si la descripción es vacía", () => {
    expect(() => {
      actividad.descripcionActividad = "";
    }).toThrow("La descripcion no puede ser vacía");
  });

  test("debería lanzar error si la descripción tiene solo espacios", () => {
    expect(() => {
      actividad.descripcionActividad = "   ";
    }).toThrow("La descripcion no puede ser vacía");
  });

  test("debería conservar la descripción anterior si la nueva es inválida", () => {
    expect(() => {
      actividad.descripcionActividad = "   ";
    }).toThrow();

    expect(actividad.descAct).toBe("Recorrido guiado");
  });
});

describe("Actividad - precio", () => {
  test("debería actualizar el precio con un valor positivo", () => {
    actividad.precio = 1000;

    expect(actividad.precio).toBe(1000);
  });

  test("debería admitir precio 0 (actividad gratuita)", () => {
    actividad.precio = 0;

    expect(actividad.precio).toBe(0);
  });

  test("debería admitir precios con decimales", () => {
    actividad.precio = 99.5;

    expect(actividad.precio).toBe(99.5);
  });

  test("debería lanzar error si el precio es negativo", () => {
    expect(() => {
      actividad.precio = -1;
    }).toThrow("El precio debe ser mayor o igual a 0");
  });

  test("debería lanzar error con un negativo muy cercano a 0", () => {
    expect(() => {
      actividad.precio = -0.01;
    }).toThrow("El precio debe ser mayor o igual a 0");
  });

  test("debería conservar el precio anterior si el nuevo es inválido", () => {
    expect(() => {
      actividad.precio = -1;
    }).toThrow();

    expect(actividad.precio).toBe(500);
  });

  test("debería rechazar NaN", () => {
    expect(() => {
      actividad.precio = NaN;
    }).toThrow("El precio debe ser mayor o igual a 0");

    expect(actividad.precio).toBe(500);
  });
});

describe("Actividad - duracionEstimada", () => {
  test("debería actualizar la duración con un valor positivo", () => {
    actividad.duracionEstimada = 60;

    expect(actividad.duracionEst).toBe(60);
  });

  test("debería lanzar error si la duración es 0", () => {
    expect(() => {
      actividad.duracionEstimada = 0;
    }).toThrow("La duración debe ser mayor estricto de 0");
  });

  test("debería lanzar error si la duración es negativa", () => {
    expect(() => {
      actividad.duracionEstimada = -15;
    }).toThrow("La duración debe ser mayor estricto de 0");
  });

  test("debería conservar la duración anterior si la nueva es inválida", () => {
    expect(() => {
      actividad.duracionEstimada = 0;
    }).toThrow();

    expect(actividad.duracionEst).toBe(90);
  });

  test("debería rechazar NaN", () => {
    expect(() => {
      actividad.duracionEstimada = NaN;
    }).toThrow("La duración debe ser mayor estricto de 0");

    expect(actividad.duracionEst).toBe(90);
  });
});

describe("Actividad - toString", () => {
  test("debería describir los atributos de la actividad", () => {
    expect(actividad.toString()).toBe(
      "Actividad: Visita al museo - Descripción de la actividad: Recorrido guiado - Precio: 500 - Duración estimada: 90",
    );
  });

  test("debería reflejar los valores actualizados", () => {
    actividad.nombreActividad = "Caminata";
    actividad.descripcionActividad = "Paseo por la rambla";
    actividad.precio = 0;
    actividad.duracionEstimada = 45;

    expect(actividad.toString()).toBe(
      "Actividad: Caminata - Descripción de la actividad: Paseo por la rambla - Precio: 0 - Duración estimada: 45",
    );
  });
});
