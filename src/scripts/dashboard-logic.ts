// src/scripts/dashboard-logic.ts
import type { ProfileResponse } from '../interfaces/auth.types';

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

const APP_MENU = [
  {
    title: 'Ir a la App Principal',
    url: 'http://localhost:4321/app',
    icon: '🚀',
    allowedRoles: ['USER', 'TEAM', 'ADMIN', 'OWNER'], // Todos
    style: 'background: #3b82f6; color: white;'
  },
  {
    title: 'Panel de Ventas',
    url: 'http://localhost:5000/sales',
    icon: '💰',
    allowedRoles: ['TEAM', 'ADMIN', 'OWNER'],
    style: 'background: #10b981; color: white;'
  },
  {
    title: 'Configuración Global',
    url: 'http://localhost:3000/settings',
    icon: '⚙️',
    allowedRoles: ['ADMIN', 'OWNER'],
    style: 'background: #6366f1; color: white;'
  }
];

const token = localStorage.getItem('jwt_token');

if (!token) {
  window.location.href = '/';
} else {
  loadProfile();
}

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
    const response = await fetch('http://localhost:3000/auth/profile', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.ok) {
      const data = (await response.json()) as ProfileResponse;
      const user = data.datos_usuario;

      if (loadingDiv) loadingDiv.style.display = 'none';
      if (contentDiv) contentDiv.classList.remove('hidden');

      if (userDisplay) userDisplay.innerText = user.username;
      if (emailDisplay) emailDisplay.innerText = user.email;
      if (idDisplay) idDisplay.innerText = user.id.toString();

      applyRolePermissions(user.role);

      if (roleBadge) {
        roleBadge.innerText = user.role;
        if (user.role === 'ADMIN' && adminSection) {
  adminSection.classList.remove('hidden');
}

renderMenu(user.role);
      }

      if (user.role === 'ADMIN' && adminSection) {
        adminSection.classList.remove('hidden');
      }

    } else {
      throw new Error('Token inválido o expirado');
    }
  } catch (error) {
    console.error("Error de sesión:", error);
    localStorage.removeItem('jwt_token');
    window.location.href = '/';
  }
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('jwt_token');
    window.location.href = '/';
  });
}

if (deleteBtn && deleteInput) {
  deleteBtn.addEventListener('click', async () => {
    const idToDelete = deleteInput.value;
    if (!idToDelete) return;

    if (!confirm(`¿Estás SEGURO de que quieres eliminar al usuario ${idToDelete}?`)) return;

    try {
      const response = await fetch(`http://localhost:3000/auth/delete/${idToDelete}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const result = await response.json();

      if (deleteMsg) {
        if (response.ok) {
            deleteMsg.innerText = '✅ Usuario eliminado correctamente';
            deleteMsg.style.color = 'green';
            deleteInput.value = '';
        } else {
            deleteMsg.innerText = `❌ Error: ${result.message}`;
            deleteMsg.style.color = '#ef4444'; // Rojo
        }
      }
    } catch (error) {
      console.error(error);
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
    btn.innerHTML = `
      <span style="margin-right: 8px;">${link.icon}</span>
      ${link.title}
    `;

    btn.style.cssText = `
      display: block;
      padding: 1rem;
      border-radius: 8px;
      text-decoration: none;
      font-weight: bold;
      transition: transform 0.2s;
      ${link.style}
    `;

    btn.onmouseover = () => btn.style.opacity = '0.9';
    btn.onmouseout = () => btn.style.opacity = '1';

    appsContainer.appendChild(btn);
  });
}