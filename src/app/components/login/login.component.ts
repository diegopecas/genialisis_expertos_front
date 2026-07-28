import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  standalone: true,
  imports: [CommonModule, FormsModule],
})
export class LoginComponent implements OnInit {
  public email: string = '';
  public clave: string = '';
  public showPassword: boolean = false;

  public currentYear: number = new Date().getFullYear();

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    sessionStorage.removeItem('usuario');
    sessionStorage.removeItem('token');
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  ingresar(): void {
    if (!this.email || !this.clave) {
      Swal.fire({
        title: 'Campos incompletos',
        text: 'Por favor ingresa tu email y contraseña',
        icon: 'warning',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#2979FF',
      });
      return;
    }

    this.authService.loginExperto({ email: this.email, clave: this.clave }).subscribe({
      next: (response: any) => {
        const body = response.body;
        sessionStorage.setItem('token', body.token);
        sessionStorage.setItem('usuario', JSON.stringify(body.usuario));
        this.router.navigate(['/panel']);
      }
    });
  }
}
