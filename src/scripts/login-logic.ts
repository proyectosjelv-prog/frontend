// src/scripts/login-logic.ts
import type { LoginResponse } from '../interfaces/auth.types';

const API_URL = import.meta.env.PUBLIC_API_URL;
const form = document.getElementById('loginForm') as HTMLFormElement | null;
const msgError = document.getElementById('msg-error');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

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
        localStorage.setItem('jwt_token', result.access_token);
        window.location.href = '/dashboard';
      } else {
        if (msgError) {
          msgError.innerText = (result as any).message || 'Credenciales incorrectas';
          msgError.style.display = 'block';
        }
      }
    } catch (error) {
      console.error(error);
      if (msgError) {
        msgError.innerText = 'Error de conexión con el servidor';
        msgError.style.display = 'block';
      }
    }
  });
}