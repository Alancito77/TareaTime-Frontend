import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core'; // <-- Se agregó Inject y PLATFORM_ID
import { CommonModule, isPlatformBrowser } from '@angular/common'; // <-- Se agregó isPlatformBrowser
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
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object // <-- Se inyectó para saber si estamos en el navegador
  ) {}

  ngOnInit(): void {
    // 1. Envolvemos la lectura del localStorage
    if (isPlatformBrowser(this.platformId)) {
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

  eliminarTask(task: Task): void {
    // 1. Confirmación de seguridad
    if (!confirm(`¿Eliminar "${task.title}"?`)) return;

    // 2. Llamada al backend
    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        // 3. Si el backend responde OK (status 204), lo quitamos visualmente de la tabla/lista
        this.tasks = this.tasks.filter(t => t.id !== task.id);
        console.log('Tarea eliminada correctamente del servidor');
      },
      error: (err) => {
        // 4. Si el backend falla, le avisamos al usuario y NO lo quitamos de la vista
        console.error('Error al eliminar la tarea', err);
        alert('Hubo un error al intentar eliminar la tarea en el servidor.');
      }
    });
  }

  nuevaTask(): void {
    console.log('Nueva task');
  }

  editarTask(task: Task): void {
      // Esto te enviará a la URL: http://localhost:4200/edit-task/5
      this.router.navigate(['/edit-task', task.id]);
    }

  logout(): void {
    // 2. Envolvemos el borrado del localStorage
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.clear();
    }

    // La redirección queda afuera porque Angular sí puede manejar el router en el servidor
    this.router.navigateByUrl('/login');
  }
}
