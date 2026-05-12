import { Component, HostListener, inject } from '@angular/core';
import { ConfirmService, ConfirmTipo } from '../core/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
})
export class ConfirmDialog {
  protected readonly service = inject(ConfirmService);

  @HostListener('document:keydown.escape')
  cerrarConEscape() {
    if (this.service.estado()) {
      this.service.responder(false);
    }
  }

  protected responder(valor: boolean) {
    this.service.responder(valor);
  }

  protected iconoPara(tipo: ConfirmTipo | undefined): string {
    switch (tipo) {
      case 'peligro':
        return '⚠';
      case 'advertencia':
        return '!';
      default:
        return '?';
    }
  }
}
