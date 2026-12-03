import { beforeEach, describe, expect, test } from "vitest";
import { Horario } from "../src/domain/horario";

function crearHorarioBase(): Horario {
  return new Horario("Lunes", "10:00", "12:00");
}

let horario: Horario;

beforeEach(() => {
  horario = crearHorarioBase();
});

describe("Horario - constructor", () => {
  test("debería inicializar día, hora de inicio y hora de fin", () => {
    expect(horario.dia).toBe("Lunes");
    expect(horario.horaDesde).toBe("10:00");
    expect(horario.horaHasta).toBe("12:00");
  });

  test("debería recortar espacios al inicio y al final del día", () => {
    const otro = new Horario("  Viernes  ", "20:30", "23:00");

    expect(otro.dia).toBe("Viernes");
  });

  test("debería lanzar error si el día es vacío", () => {
    expect(() => new Horario("", "10:00", "11:00")).toThrow(
      "El día no puede estar vacío",
    );
  });

  test("debería lanzar error si el día tiene solo espacios", () => {
    expect(() => new Horario("  ", "10:00", "11:00")).toThrow(
      "El día no puede estar vacío",
    );
  });

  test("no debería asignar el id (no se recibe en el constructor)", () => {
    expect(horario.idHorario).toBeUndefined();
  });

  test("debería crear instancias independientes", () => {
    const otro = new Horario("Martes", "14:00", "16:00");

    otro.dia = "Miércoles";

    expect(horario.dia).toBe("Lunes");
  });

  test("debería rechazar una hora de fin anterior a la de inicio", () => {
    expect(() => new Horario("Lunes", "12:00", "10:00")).toThrow(
      "La hora de fin debe ser posterior a la hora de inicio",
    );
  });

  test("debería rechazar una hora de fin igual a la de inicio", () => {
    expect(() => new Horario("Lunes", "10:00", "10:00")).toThrow(
      "La hora de fin debe ser posterior a la hora de inicio",
    );
  });

  test("debería permitir horarios que cruzan la medianoche", () => {
    const otro = new Horario("Viernes", "23:00", "02:30");

    expect(otro.horaDesde).toBe("23:00");
    expect(otro.horaHasta).toBe("02:30");
  });
});

describe("Horario - idHorario", () => {
  test("debería asignar y devolver el id", () => {
    horario.idHorario = 31;

    expect(horario.idHorario).toBe(31);
  });

  test("debería permitir reemplazar el id", () => {
    horario.idHorario = 31;
    horario.idHorario = 32;

    expect(horario.idHorario).toBe(32);
  });

  test("no debería modificar los demás atributos al asignar el id", () => {
    horario.idHorario = 31;

    expect(horario.dia).toBe("Lunes");
    expect(horario.horaDesde).toBe("10:00");
    expect(horario.horaHasta).toBe("12:00");
  });

  test("debería rechazar un id negativo", () => {
    expect(() => {
      horario.idHorario = -1;
    }).toThrow("El id del horario debe ser mayor o igual a 0");

    expect(horario.idHorario).toBeUndefined();
  });

  test("debería rechazar NaN", () => {
    horario.idHorario = 31;

    expect(() => {
      horario.idHorario = NaN;
    }).toThrow("El id del horario debe ser mayor o igual a 0");

    expect(horario.idHorario).toBe(31);
  });
});

