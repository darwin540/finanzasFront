import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
    title: 'Resumen · Finanzas',
  },
  {
    path: 'ingresos',
    loadComponent: () =>
      import('./pages/ingresos/ingresos-page').then((m) => m.IngresosPage),
    title: 'Ingresos · Finanzas',
  },
  {
    path: 'gastos',
    loadComponent: () =>
      import('./pages/gastos/gastos-page').then((m) => m.GastosPage),
    title: 'Gastos · Finanzas',
  },
  {
    path: 'deudas',
    loadComponent: () =>
      import('./pages/deudas/deudas-page').then((m) => m.DeudasPage),
    title: 'Deudas · Finanzas',
  },
  {
    path: 'deudas/:id',
    loadComponent: () =>
      import('./pages/deudas/deuda-detalle-page').then((m) => m.DeudaDetallePage),
    title: 'Detalle de deuda · Finanzas',
  },
  {
    path: 'categorias',
    loadComponent: () =>
      import('./pages/categorias/categorias-page').then((m) => m.CategoriasPage),
    title: 'Categorías · Finanzas',
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
