import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ModalComponent } from '../../components/modal/modal.component';
import { getErrorMessage } from '../../utils/api-error';
import { AssegnazioneService } from '../../services/assegnazione.service';
import { CorsoService } from '../../services/corso.service';
import { Assegnazione, AssegnazioneFilters, Corso, User } from '../../models/models';
import { completabile, STATI, statoClass } from '../../utils/stato';

/** Validatore del form: la scadenza non può essere prima della data di assegnazione */
function scadenzaDopoAssegnazione(group: AbstractControl): ValidationErrors | null {
  const { dataAssegnazione, dataScadenza } = group.value;
  // le date 'yyyy-MM-dd' si possono confrontare come stringhe
  return dataAssegnazione && dataScadenza && dataScadenza < dataAssegnazione ? { scadenzaPrima: true } : null;
}

/** data di oggi nel formato degli <input type="date"> */
const oggi = () => new Date().toISOString().slice(0, 10);

/** Area Referente: tutte le assegnazioni (filtri, nuova, modifica, annulla) */
@Component({
  selector: 'app-assegnazioni',
  imports: [ReactiveFormsModule, DatePipe, ModalComponent],
  templateUrl: './assegnazioni.component.html',
})
export class AssegnazioniComponent implements OnInit {
  private fb = inject(FormBuilder);
  private assegnazioneSrv = inject(AssegnazioneService);
  private corsoSrv = inject(CorsoService);

  statoClass = statoClass;
  stati = STATI;

  // ---------- dati per le tendine ----------
  corsi = signal<Corso[]>([]);
  dipendenti = signal<User[]>([]);
  categorie = computed(() => [...new Set(this.corsi().map((c) => c.categoria))].sort());
  corsiAttivi = computed(() => this.corsi().filter((c) => c.attivo)); // solo questi si possono assegnare

  // ---------- filtri ----------
  filterForm = this.fb.group({
    stato: [null as string | null],
    categoria: [null as string | null],
    corso: [null as string | null],
    dipendente: [null as string | null],
  });

  // ---------- elenco ----------
  items = signal<Assegnazione[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  // ---------- modale nuova / modifica ----------
  formOpen = signal(false);
  editing = signal<Assegnazione | null>(null); // null = nuova assegnazione
  formError = signal<string | null>(null);
  form = this.fb.nonNullable.group(
    {
      dipendente: ['', Validators.required],
      corso: ['', Validators.required],
      dataAssegnazione: [oggi(), Validators.required],
      dataScadenza: ['', Validators.required],
    },
    { validators: scadenzaDopoAssegnazione }, // validatore sull'intero gruppo: confronta due campi
  );

  // ---------- modale conferma annullamento ----------
  toCancel = signal<Assegnazione | null>(null);

  ngOnInit() {
    this.corsoSrv.find().subscribe((corsi) => this.corsi.set(corsi));
    this.assegnazioneSrv.getDipendenti().subscribe((dip) => this.dipendenti.set(dip));
    this.search();
  }

  search() {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.assegnazioneSrv.find(this.filterForm.value as AssegnazioneFilters).subscribe({
      next: (items) => {
        this.items.set(items);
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

  // ---------- nuova / modifica ----------
  openCreate() {
    this.editing.set(null);
    this.form.reset({ dipendente: '', corso: '', dataAssegnazione: oggi(), dataScadenza: '' });
    this.form.controls.dipendente.enable();
    this.form.controls.corso.enable();
    this.formError.set(null);
    this.formOpen.set(true);
  }

  /** In modifica si cambiano solo le date: dipendente e corso restano bloccati */
  openEdit(a: Assegnazione) {
    this.editing.set(a);
    this.form.reset({
      dipendente: a.dipendente.id,
      corso: a.corso.id,
      dataAssegnazione: a.dataAssegnazione.slice(0, 10),
      dataScadenza: a.dataScadenza.slice(0, 10),
    });
    this.form.controls.dipendente.disable();
    this.form.controls.corso.disable();
    this.formError.set(null);
    this.formOpen.set(true);
  }

  invalid(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && c.touched;
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const editing = this.editing();
    const v = this.form.getRawValue();
    const request = editing
      ? this.assegnazioneSrv.update(editing.id, { dataAssegnazione: v.dataAssegnazione, dataScadenza: v.dataScadenza })
      : this.assegnazioneSrv.create(v);

    request.subscribe({
      next: () => {
        this.formOpen.set(false);
        this.flash(editing ? 'Assegnazione modificata' : 'Corso assegnato');
        this.search();
      },
      error: (err) => this.formError.set(getErrorMessage(err)),
    });
  }

  // ---------- annulla ----------
  modificabile(a: Assegnazione) {
    return completabile(a.stato); // si modifica/annulla solo ciò che è ancora "aperto"
  }

  confirmCancel() {
    const a = this.toCancel();
    if (!a) return;
    this.toCancel.set(null);
    this.assegnazioneSrv.annulla(a.id).subscribe({
      next: (aggiornata) => {
        this.items.update((list) => list.map((x) => (x.id === aggiornata.id ? aggiornata : x)));
        this.flash('Assegnazione annullata');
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
