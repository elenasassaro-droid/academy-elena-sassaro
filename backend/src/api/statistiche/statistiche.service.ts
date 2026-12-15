import assegnazioneSrv from '../assegnazione/assegnazione.service';
import { AssegnazioneModel } from '../assegnazione/assegnazione.model';
import { Corso } from '../corso/corso.entity';
import { RigaStatistica, StatisticheQueryDto } from './statistiche.dto';

export class StatisticheService {
  /**
   * Riepilogo per mese (della data di assegnazione) e categoria del corso.
   * Le assegnazioni annullate non vengono contate.
   */
  async academy(query: StatisticheQueryDto): Promise<RigaStatistica[]> {
    await assegnazioneSrv.aggiornaScadute();

    const filter: Record<string, any> = { stato: { $ne: 'Annullato' } };
    if (query.dipendente) filter.dipendente = query.dipendente;

    // populate<{ corso: Corso }>: dico a TypeScript che dopo populate "corso" è un Corso
    const assegnazioni = await AssegnazioneModel.find(filter).populate<{ corso: Corso }>('corso');

    // raggruppo in una Map con chiave "mese|categoria"
    const gruppi = new Map<string, RigaStatistica>();
    for (const a of assegnazioni) {
      const mese = a.dataAssegnazione.toISOString().slice(0, 7); // 'yyyy-MM'
      const categoria = a.corso.categoria;

      if (query.mese && mese !== query.mese) continue;
      if (query.categoria && categoria !== query.categoria) continue;

      const chiave = `${mese}|${categoria}`;
      if (!gruppi.has(chiave)) {
        gruppi.set(chiave, { mese, categoria, numeroAssegnazioni: 0, numeroCompletamenti: 0, percentualeCompletamento: 0 });
      }
      const riga = gruppi.get(chiave)!;
      riga.numeroAssegnazioni++;
      if (a.stato === 'Completato') riga.numeroCompletamenti++;
    }

    const righe = [...gruppi.values()];
    for (const r of righe) {
      // percentuale con 2 decimali, es. 66.67
      r.percentualeCompletamento = Math.round((r.numeroCompletamenti / r.numeroAssegnazioni) * 10000) / 100;
    }

    // mese più recente prima, poi categoria in ordine alfabetico
    return righe.sort((x, y) => y.mese.localeCompare(x.mese) || x.categoria.localeCompare(y.categoria));
  }
}

export default new StatisticheService();
