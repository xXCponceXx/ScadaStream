import { Request, Response, NextFunction } from 'express';
import { JwtService } from '../../services/jwt.service';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

const jwtService = new JwtService();

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Acceso no autorizado, token ausente' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwtService.verifyToken(token);

  if (!decoded || typeof decoded === 'string') {
    res.status(401).json({ error: 'Token inválido o expirado' });
    return;
  }

  const payload = decoded as { userId: string; role: string };

  req.user = {
    id: payload.userId,
    role: payload.role,
  };

  next();
};
