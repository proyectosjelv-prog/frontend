// src/interfaces/auth.types.ts

export interface User {
  id: number;
  email: string;
  username: string;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface ProfileResponse {
  mensaje: string;
  datos_usuario: User;
}