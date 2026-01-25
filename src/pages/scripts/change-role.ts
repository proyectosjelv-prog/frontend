// src/pages/scripts/change-role.ts
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
    const token = cookies.get('token');
    if(!token) return redirect('/login');

    const formData = await request.formData();
    const userId = formData.get('userId');
    const role = formData.get('role');

    // Llamada Servidor a Servidor (Backend NestJS)
    await fetch(`http://localhost:3000/auth/change-role/${userId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Cookie': `token=${token.value}` // Pasamos la credencial del admin
        },
        body: JSON.stringify({ role })
    });

    // Recargamos la página para ver cambios
    return redirect('/admin/users');
};