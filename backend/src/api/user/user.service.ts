import * as bcrypt from 'bcrypt';
import { UserExistsError } from '../../errors';
import { UserIdentityModel } from '../../lib/auth/local/user-identity.model';
import { Ruolo, User } from './user.entity';
import { UserModel } from './user.model';

export class UserService {
  // ruolo è facoltativo: se manca, Mongoose usa il default 'Dipendente'
  async add(user: Omit<User, 'id' | 'fullName' | 'email' | 'ruolo'> & { ruolo?: Ruolo }, credentials: { email: string; password: string }): Promise<User> {
    const email = credentials.email.toLowerCase();

    const existing = await UserIdentityModel.findOne({ 'credentials.email': email });
    if (existing) {
      throw new UserExistsError();
    }

    const newUser = await UserModel.create({ ...user, email });
    const hashedPassword = await bcrypt.hash(credentials.password, 10);

    await UserIdentityModel.create({
      provider: 'local',
      user: newUser._id,
      credentials: { email, hashedPassword },
    });

    return newUser.toObject();
  }

  // Elenco dei dipendenti in ordine alfabetico (serve al Referente per assegnare i corsi)
  async listDipendenti(): Promise<User[]> {
    return UserModel.find({ ruolo: 'Dipendente' }).sort({ lastName: 1, firstName: 1 });
  }

  async getById(id: string): Promise<User | null> {
    const user = await UserModel.findById(id);
    return user ? user.toObject() : null;
  }
}

export default new UserService();
