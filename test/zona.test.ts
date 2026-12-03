import { beforeEach, describe, expect, test } from "vitest";
import { Zona } from "../src/domain/zona";

function crearZonaBase(): Zona {
  return new Zona("Centro", "Av. 18 de Julio 1000");
}

let zona: Zona;

beforeEach(() => {
  zona = crearZonaBase();
});

describe("Zona - constructor", () => {
  test("debería inicializar nombre y dirección", () => {
    expect(zona.nomZona).toBe("Centro");
    expect(zona.dirZona).toBe("Av. 18 de Julio 1000");
  });

  test("debería recortar espacios al inicio y al final del nombre y la dirección", () => {
    const otra = new Zona("  Pocitos  ", "  Av. Brasil 2000  ");

    expect(otra.nomZona).toBe("Pocitos");
    expect(otra.dirZona).toBe("Av. Brasil 2000");
  });

  test("debería lanzar error si el nombre es vacío", () => {
    expect(() => new Zona("", "Dirección 123")).toThrow(
      "Nombre de una zona no puede ser vacío.",
    );
  });

  test("debería lanzar error si el nombre tiene solo espacios", () => {
    expect(() => new Zona("   ", "Dirección 123")).toThrow(
      "Nombre de una zona no puede ser vacío.",
    );
  });

  test("debería lanzar error si la dirección es vacía", () => {
    expect(() => new Zona("Centro", "")).toThrow(
      "La dirección de una zona no puede ser vacío.",
    );
  });

  test("debería lanzar error si la dirección tiene solo espacios", () => {
    expect(() => new Zona("Centro", "   ")).toThrow(
      "La dirección de una zona no puede ser vacío.",
    );
  });

  test("debería reportar primero el error del nombre si ambos son vacíos", () => {
    expect(() => new Zona("", "")).toThrow(
      "Nombre de una zona no puede ser vacío.",
    );
  });

  test("no debería asignar el id (no se recibe en el constructor)", () => {
    expect(zona.idZona).toBeUndefined();
  });

  test("debería crear instancias independientes", () => {
    const otra = new Zona("Pocitos", "Av. Brasil 2000");

    otra.nomZona = "Cordón";

    expect(zona.nomZona).toBe("Centro");
  });
});

describe("Zona - idZona", () => {
  test("debería devolver el id una vez asignado", () => {
    zona.idZona = 5;

    expect(zona.idZona).toBe(5);
  });

  test("no debería modificar los demás atributos al asignar el id", () => {
    zona.idZona = 5;

    expect(zona.nomZona).toBe("Centro");
    expect(zona.dirZona).toBe("Av. 18 de Julio 1000");
  });

  test("debería tener un setter que rechace ids negativos o NaN", () => {
    expect(() => {
      zona.idZona = -1;
    }).toThrow("El id de la zona debe ser mayor o igual a 0");

    expect(() => {
      zona.idZona = NaN;
    }).toThrow("El id de la zona debe ser mayor o igual a 0");

    expect(zona.idZona).toBeUndefined();
  });
});

describe("Zona - nomZona", () => {
  test("debería devolver el nombre actual", () => {
    expect(zona.nomZona).toBe("Centro");
  });

  test("debería actualizar el nombre", () => {
    zona.nomZona = "Ciudad Vieja";

    expect(zona.nomZona).toBe("Ciudad Vieja");
  });

  test("debería recortar espacios al inicio y al final", () => {
    zona.nomZona = "  Ciudad Vieja  ";

    expect(zona.nomZona).toBe("Ciudad Vieja");
  });

  test("debería conservar los espacios internos", () => {
    zona.nomZona = " Prado   y   Capurro ";

    expect(zona.nomZona).toBe("Prado   y   Capurro");
  });

  test("debería lanzar error si el nombre es vacío", () => {
    expect(() => {
      zona.nomZona = "";
    }).toThrow("Nombre de una zona no puede ser vacío.");
  });

  test("debería lanzar error si el nombre tiene solo espacios, tabs o saltos de línea", () => {
    expect(() => {
      zona.nomZona = " \t\n ";
    }).toThrow("Nombre de una zona no puede ser vacío.");
  });

  test("debería conservar el nombre anterior si el nuevo es inválido", () => {
    expect(() => {
      zona.nomZona = "   ";
    }).toThrow();

    expect(zona.nomZona).toBe("Centro");
  });

  test("no debería modificar la dirección", () => {
    zona.nomZona = "Ciudad Vieja";

    expect(zona.dirZona).toBe("Av. 18 de Julio 1000");
  });
});

describe("Zona - dirZona", () => {
  test("debería devolver la dirección actual", () => {
    expect(zona.dirZona).toBe("Av. 18 de Julio 1000");
  });

  test("debería actualizar la dirección", () => {
    zona.dirZona = "Sarandí 100";

    expect(zona.dirZona).toBe("Sarandí 100");
  });

  test("debería recortar espacios al inicio y al final", () => {
    zona.dirZona = "  Sarandí 100  ";

    expect(zona.dirZona).toBe("Sarandí 100");
  });

  test("debería conservar los espacios internos", () => {
    zona.dirZona = " Av.   Brasil   2000 ";

    expect(zona.dirZona).toBe("Av.   Brasil   2000");
  });

  test("debería lanzar error si la dirección es vacía", () => {
    expect(() => {
      zona.dirZona = "";
    }).toThrow("La dirección de una zona no puede ser vacío.");
  });

  test("debería lanzar error si la dirección tiene solo espacios, tabs o saltos de línea", () => {
    expect(() => {
      zona.dirZona = " \t\n ";
    }).toThrow("La dirección de una zona no puede ser vacío.");
  });

  test("debería conservar la dirección anterior si la nueva es inválida", () => {
    expect(() => {
      zona.dirZona = "   ";
    }).toThrow();

    expect(zona.dirZona).toBe("Av. 18 de Julio 1000");
  });

  test("no debería modificar el nombre", () => {
    zona.dirZona = "Sarandí 100";

    expect(zona.nomZona).toBe("Centro");
  });
});

describe("Zona - toString", () => {
  test("debería describir el nombre y la dirección de la zona", () => {
    expect(zona.toString()).toBe(
      "Nombre: Centro - Dirección : Av. 18 de Julio 1000",
    );
  });

  test("debería reflejar los valores actualizados", () => {
    zona.nomZona = "Ciudad Vieja";
    zona.dirZona = "Sarandí 100";

    expect(zona.toString()).toBe(
      "Nombre: Ciudad Vieja - Dirección : Sarandí 100",
    );
  });

  test("debería usar los valores ya recortados", () => {
    const otra = new Zona("  Pocitos  ", "  Av. Brasil 2000  ");

    expect(otra.toString()).toBe(
      "Nombre: Pocitos - Dirección : Av. Brasil 2000",
    );
  });

  test("no debería incluir el id", () => {
    zona._idZona = 5;

    expect(zona.toString()).toBe(
      "Nombre: Centro - Dirección : Av. 18 de Julio 1000",
    );
  });
});
