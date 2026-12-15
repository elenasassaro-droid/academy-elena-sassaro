import { BadRequestError } from '../../errors';
import { AssegnazioneModel } from '../assegnazione/assegnazione.model';
import { CreateCorsoDto, ListCorsiQueryDto, UpdateCorsoDto } from './corso.dto';
import { Corso } from './corso.entity';
import { CorsoModel } from './corso.model';

export class CorsoService {
  async find(query: ListCorsiQueryDto = {}): Promise<Corso[]> {
    const filter: Record<string, any> = {};
    if (query.categoria) filter.categoria = query.categoria;
    if (query.attivo !== undefined) filter.attivo = query.attivo;
    return CorsoModel.find(filter).sort({ categoria: 1, titolo: 1 });
  }

  async getById(id: string): Promise<Corso | null> {
    return CorsoModel.findById(id);
  }

  async add(data: CreateCorsoDto): Promise<Corso> {
    return CorsoModel.create(data);
  }

  async update(id: string, data: UpdateCorsoDto): Promise<Corso | null> {
    return CorsoModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async disattiva(id: string): Promise<Corso | null> {
    return CorsoModel.findByIdAndUpdate(id, { attivo: false }, { new: true });
  }

  // Regola della traccia: un corso con assegnazioni collegate non si può eliminare (si può solo disattivare)
  async remove(id: string): Promise<Corso | null> {
    const collegate = await AssegnazioneModel.countDocuments({ corso: id });
    if (collegate > 0) {
      throw new BadRequestError('Il corso ha assegnazioni collegate: non si può eliminare, puoi solo disattivarlo');
    }
    return CorsoModel.findByIdAndDelete(id);
  }
}

export default new CorsoService();
