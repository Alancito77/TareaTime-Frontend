import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Task {
  id:          number;
  title:       string;
  description: string;
  professor:   string;
  dueDate:     string;
  dueTime:     string;
  status:      number;
  userId:      number;
  createdAt?:  string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private baseUrl = 'http://3.21.129.8:8080';

  constructor(private http: HttpClient) {}

  // OBTENER TAREAS (Ya lo tenías, apunta al UserController)
  getTasks(userId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.baseUrl}/inicio/usuario/${userId}/tareas`);
  }

  // ELIMINAR TAREA (Nuevo, apunta al TaskController)
  deleteTask(id: number): Observable<void> {
    // La URL final será: http://localhost:8080/tasks/5
    return this.http.delete<void>(`${this.baseUrl}/tasks/${id}`);
  }
 // 3. Actualizar tarea (PUT)
  updateTask(id: number, taskData: Partial<Task>): Observable<Task> {
    return this.http.put<Task>(`${this.baseUrl}/tasks/${id}`, taskData);
  }

  // 4. Obtener una sola tarea
  getTaskById(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.baseUrl}/tasks/${id}`);
  }
}
