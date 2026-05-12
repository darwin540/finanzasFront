import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  Input,
  ViewChild,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Campo de fecha personalizado que muestra siempre el formato dd/mm/aaaa
 * (independiente del locale del navegador) y conserva el calendario nativo
 * mediante un input type="date" oculto que se dispara con el botón 📅.
 *
 * Internamente expone al FormControl un string ISO (yyyy-mm-dd), igual que
 * un input type="date" tradicional, así que es drop-in replacement.
 *
 * Uso:
 *   <app-fecha-input formControlName="fecha" />
 *   <app-fecha-input formControlName="fechaAbono" [min]="deuda.fechaInicio" />
 */
@Component({
  selector: 'app-fecha-input',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fecha-wrap">
      <input
        #texto
        type="text"
        inputmode="numeric"
        autocomplete="off"
        placeholder="dd/mm/aaaa"
        maxlength="10"
        [value]="textoVisible"
        [disabled]="deshabilitado"
        (input)="onTextInput($event)"
        (blur)="onBlur()"
      />
      <input
        #picker
        type="date"
        class="fecha-picker-oculto"
        [value]="valorIso"
        [min]="min || null"
        [max]="max || null"
        [disabled]="deshabilitado"
        (change)="onPickerChange($event)"
        tabindex="-1"
        aria-hidden="true"
      />
      <button
        type="button"
        class="fecha-btn"
        (click)="abrirPicker()"
        [disabled]="deshabilitado"
        aria-label="Abrir calendario"
      >
        📅
      </button>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .fecha-wrap {
        position: relative;
        display: flex;
        align-items: stretch;
      }
      .fecha-wrap input[type='text'] {
        width: 100%;
        padding-right: 38px;
      }
      .fecha-picker-oculto {
        position: absolute;
        right: 4px;
        bottom: 0;
        width: 1px;
        height: 1px;
        opacity: 0;
        pointer-events: none;
        border: 0;
        padding: 0;
      }
      .fecha-btn {
        position: absolute;
        right: 4px;
        top: 50%;
        transform: translateY(-50%);
        background: transparent;
        border: none;
        cursor: pointer;
        font-size: 16px;
        padding: 4px 8px;
        line-height: 1;
        color: var(--color-text-muted);
        border-radius: 6px;
      }
      .fecha-btn:hover {
        color: var(--color-text);
        background: rgba(99, 102, 241, 0.12);
      }
      .fecha-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FechaInputComponent),
      multi: true,
    },
  ],
})
export class FechaInputComponent implements ControlValueAccessor {
  @Input() min?: string | null;
  @Input() max?: string | null;

  @ViewChild('picker', { static: true })
  private picker!: ElementRef<HTMLInputElement>;

  protected textoVisible = '';
  protected valorIso = '';
  protected deshabilitado = false;

  private onChange: (value: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null | undefined): void {
    if (!value) {
      this.valorIso = '';
      this.textoVisible = '';
      return;
    }
    this.valorIso = value;
    this.textoVisible = this.isoADdMmAaaa(value);
  }

  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.deshabilitado = isDisabled;
  }

  protected onTextInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const soloDigitos = input.value.replace(/\D/g, '').slice(0, 8);

    let formateado = '';
    if (soloDigitos.length >= 1) formateado += soloDigitos.slice(0, 2);
    if (soloDigitos.length >= 3) formateado += '/' + soloDigitos.slice(2, 4);
    if (soloDigitos.length >= 5) formateado += '/' + soloDigitos.slice(4, 8);

    this.textoVisible = formateado;
    input.value = formateado;

    if (soloDigitos.length === 8) {
      const dd = soloDigitos.slice(0, 2);
      const mm = soloDigitos.slice(2, 4);
      const yyyy = soloDigitos.slice(4, 8);
      const iso = `${yyyy}-${mm}-${dd}`;
      if (this.esFechaValida(iso, dd, mm, yyyy)) {
        this.valorIso = iso;
        this.onChange(iso);
        return;
      }
    }
    this.valorIso = '';
    this.onChange(null);
  }

  protected onPickerChange(event: Event): void {
    const iso = (event.target as HTMLInputElement).value;
    if (!iso) {
      this.valorIso = '';
      this.textoVisible = '';
      this.onChange(null);
      return;
    }
    this.valorIso = iso;
    this.textoVisible = this.isoADdMmAaaa(iso);
    this.onChange(iso);
  }

  protected onBlur(): void {
    this.onTouched();
  }

  protected abrirPicker(): void {
    const el = this.picker?.nativeElement;
    if (!el) return;
    // showPicker() en navegadores modernos, fallback a click()/focus()
    const elAny = el as HTMLInputElement & { showPicker?: () => void };
    try {
      if (typeof elAny.showPicker === 'function') {
        elAny.showPicker();
        return;
      }
    } catch {
      /* fallback abajo */
    }
    el.focus();
    el.click();
  }

  private isoADdMmAaaa(iso: string): string {
    const partes = iso.split('-');
    if (partes.length !== 3) return iso;
    const [yyyy, mm, dd] = partes;
    return `${dd}/${mm}/${yyyy}`;
  }

  private esFechaValida(iso: string, dd: string, mm: string, yyyy: string): boolean {
    const fecha = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(fecha.getTime())) {
      return false;
    }
    // Verifica que dd/mm/yyyy no haya sido "ajustado" por el constructor (ej. 31/02)
    return (
      fecha.getFullYear() === Number(yyyy) &&
      fecha.getMonth() + 1 === Number(mm) &&
      fecha.getDate() === Number(dd)
    );
  }
}
