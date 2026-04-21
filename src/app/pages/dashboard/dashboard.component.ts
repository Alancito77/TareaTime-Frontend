import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TaskService, Task } from '../../services/task.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  tasks: Task[] = [];
  isLoading = false;
  errorMsg = '';

  mostrarFiltro = false;
  filtroTexto = '';

  private userId: number | null = null;

  constructor(
    private taskService: TaskService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const raw = localStorage.getItem('user');
    if (raw) {
      try {
        const user = JSON.parse(raw);
        // Ajusta el campo si tu backend devuelve otro nombre (ej: user.userId)
        this.userId = user.id ?? user.userId ?? null;
      } catch {
        this.userId = null;
      }
    }

    if (this.userId === null) {
      this.router.navigate(['/login']);
      return;
    }

    this.cargarTasks();
  }

  cargarTasks(): void {
    if (this.userId === null) return;
    this.isLoading = true;
    this.errorMsg = '';

    this.taskService.getTasks(this.userId).subscribe({
      next: (data: Task[]) => {
        this.tasks = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar tasks:', err);
        this.errorMsg = 'No se pudieron cargar las tareas. Intenta de nuevo.';
        this.isLoading = false;
      }
    });
  }

  get tasksFiltradas(): Task[] {
    if (!this.filtroTexto.trim()) return this.tasks;
    const q = this.filtroTexto.toLowerCase();
    return this.tasks.filter(t =>
      t.title?.toLowerCase().includes(q) ||
      t.professor?.toLowerCase().includes(q)
    );
  }

  toggleFiltro(): void {
    this.mostrarFiltro = !this.mostrarFiltro;
    if (!this.mostrarFiltro) this.filtroTexto = '';
  }

  // AQUI VA EL PUT
  toggleStatus(task: Task): void {
    task.status = task.status === 1 ? 0 : 1;
  }

  editarTask(task: Task): void {
    console.log('Editar task:', task);
  }

  eliminarTask(task: Task): void {
    if (!confirm(`¿Eliminar "${task.title}"?`)) return;
    this.tasks = this.tasks.filter(t => t.id !== task.id);
    // AQUI VA EL ENDPONT DE DELETE
  }

  nuevaTask(): void {
    console.log('Nueva task');
  }

  logout(): void {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  localStorage.clear();
  // this.router.navigate(['/login']);
  this.router.navigateByUrl('/login');
}
}