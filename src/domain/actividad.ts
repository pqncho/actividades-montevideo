import { Zona } from "./zona";
import { Categoria } from "./categoria";
import { ContextoActividad } from "./contAct";
import { Horario } from "./horario";

export class Actividad {
  _idAct!: number;
  _nombreAct!: string;
  _descAct!: string;
  _precio!: number;
  _duracionEst!: number;
  _zona!: Zona;
  _horarios!: Horario[];
  _categoria!: Categoria[];
  _contextoActividad!: ContextoActividad[];

  constructor(
    nombre: string,
    descAct: string,
    precio: number,
    duracionEst: number,
    zona: Zona,
  ) {
    this.nombreActividad = nombre;
    this.descripcionActividad = descAct;
    this.precio = precio;
    this.duracionEstimada = duracionEst;
    this._zona = zona;
    this._horarios = [];
    this._contextoActividad = [];
    this._categoria = [];
  }

  get zona(): Zona {
    return this._zona;
  }

  set zona(aZona: Zona) {
    this._zona = aZona;
  }

  get horarios(): Horario[] {
    return this._horarios;
  }

  set horarios(aHorarios: Horario[]) {
    this._horarios = aHorarios;
  }

  get categoria(): Categoria[] {
    return this._categoria;
  }

  set categoria(aCategoria: Categoria[]) {
    this._categoria = aCategoria;
  }

  get contextoActividad(): ContextoActividad[] {
    return this._contextoActividad;
  }

  set contextoActividad(aContextoActividad: ContextoActividad[]) {
    this._contextoActividad = aContextoActividad;
  }

  agregarHorario(horario: Horario): void {
    this._horarios.push(horario);
  }

  agregarCategoria(categoria: Categoria): void {
    this._categoria.push(categoria);
  }

  agregarContextoActividad(contexto: ContextoActividad): void {
    this._contextoActividad.push(contexto);
  }

  get idAct(): number {
    return this._idAct;
  }

  get nombreAct(): string {
    return this._nombreAct;
  }

  get descAct(): string {
    return this._descAct;
  }

  get precio(): number {
    return this._precio;
  }

  get duracionEst(): number {
    return this._duracionEst;
  }

  set nombreActividad(nombre: string) {
    const trimmed = nombre.trim();
    if (trimmed.length === 0)
      throw new Error("El nombre de la actividad no puede estar vacío");
    this._nombreAct = trimmed;
  }

  set descripcionActividad(descripcion: string) {
    const trimmed = descripcion.trim();
    if (trimmed.length === 0)
      throw new Error("La descripcion no puede ser vacía");
    this._descAct = trimmed;
  }

  set precio(precio: number) {
    if (!Number.isFinite(precio) || precio < 0)
      throw new Error("El precio debe ser mayor o igual a 0");
    this._precio = precio;
  }

  set duracionEstimada(duracion: number) {
    if (!Number.isFinite(duracion) || duracion <= 0)
      throw new Error("La duración debe ser mayor estricto de 0");
    this._duracionEst = duracion;
  }

  toString(): string {
    return `Actividad: ${this._nombreAct} - Descripción de la actividad: ${this._descAct} - Precio: ${this._precio} - Duración estimada: ${this._duracionEst}`;
  }
}
