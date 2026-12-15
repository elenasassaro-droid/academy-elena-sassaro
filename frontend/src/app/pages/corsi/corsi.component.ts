import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModalComponent } from '../../components/modal/modal.component';
import { getErrorMessage } from '../../utils/api-error';
import { CorsoFilters, CorsoService } from '../../services/corso.service';
import { Corso } from '../../models/models';

/** Area Referente: catalogo corsi (elenco, filtri, crea, modifica, disattiva, elimina) */
@Component({
  selector: 'app-corsi',
  imports: [ReactiveFormsModule, ModalComponent],
  templateUrl: './corsi.component.html',
})
export class CorsiComponent implements OnInit {
  private fb = inject(FormBuilder);
  private corsoSrv = inject(CorsoService);

  // ---------- filtri ----------
  filterForm = this.fb.group({
    categoria: [null as string | null],
    attivo: [null as boolean | null],
  });

  // ---------- dati ----------
  items = signal<Corso[]>([]);
  categorie = signal<string[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  // ---------- modale crea / modifica ----------
  formOpen = signal(false);
  editing = signal<Corso | null>(null); // null = sto creando
  formError = signal<string | null>(null);
  form = this.fb.nonNullable.group({
    titolo: ['', Validators.required],
    descrizione: [''],
    categoria: ['', Validators.required],
    durataOre: [1, [Validators.required, Validators.min(0.5)]],
    obbligatorio: [false],
    attivo: [true],
  });

  // ---------- modale conferma eliminazione ----------
  toDelete = signal<Corso | null>(null);

  ngOnInit() {
    this.search(true);
  }

  search(primaVolta = false) {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.corsoSrv.find(this.filterForm.value as CorsoFilters).subscribe({
      next: (items) => {
        this.items.set(items);
        if (primaVolta) this.categorie.set([...new Set(items.map((c) => c.categoria))].sort());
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

  // ---------- crea / modifica ----------
  openCreate() {
    this.editing.set(null);
    this.form.reset(); // torna ai valori iniziali
    this.formError.set(null);
    this.formOpen.set(true);
  }

  openEdit(corso: Corso) {
    this.editing.set(corso);
    this.form.reset(corso); // riempie il form con i dati del corso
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
    const value = this.form.getRawValue();
    const request = editing ? this.corsoSrv.update(editing.id, value) : this.corsoSrv.create(value);

    request.subscribe({
      next: () => {
        this.formOpen.set(false);
        this.flash(editing ? 'Corso modificato' : 'Corso creato');
        this.search(true); // ricarico (potrebbe esserci una categoria nuova)
      },
      error: (err) => this.formError.set(getErrorMessage(err)),
    });
  }

  // ---------- disattiva ----------
  disattiva(corso: Corso) {
    this.corsoSrv.disattiva(corso.id).subscribe({
      next: (aggiornato) => {
        this.items.update((list) => list.map((c) => (c.id === aggiornato.id ? aggiornato : c)));
        this.flash(`"${corso.titolo}" disattivato: non si potrà più assegnare`);
      },
      error: (err) => this.errorMessage.set(getErrorMessage(err)),
    });
  }

  // ---------- riattiva: uso la normale modifica (PUT /api/corsi/:id) con attivo = true ----------
  riattiva(corso: Corso) {
    this.corsoSrv.update(corso.id, { attivo: true }).subscribe({
      next: (aggiornato) => {
        this.items.update((list) => list.map((c) => (c.id === aggiornato.id ? aggiornato : c)));
        this.flash(`"${corso.titolo}" riattivato: si può di nuovo assegnare`);
      },
      error: (err) => this.errorMessage.set(getErrorMessage(err)),
    });
  }

  // ---------- elimina ----------
  confirmDelete() {
    const corso = this.toDelete();
    if (!corso) return;
    this.toDelete.set(null);
    this.corsoSrv.remove(corso.id).subscribe({
      next: () => {
        this.items.update((list) => list.filter((c) => c.id !== corso.id));
        this.flash('Corso eliminato');
      },
      // es. "Il corso ha assegnazioni collegate..." (regola controllata dal backend)
      error: (err) => this.errorMessage.set(getErrorMessage(err)),
    });
  }

  /** messaggio verde che sparisce dopo 3 secondi */
  private flash(message: string) {
    this.successMessage.set(message);
    setTimeout(() => this.successMessage.set(null), 3000);
  }
}
