// src/scripts/register.ts
const form = document.getElementById('registerForm') as HTMLFormElement | null;
const errorDiv = document.getElementById('errorMessage');
const pass1 = document.getElementById('pass1') as HTMLInputElement | null;
const pass2 = document.getElementById('pass2') as HTMLInputElement | null;
const API_URL = import.meta.env.PUBLIC_API_URL;

if (form && pass1 && pass2 && errorDiv) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorDiv.style.display = 'none';

        // 1. Validación de contraseñas
        if (pass1.value !== pass2.value) {
            errorDiv.innerText = "❌ Las contraseñas no coinciden.";
            errorDiv.style.display = 'block';
            return;
        }

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        console.log("Intentando conectar a:", `${API_URL}/auth/register`);
        console.log("Datos a enviar:", {
        username: data.username,
        email: data.email,
        password: data.password 
        });

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: data.username,
                    email: data.email,
                    password: data.password 
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error al registrarse');
            }

            alert('¡Registro exitoso! ' + result.message);
            window.location.href = '/';

        } catch (error) {
            const err = error as Error;
            errorDiv.innerText = err.message;
            errorDiv.style.display = 'block';
        }
    });
}