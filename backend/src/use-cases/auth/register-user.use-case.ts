import { UserRepository } from '../../domain/repositories/user.repository';
import { User, UserRole } from '../../domain/entities/user.entity';

export interface RegisterUserDto {
  name: string;
  email: string;
  password?: string;
  role?: UserRole;
}

export class RegisterUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: RegisterUserDto): Promise<User> {
    const { name, email, password, role } = dto;

    if (!email || !password || !name) {
      throw new Error('Nombre, email y contraseña son requeridos');
    }

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('El usuario ya existe');
    }

    // TODO: Encriptar la contraseña (hashing) antes de enviarla al repositorio en la capa de infraestructura
    // const hashedPassword = await this.hashService.hash(password);

    const newUser = await this.userRepository.create({
      name,
      email,
      password: password, // Aquí se pasará hashedPassword en el futuro
      role: role || 'OPERATOR',
    });

    return newUser;
  }
}
