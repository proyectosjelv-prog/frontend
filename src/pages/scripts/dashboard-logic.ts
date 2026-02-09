// src/pages/scripts/dashboard-logic.ts
import { apiFetch } from '../../lib/api'; // Asegúrate que la ruta sea correcta
import type { ProfileResponse } from '../../interfaces/auth.types';

// Referencias al DOM (Igual que antes)
const emailDisplay = document.getElementById('email-display');
const idDisplay = document.getElementById('id-display');
const roleBadge = document.getElementById('role-badge');
const userDisplay = document.getElementById('username-display');
const adminSection = document.getElementById('admin-section');
const deleteBtn = document.getElementById('btn-delete');
const deleteInput = document.getElementById('delete-id') as HTMLInputElement;
const deleteMsg = document.getElementById('delete-msg');
const contentDiv = document.getElementById('dashboard-content');
const loadingDiv = document.getElementById('loading');
const logoutBtn = document.getElementById('btn-logout');
const appsContainer = document.getElementById('apps-container');

// URL dinámica (apiFetch ya usa esto internamente, pero lo dejamos por si acaso)
const API_URL = import.meta.env.PUBLIC_API_URL;

// Definición de Menús (Igual que antes)
const APP_MENU = [
  {
    title: 'Portal General',
    url: '/welcome',
    icon: '🏠',
    allowedRoles: ['USER', 'CHICKEN', 'TEAM', 'ADMIN', 'SUPER_ADMIN'],
    style: 'background: #3b82f6; color: white;'
  },
  {
    title: 'Zona de Equipo',
    url: '/team-tools',
    icon: '🐣',
    allowedRoles: ['CHICKEN', 'TEAM', 'ADMIN', 'SUPER_ADMIN'],
    style: 'background: #f59e0b; color: white;'
  },
  {
    title: 'Panel de Ventas',
    url: '/sales',
    icon: '💰',
    allowedRoles: ['TEAM', 'ADMIN', 'SUPER_ADMIN'],
    style: 'background: #10b981; color: white;'
  },
  {
    title: 'Configuración Global',
    url: '/settings',
    icon: '⚙️',
    allowedRoles: ['ADMIN', 'SUPER_ADMIN'],
    style: 'background: #6366f1; color: white;'
  }
];

// --- CAMBIO PRINCIPAL: Ya no buscamos token en localStorage ---
// Ejecutamos la carga directamente. Si no hay cookies, apiFetch fallará y redirigirá.
loadProfile();

// Función visual (Igual que antes)
function applyRolePermissions(userRole: string) {
  const protectedElements = document.querySelectorAll('.role-protected');
  protectedElements.forEach((element) => {
    const el = element as HTMLElement;
    const allowedRoles = el.dataset.allowed?.split(',') || [];
    if (allowedRoles.includes(userRole)) {
      el.style.display = ''; 
      el.style.removeProperty('display');
      el.classList.remove('role-protected');
    }
  });
}

async function loadProfile() {
  try {
    // --- CAMBIO: Usamos apiFetch y SIN headers de Authorization ---
    const response = await apiFetch('/auth/profile', { method: 'GET' });

    if (response.ok) {
      const data = (await response.json()) as ProfileResponse;
      const user = data.user || (data as any).datos_usuario; // Ajuste por si cambia el nombre en backend

      // Mostrar contenido
      if (loadingDiv) loadingDiv.style.display = 'none';
      if (contentDiv) contentDiv.classList.remove('hidden');

      // Llenar datos
      if (userDisplay) userDisplay.innerText = user.username;
      if (emailDisplay) emailDisplay.innerText = user.email;
      if (idDisplay) idDisplay.innerText = user.id.toString();
      if (roleBadge) roleBadge.innerText = user.role;

      // Aplicar lógica visual
      applyRolePermissions(user.role);
      renderMenu(user.role);

      if ((user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && adminSection) {
        adminSection.classList.remove('hidden');
      }

    } else {
      throw new Error('Sesión inválida');
    }
  } catch (error) {
    console.error("Error de sesión:", error);
    // Si falla, apiFetch ya suele redirigir, pero por seguridad:
    window.location.href = '/login';
  }
}

// --- CAMBIO: LOGOUT ---
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
        // Avisamos al backend para borrar cookies
        await apiFetch('/auth/logout', { method: 'POST' });
    } catch(e) { console.error(e); }
    // Redirigimos siempre
    window.location.href = '/login';
  });
}

// DELETE USER (Solo Admin)
if (deleteBtn && deleteInput) {
  deleteBtn.addEventListener('click', async () => {
    const idToDelete = deleteInput.value;
    if (!idToDelete) return;
    if (!confirm(`¿Estás SEGURO de eliminar al ID ${idToDelete}?`)) return;

    try {
      // --- CAMBIO: apiFetch sin headers ---
      const response = await apiFetch(`/auth/delete/${idToDelete}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (deleteMsg) {
        if (response.ok) {
            deleteMsg.innerText = '✅ Usuario eliminado';
            deleteMsg.style.color = 'green';
            deleteInput.value = '';
        } else {
            deleteMsg.innerText = `❌ ${result.message}`;
            deleteMsg.style.color = '#ef4444';
        }
      }
    } catch (error) {
      console.error(error);
      if(deleteMsg) deleteMsg.innerText = "Error de conexión";
    }
  });
}

function renderMenu(userRole: string) {
  if (!appsContainer) return;
  appsContainer.innerHTML = '';
  const linksPermitidos = APP_MENU.filter(link => 
    link.allowedRoles.includes(userRole)
  );
  linksPermitidos.forEach(link => {
    const btn = document.createElement('a');
    btn.href = link.url;
    btn.innerHTML = `<span style="margin-right:8px;">${link.icon}</span>${link.title}`;
    btn.style.cssText = `display:block; padding:1rem; border-radius:8px; text-decoration:none; font-weight:bold; transition:transform 0.2s; ${link.style}`;
    btn.onmouseover = () => btn.style.opacity = '0.9';
    btn.onmouseout = () => btn.style.opacity = '1';
    appsContainer.appendChild(btn);
  });
}