// src/pages/scripts/login.ts
import { apiFetch } from '../../lib/api'; // Importamos nuestro helper

    const form = document.getElementById('login-form');
    const errorMsg = document.getElementById('error-msg');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = (document.getElementById('email') as HTMLInputElement).value;
            const password = (document.getElementById('password') as HTMLInputElement).value;

            try {
                // Usamos apiFetch. Al ser credentials: 'include', el navegador
                // guardará automáticamente las cookies que mande el backend.
                const res = await apiFetch('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                if (res.ok) {
                    // Ya tenemos cookie. Redirigimos.
                    window.location.href = '/dashboard';
                } else {
                    const data = await res.json();
                    if (errorMsg) {
                        errorMsg.textContent = data.message || 'Error de credenciales';
                        errorMsg.style.display = 'block';
                    }
                }
            } catch (error) {
                console.error(error);
            }
        });
    }