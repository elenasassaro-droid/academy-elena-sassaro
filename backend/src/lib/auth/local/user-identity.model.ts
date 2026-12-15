import { model, Schema } from 'mongoose';
import { UserIdentity } from './user-identity.entity';

// Le credenziali stanno separate dall'utente: così la password
// non finisce mai per sbaglio in una risposta JSON.
const userIdentitySchema = new Schema<UserIdentity>({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  provider: { type: String, default: 'local' },
  credentials: {
    type: {
      email: String,
      hashedPassword: String,
    },
    _id: false,
  },
});

userIdentitySchema.pre('findOne', function () {
  this.populate('user');
});

export const UserIdentityModel = model<UserIdentity>('UserIdentity', userIdentitySchema);
