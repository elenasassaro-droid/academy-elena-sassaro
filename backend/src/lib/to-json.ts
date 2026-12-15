import { Schema } from 'mongoose';

/**
 * Da chiamare su ogni schema: aggiunge "id" e toglie "_id" e "__v"
 * dalle risposte JSON. Così eviti di ripetere lo stesso blocco ovunque.
 *
 *   const schema = new Schema({...});
 *   setToJSON(schema);
 *   setToJSON(schema, ['user']);  // nasconde anche il campo "user"
 */
export function setToJSON(schema: Schema<any>, hide: string[] = []) {
  const options = {
    virtuals: true,
    transform: (_: any, ret: any) => {
      delete ret._id;
      delete ret.__v;
      for (const field of hide) delete ret[field];
      return ret;
    },
  };
  schema.set('toJSON', options);
  schema.set('toObject', { ...options, transform: (_: any, ret: any) => { delete ret._id; delete ret.__v; return ret; } });
}
