import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskService, Task } from '../../services/task.service';

@Component({
  selector: 'app-edit-task',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-task.component.html',
  styleUrls: ['./edit-task.component.css']
})
export class EditTaskComponent implements OnInit {

  taskId!: number;
  isLoading = true;

  taskData: Partial<Task> = {
    title: '',
    description: '',
    professor: '',
    dueDate: '',
    dueTime: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    console.log('%c[EditTask] CONSTRUCTOR — plataforma:', 'color:blue;font-weight:bold', isPlatformBrowser(this.platformId) ? 'BROWSER' : 'SSR/Node');
  }

  ngOnInit(): void {
    const plataforma = isPlatformBrowser(this.platformId) ? 'BROWSER' : 'SSR/Node';
    console.log(`%c[EditTask] ngOnInit — plataforma: ${plataforma}`, 'color:blue;font-weight:bold');

    if (!isPlatformBrowser(this.platformId)) {
      console.log('%c[EditTask] SSR detectado — saltando carga de datos', 'color:orange');
      return;
    }

    this.taskId = Number(this.route.snapshot.paramMap.get('id'));
    console.log('%c[EditTask] taskId leído de la URL:', 'color:blue', this.taskId);

    if (!this.taskId) {
      console.warn('[EditTask] taskId inválido — redirigiendo al dashboard');
      this.isLoading = false;
      this.goBack();
      return;
    }

    console.log(`%c[EditTask] Llamando GET /tasks/${this.taskId}`, 'color:blue');
    this.taskService.getTaskById(this.taskId).subscribe({
      next: (task: any) => {
        console.log('%c[EditTask] ✅ Respuesta del backend:', 'color:green;font-weight:bold', JSON.stringify(task, null, 2));

        this.taskData = {
          title:       task.title       || '',
          description: task.description || '',
          professor:   task.professor   || '',
          dueDate:     this.toDateString(task.dueDate),
          dueTime:     this.toTimeString(task.dueTime),
        };

        console.log('%c[EditTask] taskData asignado:', 'color:green', JSON.stringify(this.taskData, null, 2));
        console.log('%c[EditTask] isLoading → false — el formulario debería mostrarse ahora', 'color:green;font-weight:bold');
        this.isLoading = false;
        this.cdr.detectChanges(); // Forzar actualización de la vista
      },
      error: (err: any) => {
        console.error('%c[EditTask] ❌ Error HTTP:', 'color:red;font-weight:bold', err.status, err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
        alert('No se pudo cargar la tarea. Ver consola para detalles.');
        this.goBack();
      }
    });
  }

  /** Convierte [2026, 4, 21] o "2026-04-21" → "2026-04-21" */
  private toDateString(value: any): string {
    if (!value) return '';
    if (Array.isArray(value)) {
      const [y, m, d] = value;
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return String(value).substring(0, 10);
  }

  /** Convierte [22, 30, 0] o "22:30:00" → "22:30" */
  private toTimeString(value: any): string {
    if (!value) return '';
    if (Array.isArray(value)) {
      const [h, m] = value;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    return String(value).substring(0, 5);
  }

  guardarCambios(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    console.log('%c[EditTask] Guardando cambios:', 'color:blue', JSON.stringify(this.taskData));
    this.taskService.updateTask(this.taskId, this.taskData).subscribe({
      next: () => {
        alert('Tarea actualizada correctamente');
        this.goBack();
      },
      error: (err: any) => {
        console.error('[EditTask] Error al actualizar:', err);
        alert('Hubo un error al guardar los cambios.');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
