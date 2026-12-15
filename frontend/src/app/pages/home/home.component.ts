import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AssegnazioneService } from '../../services/assegnazione.service';
import { AuthService } from '../../services/auth.service';
import { StatoAssegnazione } from '../../models/models';

/**
 * Dashboard: la stessa pagina per i due ruoli, con contenuto diverso.
 * Il backend restituisce al Dipendente solo le sue assegnazioni e al Referente tutte,
 * quindi i conteggi sono già "giusti" per chi è loggato.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private authSrv = inject(AuthService);
  private assegnazioneSrv = inject(AssegnazioneService);

  user = this.authSrv.currentUser;

  // toSignal fa la subscribe e la chiude da solo; undefined finché i dati non arrivano
  assegnazioni = toSignal(this.assegnazioneSrv.find());

  // computed: si ricalcola da solo quando cambia "assegnazioni"
  conta = (stato: StatoAssegnazione) => computed(() => (this.assegnazioni() ?? []).filter((a) => a.stato === stato).length);
  assegnati = this.conta('Assegnato');
  completati = this.conta('Completato');
  scaduti = this.conta('Scaduto');

  // percentuale di completamento (le annullate non contano)
  percentuale = computed(() => {
    const valide = (this.assegnazioni() ?? []).filter((a) => a.stato !== 'Annullato').length;
    return valide ? Math.round((this.completati() / valide) * 100) : 0;
  });

  // per il Dipendente: i prossimi 5 corsi da fare (il backend ordina per scadenza)
  prossimeScadenze = computed(() => (this.assegnazioni() ?? []).filter((a) => a.stato === 'Assegnato').slice(0, 5));
}
