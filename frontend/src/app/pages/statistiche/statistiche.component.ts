import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { getErrorMessage } from '../../utils/api-error';
import { AssegnazioneService } from '../../services/assegnazione.service';
import { CorsoService } from '../../services/corso.service';
import { RigaStatistica, StatisticheFilters, User } from '../../models/models';
import { StatisticheService } from '../../services/statistiche.service';

/** Area Referente: riepilogo per mese e categoria */
@Component({
  selector: 'app-statistiche',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './statistiche.component.html',
})
export class StatisticheComponent implements OnInit {
  private fb = inject(FormBuilder);
  private statisticheSrv = inject(StatisticheService);
  private corsoSrv = inject(CorsoService);
  private assegnazioneSrv = inject(AssegnazioneService);

  // dati per le tendine
  categorie = signal<string[]>([]);
  dipendenti = signal<User[]>([]);

  // il campo type="month" dà 'yyyy-MM': proprio il formato che vuole il backend
  filterForm = this.fb.group({
    mese: [null as string | null],
    categoria: [null as string | null],
    dipendente: [null as string | null],
  });

  righe = signal<RigaStatistica[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  // riga dei totali, ricalcolata da sola quando cambiano le righe
  totale = computed(() => {
    const assegnazioni = this.righe().reduce((s, r) => s + r.numeroAssegnazioni, 0);
    const completamenti = this.righe().reduce((s, r) => s + r.numeroCompletamenti, 0);
    return { assegnazioni, completamenti, percentuale: assegnazioni ? (completamenti / assegnazioni) * 100 : 0 };
  });

  ngOnInit() {
    this.corsoSrv.find().subscribe((corsi) => this.categorie.set([...new Set(corsi.map((c) => c.categoria))].sort()));
    this.assegnazioneSrv.getDipendenti().subscribe((dip) => this.dipendenti.set(dip));
    this.search();
  }

  search() {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.statisticheSrv.academy(this.filterForm.value as StatisticheFilters).subscribe({
      next: (righe) => {
        this.righe.set(righe);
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

  /** "2026-05" -> "maggio 2026" */
  nomeMese(mese: string) {
    return new Date(mese + '-01').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  }
}
