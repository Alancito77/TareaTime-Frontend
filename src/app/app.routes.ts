import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
// ¡Esta es la línea que falta o está mal escrita!
import { EditTaskComponent } from './pages/edit-task/edit-task.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'edit-task/:id', component: EditTaskComponent },
  { path: '**', redirectTo: 'login' }
];
