// src/pages/scripts/logout.ts
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ cookies, redirect }) => {
  // 1. Borramos la cookie
  cookies.delete('token', { path: '/' });
  
  // 2. Redirigimos al Login
  return redirect('/login');
};