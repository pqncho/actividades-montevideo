export class Categoria {
  _idCat!: number;
  _tipoCat!: string;

  constructor(cTipo: string) {
    this.tipoCat = cTipo;
  }

  get tipoCat(): string {
    return this._tipoCat;
  }

  set tipoCat(cT: string) {
    const trimmed = cT.trim();
    if (trimmed.length === 0)
      throw new Error("El tipo de la categoria no puede ser vacío");
    this._tipoCat = trimmed;
  }

  toString(): string {
    return `Tipo: ${this._tipoCat}`;
  }
}
