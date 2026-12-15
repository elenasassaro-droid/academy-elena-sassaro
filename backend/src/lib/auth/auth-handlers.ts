import { User as AppUser } from '../../api/user/user.entity';
import './local/local-strategy';
import './jwt/jwt-strategy';

// Così TypeScript sa che req.user è il nostro User
declare global {
  namespace Express {
    interface User extends AppUser {}
  }
}
