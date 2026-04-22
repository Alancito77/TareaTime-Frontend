import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  loginData = {
    email: '',
    password: ''
  };

  showPassword = false;
  isLoading = false;
  errorMsg = '';

  userFocused = false;
  passFocused = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onSubmit(event: Event) {
    event.preventDefault();

    console.log('DATA:', this.loginData); // DEBUG

    if (!this.loginData.email || !this.loginData.password) {
      this.errorMsg = 'Por favor completa todos los campos.';
      return;
    }

    this.isLoading = true;
    this.errorMsg = '';

    this.authService.login(this.loginData).subscribe({
      next: (res) => {
        this.isLoading = false;

        console.log('RESPUESTA BACKEND:', res);

        // guarda lo que regrese tu backend
        localStorage.setItem('user', JSON.stringify(res));

        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading = false;

        console.error('ERROR:', err);

        if (err.status === 401) {
          this.errorMsg = 'Credenciales incorrectas';
        } else {
          this.errorMsg = 'Error en el servidor';
        }
      }
    });
  }
}
