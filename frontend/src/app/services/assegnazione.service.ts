import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Assegnazione, AssegnazioneFilters, User } from '../models/models';

// Dati inviati per creare/modificare: id di corso e dipendente, date 'yyyy-MM-dd'
export type AssegnazioneData = {
  corso?: string;
  dipendente?: string;
  dataAssegnazione?: string;
  dataScadenza?: string;
};

/** Chiamate HTTP per le assegnazioni dei corsi */
@Injectable({ providedIn: 'root' })
export class AssegnazioneService {
  private http = inject(HttpClient);
  private url = '/api/assegnazioni-corsi';

  find(filters: AssegnazioneFilters = {}) {
    // tolgo i filtri vuoti, altrimenti finiscono in query come "null"
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<Assegnazione[]>(this.url, { params });
  }

  getById(id: string) {
    return this.http.get<Assegnazione>(`${this.url}/${id}`);
  }

  completa(id: string) {
    return this.http.put<Assegnazione>(`${this.url}/${id}/completa`, {});
  }

  // ----- solo Referente -----
  create(data: AssegnazioneData) {
    return this.http.post<Assegnazione>(this.url, data);
  }

  update(id: string, data: AssegnazioneData) {
    return this.http.put<Assegnazione>(`${this.url}/${id}`, data);
  }

  annulla(id: string) {
    return this.http.put<Assegnazione>(`${this.url}/${id}/annulla`, {});
  }

  /** elenco dei dipendenti, per la tendina "Dipendente" */
  getDipendenti() {
    return this.http.get<User[]>('/api/users/dipendenti');
  }
}
