import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';
import { ExpertosService } from '../../services/expertos.service';
import { EspecialidadesService } from '../../services/especialidades.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule]
})
export class PerfilComponent implements OnInit {

  public usuario: any = null;

  public descripcion = '';
  public tarifaOrientativa: number | null = null;
  public especialidades = [] as any[];
  public seleccionadas = new Set<number>();

  constructor(
    private authService: AuthService,
    private expertosService: ExpertosService,
    private especialidadesService: EspecialidadesService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.usuario = this.authService.getCurrentUser();
    this.obtenerEspecialidades();
    this.cargarPerfil();
  }

  obtenerEspecialidades(): void {
    this.especialidadesService.obtenerTodas().subscribe((response: any) => {
      this.especialidades = (response.body as any[]) || [];
    });
  }

  cargarPerfil(): void {
    this.expertosService.obtenerPorId(this.usuario.experto_id).subscribe((response: any) => {
      const body = response.body as any[];
      if (body && body.length > 0) {
        const experto = body[0];
        this.descripcion = experto.descripcion || '';
        this.tarifaOrientativa = experto.tarifa_orientativa;
        this.seleccionadas = new Set((experto.especialidades || []).map((e: any) => e.id));
      }
    });
  }

  alternarEspecialidad(id: number): void {
    if (this.seleccionadas.has(id)) {
      this.seleccionadas.delete(id);
    } else {
      this.seleccionadas.add(id);
    }
  }

  guardar(): void {
    if (this.seleccionadas.size === 0) {
      Swal.fire({
        title: 'Especialidades',
        text: 'Selecciona al menos una especialidad.',
        icon: 'warning',
        confirmButtonColor: '#2979FF'
      });
      return;
    }

    this.expertosService.actualizarPerfil({
      descripcion: this.descripcion.trim(),
      tarifa_orientativa: this.tarifaOrientativa,
      especialidades: Array.from(this.seleccionadas)
    }).subscribe({
      next: () => {
        Swal.fire({
          title: 'Guardado',
          text: 'Tu perfil fue actualizado.',
          icon: 'success',
          confirmButtonColor: '#2979FF'
        });
        this.router.navigate(['/panel']);
      }
    });
  }
}
