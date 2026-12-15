import { Component, input, output } from '@angular/core';

/**
 * Modale riutilizzabile con la grafica di Bootstrap (senza librerie in più).
 *
 *   <app-modal [open]="showModal()" title="Titolo" (closed)="showModal.set(false)">
 *     <div modal-body> ...contenuto... </div>
 *     <div modal-footer> ...pulsanti... </div>
 *   </app-modal>
 *
 * Si apre e si chiude con un signal nel componente padre.
 */
@Component({
  selector: 'app-modal',
  template: `
    @if (open()) {
      <div class="modal d-block" tabindex="-1" (click)="closed.emit()">
        <div [class]="sizeClass()" (click)="$event.stopPropagation()">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ title() }}</h5>
              <button type="button" class="btn-close" aria-label="Chiudi" (click)="closed.emit()"></button>
            </div>
            <div class="modal-body">
              <ng-content select="[modal-body]" />
            </div>
            <div class="modal-footer">
              <ng-content select="[modal-footer]" />
            </div>
          </div>
        </div>
      </div>
      <div class="modal-backdrop show"></div>
    }
  `,
})
export class ModalComponent {
  open = input(false);
  title = input('');
  /** '' (normale), 'modal-sm', 'modal-lg', 'modal-xl' */
  size = input<'' | 'modal-sm' | 'modal-lg' | 'modal-xl'>('');
  closed = output<void>();

  sizeClass() {
    return `modal-dialog modal-dialog-centered ${this.size()}`;
  }
}
