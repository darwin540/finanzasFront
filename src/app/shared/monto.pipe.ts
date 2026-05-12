import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'monto', standalone: true })
export class MontoPipe implements PipeTransform {
  transform(
    value: number | string | null | undefined,
    conSimbolo: boolean = true,
    decimales: number = 0
  ): string {
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    const numero = typeof value === 'string' ? Number(value) : value;
    if (Number.isNaN(numero)) {
      return '—';
    }

    const opciones: Intl.NumberFormatOptions = conSimbolo
      ? {
          style: 'currency',
          currency: 'COP',
          currencyDisplay: 'narrowSymbol',
          minimumFractionDigits: decimales,
          maximumFractionDigits: decimales,
        }
      : {
          minimumFractionDigits: decimales,
          maximumFractionDigits: decimales,
        };

    return numero.toLocaleString('es-CO', opciones);
  }
}
