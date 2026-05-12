export interface HealthResponse {
  status: string;
  application: string;
  version: string;
}

export interface CategoriasResponse {
  ingresos: string[];
  gastos: string[];
}

export interface MovimientoRequest {
  fecha: string;
  categoria: string;
  descripcion?: string | null;
  notas?: string | null;
  monto: number;
}

export interface IngresoResponse {
  id: number;
  fecha: string;
  categoria: string;
  descripcion: string | null;
  monto: number;
  notas: string | null;
}

export interface GastoResponse {
  id: number;
  fecha: string;
  categoria: string;
  descripcion: string | null;
  monto: number;
  notas: string | null;
}

export interface DeudaRequest {
  acreedor: string;
  descripcion?: string | null;
  montoOriginal: number;
  tasaAnual: number;
  fechaInicio: string;
}

export interface DeudaResumenResponse {
  id: number;
  acreedor: string;
  descripcion: string | null;
  montoOriginal: number;
  tasaAnual: number;
  fechaInicio: string;
  totalAbonado: number;
  interesPagado: number;
  capitalPagado: number;
  saldoPendiente: number;
  estado: 'Activa' | 'Pagada';
}

export interface DeudaDetalleResponse extends DeudaResumenResponse {
  abonos: AbonoDetalleResponse[];
}

export interface AbonoRequest {
  deudaId: number;
  fecha: string;
  monto: number;
  notas?: string | null;
}

export interface AbonoDetalleResponse {
  id: number;
  deudaId: number;
  fecha: string;
  monto: number;
  notas: string | null;
  orden: number | null;
  dias: number;
  saldoAntes: number;
  interesPagado: number;
  capitalPagado: number;
  saldoDespues: number;
}

export interface GastoPorCategoriaResponse {
  categoria: string;
  total: number;
}

export interface ResumenFinancieroResponse {
  totalIngresos: number;
  totalGastos: number;
  balance: number;
  saldoTotalPendiente: number;
  totalAbonado: number;
  totalInteresPagado: number;
  totalCapitalPagado: number;
  ahorroDisponible: number;
  gastosPorCategoria: GastoPorCategoriaResponse[];
  deudas: DeudaResumenResponse[];
}

export interface ErrorResponse {
  error: string;
}

export interface CategoriasRequest {
  ingresos: string[];
  gastos: string[];
}

export interface PrestamoRecibidoRequest {
  fecha: string;
  monto: number;
  notas?: string | null;
  acreedor: string;
  descripcionDeuda?: string | null;
  tasaAnual: number;
}

export interface PrestamoRecibidoResponse {
  ingreso: IngresoResponse;
  deuda: DeudaResumenResponse;
}

/** Nombre exacto de la categoría que dispara el flujo de creación de deuda. */
export const CATEGORIA_PRESTAMO_RECIBIDO = 'Préstamo recibido';
