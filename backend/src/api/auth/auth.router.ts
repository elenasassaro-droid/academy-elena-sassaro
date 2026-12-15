import { Router } from 'express';
import { validate } from '../../lib/validation-middleware';
import { login, ping, register } from './auth.controller';
import { LoginDto, RegisterDto } from './auth.dto';

const router = Router();

// Rotte pubbliche (non serve il token)
router.get('/ping', ping);
router.post('/register', validate(RegisterDto, 'body'), register);
router.post('/login', validate(LoginDto, 'body'), login);

export default router;
