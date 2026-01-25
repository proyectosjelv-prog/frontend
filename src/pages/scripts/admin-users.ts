// src/scripts/admin-users.ts
import type { User } from '../../interfaces/auth.types';

// 1. Declaramos los tipos globales para window
declare global {
    interface Window {
        updateRole: (id: number, newRole: string) => Promise<void>;
        deleteUser: (id: number) => Promise<void>;
    }
}

const API_URL = import.meta.env.PUBLIC_API_URL;
const tableBody = document.getElementById('table-body');

// 2. Función para cargar usuarios
async function fetchUsers() {
    if (!tableBody) return;
    const token = localStorage.getItem('jwt_token'); 

    if (!token) {
        tableBody.innerHTML = `<tr><td colspan="5" style="color:red; text-align:center;">No hay token de sesión</td></tr>`;
        return;
    }

    try {
        const res = await fetch(`${API_URL}/auth/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if(!res.ok) throw new Error("No autorizado o error de conexión");
        
        const users: User[] = await res.json();
        renderTable(users);

    } catch (error) {
        const err = error as Error;
        tableBody.innerHTML = `<tr><td colspan="5" style="color:red; text-align:center;">Error: ${err.message}</td></tr>`;
    }
}

// 3. Renderizar Tabla
function renderTable(users: User[]) {
    if (!tableBody) return;
    tableBody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.style.borderBottom = '1px solid #eee';
        
        // Nota: Usamos window.updateRole porque el HTML se inyecta como texto
        row.innerHTML = `
            <td style="padding:10px;">${user.id}</td>
            <td style="padding:10px; font-weight:bold;">${user.username}</td>
            <td style="padding:10px; color:#666;">${user.email}</td>
            <td style="padding:10px;">
                <select onchange="window.updateRole(${user.id}, this.value)" style="padding:5px; border-radius:4px; border:1px solid #ddd;">
                    <option value="USER" ${user.role === 'USER' ? 'selected' : ''}>USER</option>
                    <option value="CHICKEN" ${user.role === 'CHICKEN' ? 'selected' : ''}>CHICKEN</option>
                    <option value="TEAM" ${user.role === 'TEAM' ? 'selected' : ''}>TEAM</option>
                    <option value="ADMIN" ${user.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
                    <option value="SUPER_ADMIN" ${user.role === 'SUPER_ADMIN' ? 'selected' : ''}>SUPER ADMIN</option>
                </select>
            </td>
            <td style="padding:10px;">
                <button onclick="window.deleteUser(${user.id})" style="background:#fee2e2; color:#b91c1c; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Eliminar</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// 4. Asignar funciones globales
window.updateRole = async (id: number, newRole: string) => {
    const token = localStorage.getItem('jwt_token');
    if(!confirm(`¿Cambiar rol de usuario ${id} a ${newRole}?`)) {
        fetchUsers(); // Revertir visualmente
        return;
    }
    
    try {
        const res = await fetch(`${API_URL}/auth/change-role/${id}`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}` 
            },
            body: JSON.stringify({ role: newRole })
        });
        
        if(res.ok) alert("Rol actualizado");
        else alert("Error al actualizar");
        
    } catch(e) { console.error(e); }
};

window.deleteUser = async (id: number) => {
    const token = localStorage.getItem('jwt_token');
    if(!confirm("¿Eliminar usuario permanentemente?")) return;
    try {
        const res = await fetch(`${API_URL}/auth/delete/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        if(res.ok) {
            alert("Usuario eliminado");
            fetchUsers(); 
        }
    } catch(e) { console.error(e); }
};

// Iniciar
fetchUsers();