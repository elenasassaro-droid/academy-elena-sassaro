import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getErrorMessage } from '../../utils/api-error';
import { AssegnazioneService } from '../../services/assegnazione.service';
import { Assegnazione } from '../../models/models';
import { completabile, statoClass } from '../../utils/stato';

/** Dettaglio di un corso assegnato al dipendente (rotta miei-corsi/:id) */
@Component({
  selector: 'app-corso-dettaglio',
  imports: [RouterLink, DatePipe],
  templateUrl: './corso-dettaglio.component.html',
})
export class CorsoDettaglioComponent {
  private assegnazioneSrv = inject(AssegnazioneService);

  // arriva dalla rotta 'miei-corsi/:id' (withComponentInputBinding in app.config)
  id = input.required<string>();

  statoClass = statoClass;
  completabile = completabile;

  item = signal<Assegnazione | null>(null);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor() {
    // ricarica ogni volta che cambia l'id
    effect(() => {
      this.assegnazioneSrv.getById(this.id()).subscribe({
        next: (item) => this.item.set(item),
        error: (err) => this.errorMessage.set(getErrorMessage(err)),
      });
    });
  }

  segnaCompletato() {
    this.assegnazioneSrv.completa(this.id()).subscribe({
      next: (aggiornata) => {
        this.item.set(aggiornata);
        this.successMessage.set('Corso segnato come completato');
      },
      error: (err) => this.errorMessage.set(getErrorMessage(err)),
    });
  }
}
