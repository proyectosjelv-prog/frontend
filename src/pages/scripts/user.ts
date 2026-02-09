// src/pages/scripts/user.ts
import { apiFetch } from '../../lib/api';

    const toggle = document.getElementById('reg-toggle') as HTMLInputElement;
    const label = document.getElementById('status-label');

    toggle?.addEventListener('change', async () => {
        const newState = toggle.checked;
        
        // Optimistic UI update
        if(label) label.innerText = newState ? '...' : '...';

        try {
            const res = await apiFetch('/auth/admin/toggle-registration', {
                method: 'POST',
                body: JSON.stringify({ enable: newState })
            });

            if (res.ok) {
                if(label) label.innerText = newState ? 'ABIERTO' : 'CERRADO';
                alert(`Registro ${newState ? 'Habilitado' : 'Deshabilitado'}`);
            } else {
                // Revertir si falla
                toggle.checked = !newState;
                alert("Error al cambiar configuración");
            }
        } catch (e) {
            toggle.checked = !newState;
            alert("Error de conexión");
        }
    });