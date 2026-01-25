// src/scripts/dashboard-logic.ts
import type { ProfileResponse } from '../../interfaces/auth.types';

// Referencias al DOM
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

// URL dinámica desde el .env
const API_URL = import.meta.env.PUBLIC_API_URL;

// Definición de Menús según roles
const APP_MENU = [
  {
    title: 'Portal General',
    url: '/welcome',
    icon: '🏠',
    // Todos entran
    allowedRoles: ['USER', 'CHICKEN', 'TEAM', 'ADMIN', 'SUPER_ADMIN'],
    style: 'background: #3b82f6; color: white;'
  },
  {
    title: 'Zona de Equipo',
    url: '/team-tools',
    icon: '🐣', // Icono de pollo para el rol Chicken/Team
    // Solo nivel 2 o superior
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
    // Solo Jefes
    allowedRoles: ['ADMIN', 'SUPER_ADMIN'],
    style: 'background: #6366f1; color: white;'
  }
];

const token = localStorage.getItem('jwt_token');

if (!token) {
  window.location.href = '/';
} else {
  loadProfile();
}

// Función para ocultar/mostrar elementos HTML según lista de roles
function applyRolePermissions(userRole: string) {
  const protectedElements = document.querySelectorAll('.role-protected');

  protectedElements.forEach((element) => {
    const el = element as HTMLElement;
    const allowedRoles = el.dataset.allowed?.split(',') || [];

    // Si el rol del usuario está en la lista permitida, se muestra
    if (allowedRoles.includes(userRole)) {
      el.style.display = ''; 
      el.style.removeProperty('display');
      el.classList.remove('role-protected');
    }
  });
}

async function loadProfile() {
  try {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      const data = (await response.json()) as ProfileResponse;
      const user = data.datos_usuario;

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

      // Mostrar zona de peligro solo a ADMIN y SUPER_ADMIN
      if ((user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && adminSection) {
        adminSection.classList.remove('hidden');
      }

    } else {
      throw new Error('Token expirado');
    }
  } catch (error) {
    console.error("Error de sesión:", error);
    localStorage.removeItem('jwt_token');
    window.location.href = '/';
  }
}

// LOGOUT
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('jwt_token');
    window.location.href = '/';
  });
}

// DELETE USER (Solo Admin)
if (deleteBtn && deleteInput) {
  deleteBtn.addEventListener('click', async () => {
    const idToDelete = deleteInput.value;
    if (!idToDelete) return;

    if (!confirm(`¿Estás SEGURO de eliminar al ID ${idToDelete}?`)) return;

    try {
      const response = await fetch(`${API_URL}/auth/delete/${idToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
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