import { NextFunction, Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import passport from 'passport';
import { config } from '../../config';
import { TypedRequest } from '../../lib/typed-request';
import { User } from '../user/user.entity';
import userSrv from '../user/user.service';
import { LoginDto, RegisterDto } from './auth.dto';

// POST /api/register
export const register = async (req: TypedRequest<RegisterDto>, res: Response, next: NextFunction) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    const newUser = await userSrv.add({ firstName, lastName }, { email, password });
    res.status(201).json(newUser);
  } catch (err) {
    next(err); // UserExistsError -> 400 grazie a errorHandlers
  }
};

// POST /api/login  -> { user, token }
export const login = (req: TypedRequest<LoginDto>, res: Response, next: NextFunction) => {
  passport.authenticate('local', { session: false }, (loginErr: any, user: User | false, info: any) => {
    try {
      if (loginErr) {
        return next(loginErr);
      }

      if (!user) {
        res.status(401).json({ error: 'LoginError', message: info?.message ?? 'Login non valido' });
        return;
      }

      const token = jwt.sign({ id: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

      res.json({ user, token });
    } catch (err) {
      next(err);
    }
  })(req, res, next);
};

// GET /api/ping -> usato da Render (render.yaml, healthCheckPath) per sapere se il server è acceso
export const ping = (req: Request, res: Response) => {
  res.json({ ok: true, time: new Date() });
};
