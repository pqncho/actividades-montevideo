export class Horario {
  _idHorario!: number;
  _dia!: string;
  _horaDesde!: string;
  _horaHasta!: string;

  constructor(dia: string, horaDesde: string, horaHasta: string) {
    this.dia = dia;
    this.horaDesde = horaDesde;
    this.horaHasta = horaHasta;
  }

  get idHorario(): number {
    return this._idHorario;
  }

  set idHorario(id: number) {
    if (!Number.isFinite(id) || id < 0) {
      throw new Error("El id del horario debe ser mayor o igual a 0");
    }
    this._idHorario = id;
  }

  get dia(): string {
    return this._dia;
  }

  set dia(dia: string) {
    const valor = dia.trim();
    if (valor.length === 0) {
      throw new Error("El día no puede estar vacío");
    }
    if (!Horario.esDiaDeSemana(valor)) {
      throw new Error("El día debe ser un día de la semana");
    }
    this._dia = valor;
  }

  get horaDesde(): string {
    return this._horaDesde;
  }

  set horaDesde(hora: string) {
    this._horaDesde = Horario.validarHora(hora, "La hora de inicio");
  }

  get horaHasta(): string {
    return this._horaHasta;
  }

  set horaHasta(hora: string) {
    const valor = Horario.validarHora(hora, "La hora de fin");
    if (
      this._horaDesde !== undefined &&
      !Horario.rangoValido(this._horaDesde, valor)
    ) {
      throw new Error("La hora de fin debe ser posterior a la hora de inicio");
    }
    this._horaHasta = valor;
  }

  toString(): string {
    return `Horario: ${this._dia}, desde ${this._horaDesde} hasta ${this._horaHasta}`;
  }

  private static esDiaDeSemana(dia: string): boolean {
    const dias = [
      "lunes",
      "martes",
      "miércoles",
      "miercoles",
      "jueves",
      "viernes",
      "sábado",
      "sabado",
      "domingo",
    ];
    return dias.includes(dia.toLowerCase());
  }

  private static validarHora(hora: string, etiqueta: string): string {
    const valor = hora.trim();
    if (valor.length === 0) {
      throw new Error(`${etiqueta} no puede estar vacía`);
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) {
      throw new Error(`${etiqueta} debe tener formato HH:mm`);
    }
    return valor;
  }

  private static minutos(hora: string): number {
    const [horas, minutos] = hora.split(":").map(Number);
    return horas * 60 + minutos;
  }

  private static rangoValido(horaDesde: string, horaHasta: string): boolean {
    const desde = Horario.minutos(horaDesde);
    const hasta = Horario.minutos(horaHasta);
    const cruzaMedianoche = desde >= 18 * 60 && hasta <= 6 * 60;
    return hasta > desde || cruzaMedianoche;
  }
}
