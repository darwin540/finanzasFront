import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'fecha', standalone: true })
export class FechaPipe implements PipeTransform {
  private static readonly MESES = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];

  transform(
    value: string | Date | null | undefined,
    formato: 'largo' | 'corto' = 'largo'
  ): string {
    if (!value) {
      return '—';
    }

    const fecha =
      typeof value === 'string'
        ? new Date(value.length === 10 ? `${value}T00:00:00` : value)
        : value;

    if (Number.isNaN(fecha.getTime())) {
      return '—';
    }

    const dd = String(fecha.getDate()).padStart(2, '0');
    const mes = FechaPipe.MESES[fecha.getMonth()];
    const yyyy = fecha.getFullYear();

    if (formato === 'corto') {
      return `${dd}/${mes.slice(0, 3)}/${yyyy}`;
    }
    return `${dd}/${mes}/${yyyy}`;
  }
}
