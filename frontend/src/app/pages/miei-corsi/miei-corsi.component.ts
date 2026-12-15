import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { getErrorMessage } from '../../utils/api-error';
import { AssegnazioneService } from '../../services/assegnazione.service';
import { Assegnazione, AssegnazioneFilters } from '../../models/models';
import { completabile, STATI, statoClass } from '../../utils/stato';

/** Area Dipendente: elenco dei corsi assegnati a me, con filtri e "Segna completato" */
@Component({
  selector: 'app-miei-corsi',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './miei-corsi.component.html',
})
export class MieiCorsiComponent implements OnInit {
  private fb = inject(FormBuilder);
  private assegnazioneSrv = inject(AssegnazioneService);

  // funzioni importate, rese disponibili al template
  statoClass = statoClass;
  completabile = completabile;
  stati = STATI;

  filterForm = this.fb.group({
    stato: [null as string | null],
    categoria: [null as string | null],
    scadenzaEntro: [null as string | null],
  });

  items = signal<Assegnazione[]>([]);
  categorie = signal<string[]>([]); // per la tendina "Categoria"
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  ngOnInit() {
    this.search(true);
  }

  /** primaVolta = true: dai risultati senza filtri ricavo l'elenco delle categorie */
  search(primaVolta = false) {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.assegnazioneSrv.find(this.filterForm.value as AssegnazioneFilters).subscribe({
      next: (items) => {
        this.items.set(items);
        if (primaVolta) {
          // new Set toglie i doppioni
          this.categorie.set([...new Set(items.map((a) => a.corso.categoria))].sort());
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(getErrorMessage(err));
        this.loading.set(false);
      },
    });
  }

  reset() {
    this.filterForm.reset();
    this.search();
  }

  segnaCompletato(a: Assegnazione) {
    this.errorMessage.set(null);
    this.assegnazioneSrv.completa(a.id).subscribe({
      next: (aggiornata) => {
        // sostituisco la riga con quella aggiornata dal backend
        this.items.update((list) => list.map((x) => (x.id === aggiornata.id ? aggiornata : x)));
        this.flash(`"${a.corso.titolo}" segnato come completato`);
      },
      error: (err) => this.errorMessage.set(getErrorMessage(err)),
    });
  }

  /** messaggio verde che sparisce dopo 3 secondi */
  private flash(message: string) {
    this.successMessage.set(message);
    setTimeout(() => this.successMessage.set(null), 3000);
  }
}
