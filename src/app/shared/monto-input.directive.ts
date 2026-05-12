import {
  Directive,
  ElementRef,
  HostListener,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Directiva que formatea un input numérico en vivo con separadores de miles
 * usando el locale es-CO (ej. 1500000 → "1.500.000"), pero expone al
 * FormControl un `number` puro para que la lógica de validación/envío no
 * tenga que parsear strings.
 *
 * Uso:
 *   <input type="text" inputmode="numeric" appMontoInput formControlName="monto" />
 */
@Directive({
  selector: 'input[appMontoInput]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MontoInputDirective),
      multi: true,
    },
  ],
})
export class MontoInputDirective implements ControlValueAccessor {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    // Conservar la posición del cursor proporcional a los dígitos a su izquierda
    const cursorPos = input.selectionStart ?? input.value.length;
    const digitsBeforeCursor = (input.value.slice(0, cursorPos).match(/\d/g) ?? []).length;

    const soloDigitos = input.value.replace(/\D/g, '');
    if (!soloDigitos) {
      input.value = '';
      this.onChange(null);
      return;
    }

    const numero = Number(soloDigitos);
    const formateado = numero.toLocaleString('es-CO');
    input.value = formateado;
    this.onChange(numero);

    // Reposicionar el cursor: busca el índice tras N dígitos en el texto formateado
    let restantes = digitsBeforeCursor;
    let nuevoIndice = 0;
    while (nuevoIndice < formateado.length && restantes > 0) {
      if (/\d/.test(formateado[nuevoIndice])) {
        restantes--;
      }
      nuevoIndice++;
    }
    queueMicrotask(() => input.setSelectionRange(nuevoIndice, nuevoIndice));
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
  }

  writeValue(value: number | string | null | undefined): void {
    const el = this.el.nativeElement;
    if (value === null || value === undefined || value === '') {
      el.value = '';
      return;
    }
    const numero = typeof value === 'string' ? Number(value) : value;
    el.value = Number.isFinite(numero) ? numero.toLocaleString('es-CO') : '';
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }
}
