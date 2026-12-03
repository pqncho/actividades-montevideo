export class Zona {
  _idZona!: number;
  _nomZona!: string;
  _dirZona!: string;

  constructor(nomZ: string, dirZ: string) {
    this.nomZona = nomZ;
    this.dirZona = dirZ;
  }

  get nomZona(): string {
    return this._nomZona;
  }

  set nomZona(aNom: string) {
    const trimmed = aNom.trim();
    if (trimmed.length === 0) {
      throw new Error("Nombre de una zona no puede ser vacío.");
    }
    this._nomZona = trimmed;
  }

  get idZona(): number {
    return this._idZona;
  }

  set idZona(id: number) {
    if (!Number.isFinite(id) || id < 0) {
      throw new Error("El id de la zona debe ser mayor o igual a 0");
    }
    this._idZona = id;
  }

  get dirZona(): string {
    return this._dirZona;
  }

  set dirZona(aDir: string) {
    const trimmed = aDir.trim();
    if (trimmed.length === 0) {
      throw new Error("La dirección de una zona no puede ser vacío.");
    }
    this._dirZona = trimmed;
  }

  toString(): string {
    return `Nombre: ${this._nomZona} - Dirección : ${this._dirZona}`;
  }
}
