export type UserRole = 'ADMIN' | 'OPERATOR' | 'VIEWER';

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}
