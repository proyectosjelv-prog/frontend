// src/lib/api.ts
const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:3000';

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  // 1. Configuración base: SIEMPRE incluir credenciales (cookies)
  const defaultOptions: RequestInit = {
    ...options,
    credentials: 'include', // <--- LA CLAVE: Envía y recibe cookies HttpOnly
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  let response = await fetch(`${API_URL}${endpoint}`, defaultOptions);

  // 2. Interceptor: Si recibimos 401 (Unauthorized), el token expiró
  if (response.status === 401) {
    try {
      console.log("Token expirado. Intentando renovar...");
      // Llamamos al endpoint de refresh. El navegador enviará la cookie 'refresh_token' automáticamente
      const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });

      if (refreshResponse.ok) {
        console.log("Token renovado. Reintentando petición original...");
        // Si funcionó, reintentamos la petición original
        response = await fetch(`${API_URL}${endpoint}`, defaultOptions);
      } else {
        // Si el refresh falla (token muy viejo o revocado), logout forzoso
        console.error("Refresh falló. Cerrando sesión.");
        window.location.href = '/login'; 
      }
    } catch (error) {
      window.location.href = '/login';
    }
  }

  return response;
}