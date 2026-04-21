import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Task {
  id:          number;
  title:       string;
  description: string;
  professor:   string;
  due_date:    string;   
  due_time:    string;   
  status:      number;   
  user_id:     number;
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private baseUrl = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  getTasks(userId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.baseUrl}/inicio/usuario/${userId}/tareas`);
  }
}