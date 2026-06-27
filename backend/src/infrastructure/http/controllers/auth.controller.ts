import { Request, Response } from 'express';
import { PrismaUserRepository } from '../../repositories/prisma-user.repository';
import { HashService } from '../../services/hash.service';
import { JwtService } from '../../services/jwt.service';
import { RegisterUserUseCase } from '../../../use-cases/auth/register-user.use-case';
import { LoginUserUseCase } from '../../../use-cases/auth/login-user.use-case';

export class AuthController {
  private readonly userRepository = new PrismaUserRepository();
  private readonly hashService = new HashService();
  private readonly jwtService = new JwtService();

  private readonly registerUseCase = new RegisterUserUseCase(this.userRepository);
  private readonly loginUseCase = new LoginUserUseCase(this.userRepository);

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password, role } = req.body;

      if (!password) {
        res.status(400).json({ error: 'La contraseña es requerida' });
        return;
      }

      const hashedPassword = await this.hashService.hash(password);

      const user = await this.registerUseCase.execute({
        name,
        email,
        password: hashedPassword,
        role,
      });

      const { password: _, ...userWithoutPassword } = user;

      res.status(201).json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email y contraseña son requeridos' });
        return;
      }

      const user = await this.loginUseCase.execute({ email });

      const isPasswordMatch = await this.hashService.compare(password, user.password || '');
      if (!isPasswordMatch) {
        res.status(401).json({ error: 'Credenciales incorrectas' });
        return;
      }

      const token = this.jwtService.generateToken({
        userId: user.id,
        role: user.role,
      });

      const { password: _, ...userWithoutPassword } = user;

      res.status(200).json({
        token,
        user: userWithoutPassword,
      });
    } catch (error: any) {
      if (error.message === 'Credenciales incorrectas') {
        res.status(401).json({ error: error.message });
        return;
      }
      res.status(400).json({ error: error.message });
    }
  };
}
