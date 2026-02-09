// src/config/roles.ts

export enum UserRole {
  USER = 'USER',
  CHICKEN = 'CHICKEN', // Ejemplo de rol intermedio que mencionaste antes
  TEAM = 'TEAM',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

// Niveles de poder (Igual que en tu Backend)
export const ROLE_HIERARCHY: Record<string, number> = {
  [UserRole.USER]: 1,
  [UserRole.CHICKEN]: 2,
  [UserRole.TEAM]: 3,
  [UserRole.ADMIN]: 4,
  [UserRole.SUPER_ADMIN]: 5,
};