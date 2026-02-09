// src/lib/session.ts
import type { AstroGlobal } from 'astro';

export async function getSessionUser(Astro: AstroGlobal) {
  const tokenCookie = Astro.cookies.get('token');

  // 1. Si no hay cookie, no hay usuario
  if (!tokenCookie) {
    return null; 
  }

  try {
    // 2. Intentamos validar el token con el Backend
    // Usamos localhost explícitamente para evitar problemas de red en local
    const res = await fetch("http://localhost:3000/auth/profile", {
      headers: { Cookie: `token=${tokenCookie.value}` }
    });

    if (!res.ok) {
      // Si el token expiró o es inválido, retornamos null
      return null;
    }

    const data = await res.json();
    return data.user; // Devolvemos el objeto usuario (id, email, role, etc.)

  } catch (error) {
    console.error("Error conectando al backend (Session):", error);
    return null;
  }
}