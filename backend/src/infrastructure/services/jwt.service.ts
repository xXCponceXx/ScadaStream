import jwt from 'jsonwebtoken';

export class JwtService {
  generateToken(payload: { userId: string; role: string }): string {
    const secret = process.env.JWT_SECRET || 'clave_de_desarrollo_2026';
    return jwt.sign(payload, secret, { expiresIn: '24h' });
  }

  verifyToken(token: string): object | string | null {
    try {
      const secret = process.env.JWT_SECRET || 'clave_de_desarrollo_2026';
      return jwt.verify(token, secret);
    } catch {
      return null;
    }
  }
}
