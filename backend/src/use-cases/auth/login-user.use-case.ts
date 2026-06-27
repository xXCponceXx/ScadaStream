import { UserRepository } from '../../domain/repositories/user.repository';
import { User } from '../../domain/entities/user.entity';

export interface LoginUserDto {
  email: string;
}

export class LoginUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: LoginUserDto): Promise<User> {
    const { email } = dto;

    if (!email) {
      throw new Error('Email es requerido');
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Credenciales incorrectas');
    }

    return user;
  }
}
