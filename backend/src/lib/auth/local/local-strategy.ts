import * as bcrypt from 'bcrypt';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { UserIdentityModel } from './user-identity.model';

passport.use(
  'local',
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password', session: false },
    async (email, password, done) => {
      try {
        const identity = await UserIdentityModel.findOne({ 'credentials.email': email.toLowerCase() });
        if (!identity) {
          return done(null, false, { message: 'Email o password non validi' });
        }

        const match = await bcrypt.compare(password, identity.credentials.hashedPassword);
        if (!match) {
          return done(null, false, { message: 'Email o password non validi' });
        }

        done(null, identity.toObject().user as any);
      } catch (err) {
        done(err);
      }
    },
  ),
);
