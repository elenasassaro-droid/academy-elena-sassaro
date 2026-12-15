import { model, Schema } from 'mongoose';
import { setToJSON } from '../../lib/to-json';
import { RUOLI, User } from './user.entity';

const userSchema = new Schema<User>(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // enum: MongoDB rifiuta qualsiasi valore diverso da 'Dipendente' o 'Referente'
    // default: chi si registra da solo diventa Dipendente (i Referenti li crea il seed)
    ruolo: { type: String, enum: RUOLI, required: true, default: 'Dipendente' },
  },
  { timestamps: true }, // aggiunge createdAt e updatedAt
);

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

setToJSON(userSchema);

export const UserModel = model<User>('User', userSchema);
