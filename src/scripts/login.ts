// src/scripts/login.ts
import type { LoginResponse } from '../interfaces/auth.types';

const form = document.getElementById('loginForm') as HTMLFormElement | null;
const msgError = document.getElementById('msg-error');
const API_URL = import.meta.env.PUBLIC_API_URL;

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (msgError) msgError.style.display = 'none';

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = (await response.json()) as LoginResponse;

            if (response.ok) {
                // 1. LocalStorage (Para peticiones fetch rápidas desde el cliente)
                localStorage.setItem('jwt_token', result.access_token);
                
                // 2. COOKIE (CRÍTICO: Para que Astro SSR pueda leerlo y proteger rutas)
                // Expira en 1 hora (3600s), accesible en todo el sitio (path=/)
                document.cookie = `token=${result.access_token}; path=/; max-age=3600; SameSite=Strict`;

                window.location.href = '/';
            } else {
                throw new Error((result as any).message || 'Credenciales incorrectas');
            }
        } catch (error) {
            const err = error as Error;
            console.error(err);
            if (msgError) {
                msgError.innerText = err.message || 'Error de conexión';
                msgError.style.display = 'block';
            }
        }
    });
}