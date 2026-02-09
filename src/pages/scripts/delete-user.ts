// src/pages/scripts/delete-user.ts
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
    const token = cookies.get('token');
    if(!token) return redirect('/login');

    const formData = await request.formData();
    const userId = formData.get('userId');

    // Llamada al Backend para BORRAR
    await fetch(`http://127.0.0.1:3000/auth/delete/${userId}`, {
        method: 'DELETE',
        headers: {
            'Cookie': `token=${token.value}`
        }
    });

    return redirect('/admin/users');
};