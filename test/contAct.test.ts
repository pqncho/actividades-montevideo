import { beforeEach, describe, expect, test } from "vitest";
import { ContextoActividad } from "../src/domain/contAct";

function crearContextoBase(): ContextoActividad {
  return new ContextoActividad("En pareja");
}

let contexto: ContextoActividad;

beforeEach(() => {
  contexto = crearContextoBase();
});

describe("ContextoActividad - constructor", () => {
  test("debería inicializar el contexto recibido", () => {
    expect(contexto.contexto).toBe("En pareja");
  });

  test("debería recortar espacios al inicio y al final del contexto", () => {
    const otro = new ContextoActividad("  Solo  ");

    expect(otro.contexto).toBe("Solo");
  });

  test("debería lanzar error si el contexto es vacío", () => {
    expect(() => new ContextoActividad("")).toThrow(
      "El contexto no puede estar vacío",
    );
  });

  test("debería lanzar error si el contexto tiene solo espacios", () => {
    expect(() => new ContextoActividad("   ")).toThrow(
      "El contexto no puede estar vacío",
    );
  });

  test("no debería asignar el id (no se recibe en el constructor)", () => {
    expect(contexto.idContexto).toBeUndefined();
  });

  test("debería crear instancias independientes", () => {
    const otro = new ContextoActividad("Solo");

    otro.contexto = "En familia";

    expect(contexto.contexto).toBe("En pareja");
  });
});

describe("ContextoActividad - idContexto", () => {
  test("debería asignar y devolver el id", () => {
    contexto.idContexto = 7;

    expect(contexto.idContexto).toBe(7);
  });

  test("debería permitir reemplazar el id", () => {
    contexto.idContexto = 7;
    contexto.idContexto = 8;

    expect(contexto.idContexto).toBe(8);
  });

  test("no debería modificar el contexto al asignar el id", () => {
    contexto.idContexto = 7;

    expect(contexto.contexto).toBe("En pareja");
  });

  test("debería rechazar un id negativo", () => {
    expect(() => {
      contexto.idContexto = -1;
    }).toThrow("El id del contexto debe ser mayor o igual a 0");

    expect(contexto.idContexto).toBeUndefined();
  });

  test("debería rechazar NaN", () => {
    contexto.idContexto = 7;

    expect(() => {
      contexto.idContexto = NaN;
    }).toThrow("El id del contexto debe ser mayor o igual a 0");

    expect(contexto.idContexto).toBe(7);
  });
});

describe("ContextoActividad - contexto", () => {
  test("debería devolver el contexto actual", () => {
    expect(contexto.contexto).toBe("En pareja");
  });

  test("debería actualizar el contexto", () => {
    contexto.contexto = "Solo";

    expect(contexto.contexto).toBe("Solo");
  });

  test("debería recortar espacios al inicio y al final", () => {
    contexto.contexto = "  En familia  ";

    expect(contexto.contexto).toBe("En familia");
  });

  test("debería conservar los espacios internos", () => {
    contexto.contexto = " Con   amigos ";

    expect(contexto.contexto).toBe("Con   amigos");
  });

  test("debería lanzar error si el contexto es vacío", () => {
    expect(() => {
      contexto.contexto = "";
    }).toThrow("El contexto no puede estar vacío");
  });

  test("debería lanzar error si el contexto tiene solo espacios, tabs o saltos de línea", () => {
    expect(() => {
      contexto.contexto = " \t\n ";
    }).toThrow("El contexto no puede estar vacío");
  });

  test("debería conservar el contexto anterior si el nuevo es inválido", () => {
    expect(() => {
      contexto.contexto = "   ";
    }).toThrow();

    expect(contexto.contexto).toBe("En pareja");
  });
});

describe("ContextoActividad - toString", () => {
  test("debería describir el contexto", () => {
    expect(contexto.toString()).toBe("Contexto: En pareja");
  });

  test("debería reflejar el valor actualizado", () => {
    contexto.contexto = "Solo";

    expect(contexto.toString()).toBe("Contexto: Solo");
  });

  test("debería usar el valor ya recortado", () => {
    contexto.contexto = "  En familia  ";

    expect(contexto.toString()).toBe("Contexto: En familia");
  });

  test("no debería incluir el id", () => {
    contexto.idContexto = 7;

    expect(contexto.toString()).toBe("Contexto: En pareja");
  });
});
