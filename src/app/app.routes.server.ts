import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Login puede pre-renderizarse (no necesita datos del backend)
  {
    path: 'login',
    renderMode: RenderMode.Prerender
  },
  // Dashboard y edit-task dependen de sesión/backend → solo en el browser
  {
    path: 'dashboard',
    renderMode: RenderMode.Client
  },
  {
    path: 'edit-task/:id',
    renderMode: RenderMode.Client
  },
  // Cualquier otra ruta también en el cliente
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
