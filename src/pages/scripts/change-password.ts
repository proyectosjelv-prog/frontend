// src/pages/scripts/change-password.ts
const form = document.getElementById('passwordForm') as HTMLFormElement | null;
const API_URL = import.meta.env.PUBLIC_API_URL;
const pass1 = document.getElementById('pass1') as HTMLInputElement | null;
const pass2 = document.getElementById('pass2') as HTMLInputElement | null;
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');

if (form && pass1 && pass2) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (pass1.value !== pass2.value) {
            alert("Las contraseñas no coinciden");
            return;
        }

        // Si no hay token en la URL, asumimos que intenta cambiarlo sin permiso
        if (!token) {
            alert("Enlace inválido o expirado. Solicita un nuevo cambio de contraseña.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/change-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token: token,
                    newPassword: pass1.value
                })
            });

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || 'Error al actualizar');
            }

            alert('Contraseña actualizada. Inicia sesión.');
            window.location.href = '/';

        } catch (error) {
            const err = error as Error;
            alert(err.message);
        }
    });
}