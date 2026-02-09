// src/utils/auth.ts

// 1. DEFINICIÓN DE ROLES (Si ya tienes un archivo de config, puedes importarlo, pero aquí está completo)
export enum UserRole {
  USER = 'USER',
  TEAM = 'TEAM', // Si usas este rol
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

// 2. JERARQUÍA DE PODER (Mayor número = Más poder)
export const ROLE_HIERARCHY: Record<string, number> = {
  [UserRole.USER]: 1,
  [UserRole.TEAM]: 2,
  [UserRole.ADMIN]: 3,
  [UserRole.SUPER_ADMIN]: 4,
};

/**
 * Verifica si un rol tiene permiso suficiente.
 * @param userRole - El rol actual del usuario.
 * @param requiredRole - El rol mínimo necesario.
 * @param isStrict - true = Solo ese rol exacto / false = Ese rol y superiores.
 */
export function hasPermission(
  userRole: string | undefined | null, 
  requiredRole: UserRole, 
  isStrict: boolean = false
): boolean {
  
  if (!userRole) return false;

  // Modo Estricto (Igualdad exacta)
  if (isStrict) {
    return userRole === requiredRole;
  }

  // Modo Jerárquico (Nivel igual o superior)
  const userLevel = ROLE_HIERARCHY[userRole] || 0;
  const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0;

  return userLevel >= requiredLevel;
}