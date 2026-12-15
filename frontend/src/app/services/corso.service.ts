import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Corso } from '../models/models';

export type CorsoFilters = { categoria?: string | null; attivo?: boolean | null };

/** Chiamate HTTP per il catalogo corsi (solo Referente) */
@Injectable({ providedIn: 'root' })
export class CorsoService {
  private http = inject(HttpClient);
  private url = '/api/corsi';

  find(filters: CorsoFilters = {}) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<Corso[]>(this.url, { params });
  }

  create(data: Omit<Corso, 'id'>) {
    return this.http.post<Corso>(this.url, data);
  }

  update(id: string, data: Partial<Corso>) {
    return this.http.put<Corso>(`${this.url}/${id}`, data);
  }

  disattiva(id: string) {
    return this.http.put<Corso>(`${this.url}/${id}/disattiva`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
