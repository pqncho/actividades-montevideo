export class ContextoActividad {
  _idContexto!: number;
  _contexto!: string;

  constructor(contexto: string) {
    this.contexto = contexto;
  }

  get idContexto(): number {
    return this._idContexto;
  }

  set idContexto(id: number) {
    if (!Number.isFinite(id) || id < 0) {
      throw new Error("El id del contexto debe ser mayor o igual a 0");
    }
    this._idContexto = id;
  }

  get contexto(): string {
    return this._contexto;
  }

  set contexto(contexto: string) {
    const valor = contexto.trim();
    if (valor.length === 0) {
      throw new Error("El contexto no puede estar vacío");
    }
    this._contexto = valor;
  }

  toString(): string {
    return `Contexto: ${this._contexto}`;
  }
}