describe("Horario - dia", () => {
  test("debería devolver el día actual", () => {
    expect(horario.dia).toBe("Lunes");
  });

  test("debería actualizar el día", () => {
    horario.dia = "Martes";

    expect(horario.dia).toBe("Martes");
  });

  test("debería recortar espacios al inicio y al final", () => {
    horario.dia = "  Martes  ";

    expect(horario.dia).toBe("Martes");
  });

  test("debería lanzar error si el día es vacío", () => {
    expect(() => {
      horario.dia = "";
    }).toThrow("El día no puede estar vacío");
  });

  test("debería lanzar error si el día tiene solo espacios, tabs o saltos de línea", () => {
    expect(() => {
      horario.dia = " \t\n ";
    }).toThrow("El día no puede estar vacío");
  });

  test("debería conservar el día anterior si el nuevo es inválido", () => {
    expect(() => {
      horario.dia = "   ";
    }).toThrow();

    expect(horario.dia).toBe("Lunes");
  });

  test("debería rechazar un día que no sea de la semana", () => {
    expect(() => {
      horario.dia = "Feriado";
    }).toThrow("El día debe ser un día de la semana");

    expect(horario.dia).toBe("Lunes");
  });
});

describe("Horario - horaDesde", () => {
  test("debería devolver la hora de inicio actual", () => {
    expect(horario.horaDesde).toBe("10:00");
  });

  test("debería actualizar la hora de inicio", () => {
    horario.horaDesde = "14:00";

    expect(horario.horaDesde).toBe("14:00");
  });

  test("no debería modificar la hora de fin ni el día", () => {
    horario.horaDesde = "14:00";

    expect(horario.horaHasta).toBe("12:00");
    expect(horario.dia).toBe("Lunes");
  });

  test("debería rechazar una hora de inicio vacía", () => {
    expect(() => {
      horario.horaDesde = "";
    }).toThrow("La hora de inicio no puede estar vacía");

    expect(horario.horaDesde).toBe("10:00");
  });

  test("debería rechazar una hora con formato inválido", () => {
    expect(() => {
      horario.horaDesde = "9:00";
    }).toThrow("La hora de inicio debe tener formato HH:mm");

    expect(horario.horaDesde).toBe("10:00");
  });

  test("debería recortar espacios al inicio y al final", () => {
    horario.horaDesde = "  09:30  ";

    expect(horario.horaDesde).toBe("09:30");
  });
});

describe("Horario - horaHasta", () => {
  test("debería devolver la hora de fin actual", () => {
    expect(horario.horaHasta).toBe("12:00");
  });

  test("debería actualizar la hora de fin", () => {
    horario.horaHasta = "16:30";

    expect(horario.horaHasta).toBe("16:30");
  });

  test("no debería modificar la hora de inicio ni el día", () => {
    horario.horaHasta = "16:30";

    expect(horario.horaDesde).toBe("10:00");
    expect(horario.dia).toBe("Lunes");
  });

  test("debería rechazar una hora de fin vacía", () => {
    expect(() => {
      horario.horaHasta = "";
    }).toThrow("La hora de fin no puede estar vacía");

    expect(horario.horaHasta).toBe("12:00");
  });

  test("debería rechazar una hora con formato inválido", () => {
    expect(() => {
      horario.horaHasta = "25:00";
    }).toThrow("La hora de fin debe tener formato HH:mm");

    expect(horario.horaHasta).toBe("12:00");
  });

  test("debería recortar espacios al inicio y al final", () => {
    horario.horaHasta = "  12:30  ";

    expect(horario.horaHasta).toBe("12:30");
  });
});

describe("Horario - toString", () => {
  test("debería describir el día y el rango horario", () => {
    expect(horario.toString()).toBe("Horario: Lunes, desde 10:00 hasta 12:00");
  });

  test("debería reflejar los valores actualizados", () => {
    horario.dia = "  Martes  ";
    horario.horaDesde = "14:00";
    horario.horaHasta = "16:30";

    expect(horario.toString()).toBe("Horario: Martes, desde 14:00 hasta 16:30");
  });

  test("debería usar el día ya recortado", () => {
    const otro = new Horario("  Viernes  ", "20:30", "23:00");

    expect(otro.toString()).toBe("Horario: Viernes, desde 20:30 hasta 23:00");
  });

  test("no debería incluir el id", () => {
    horario.idHorario = 31;

    expect(horario.toString()).toBe("Horario: Lunes, desde 10:00 hasta 12:00");
  });
});
