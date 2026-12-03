import { beforeEach, describe, expect, test } from "vitest";
import { Categoria } from "../src/domain/categoria";

function crearCategoriaBase(): Categoria {
  return new Categoria("Cultura y museos");
}

let categoria: Categoria;

beforeEach(() => {
  categoria = crearCategoriaBase();
});

describe("Categoria - constructor", () => {
  test("debería inicializar el tipo recibido", () => {
    expect(categoria.tipoCat).toBe("Cultura y museos");
  });

  test("debería recortar espacios al inicio y al final del tipo", () => {
    const otra = new Categoria("  Gastronomía  ");

    expect(otra.tipoCat).toBe("Gastronomía");
  });

  test("debería lanzar error si el tipo es vacío", () => {
    expect(() => new Categoria("")).toThrow(
      "El tipo de la categoria no puede ser vacío",
    );
  });

  test("debería lanzar error si el tipo tiene solo espacios", () => {
    expect(() => new Categoria("   ")).toThrow(
      "El tipo de la categoria no puede ser vacío",
    );
  });

  test("no debería asignar el id (no se recibe en el constructor)", () => {
    expect(categoria._idCat).toBeUndefined();
  });

  test("debería crear instancias independientes", () => {
    const otra = new Categoria("Gastronomía");

    otra.tipoCat = "Deportes";

    expect(categoria.tipoCat).toBe("Cultura y museos");
  });
});

describe("Categoria - tipoCat", () => {
  test("debería devolver el tipo actual", () => {
    expect(categoria.tipoCat).toBe("Cultura y museos");
  });

  test("debería actualizar el tipo", () => {
    categoria.tipoCat = "Gastronomía";

    expect(categoria.tipoCat).toBe("Gastronomía");
  });

  test("debería recortar espacios al inicio y al final", () => {
    categoria.tipoCat = "  Gastronomía  ";

    expect(categoria.tipoCat).toBe("Gastronomía");
  });

  test("debería conservar los espacios internos", () => {
    categoria.tipoCat = " Aire   libre ";

    expect(categoria.tipoCat).toBe("Aire   libre");
  });

  test("debería lanzar error si el tipo es vacío", () => {
    expect(() => {
      categoria.tipoCat = "";
    }).toThrow("El tipo de la categoria no puede ser vacío");
  });

  test("debería lanzar error si el tipo tiene solo espacios, tabs o saltos de línea", () => {
    expect(() => {
      categoria.tipoCat = " \t\n ";
    }).toThrow("El tipo de la categoria no puede ser vacío");
  });

  test("debería conservar el tipo anterior si el nuevo es inválido", () => {
    expect(() => {
      categoria.tipoCat = "   ";
    }).toThrow();

    expect(categoria.tipoCat).toBe("Cultura y museos");
  });
});

describe("Categoria - toString", () => {
  test("debería describir el tipo de la categoría", () => {
    expect(categoria.toString()).toBe("Tipo: Cultura y museos");
  });

  test("debería reflejar el valor actualizado", () => {
    categoria.tipoCat = "Gastronomía";

    expect(categoria.toString()).toBe("Tipo: Gastronomía");
  });

  test("debería usar el valor ya recortado", () => {
    categoria.tipoCat = "  Deportes  ";

    expect(categoria.toString()).toBe("Tipo: Deportes");
  });
});
