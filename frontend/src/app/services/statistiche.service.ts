import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { RigaStatistica, StatisticheFilters } from '../models/models';

/** Riepilogo per mese e categoria (solo Referente) */
@Injectable({ providedIn: 'root' })
export class StatisticheService {
  private http = inject(HttpClient);

  academy(filters: StatisticheFilters = {}) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<RigaStatistica[]>('/api/statistiche/academy', { params });
  }
}
