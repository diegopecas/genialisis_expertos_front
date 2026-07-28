import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../services/auth.service';
import { ExpertosService } from '../../services/expertos.service';
import { SolicitudesService } from '../../services/solicitudes.service';
import { CalificacionesService } from '../../services/calificaciones.service';

@Component({
  selector: 'app-panel',
  templateUrl: './panel.component.html',
  styleUrl: './panel.component.scss',
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class PanelComponent implements OnInit, OnDestroy {

  public usuario: any = null;
  public enLinea = false;

  public pendientes = [] as any[];
  public aceptadas = [] as any[];
  public historial = [] as any[];

  // Intervalos de polling y heartbeat (ms)
  private readonly INTERVALO_POLLING = 5000;
  private readonly INTERVALO_SENAL = 30000;

  private pollingId: any = null;
  private senalId: any = null;

  constructor(
    private authService: AuthService,
    private expertosService: ExpertosService,
    private solicitudesService: SolicitudesService,
    private calificacionesService: CalificacionesService
  ) { }

  ngOnInit(): void {
    this.usuario = this.authService.getCurrentUser();
    this.enLinea = this.usuario?.en_linea === 1;

    this.obtenerAceptadas(false);
    this.obtenerHistorial();

    if (this.enLinea) {
      this.iniciarPresencia();
    }
  }

  ngOnDestroy(): void {
    this.detenerPresencia();
  }

  // ------------------- PRESENCIA -------------------

  cambiarEstado(): void {
    if (this.enLinea) {
      this.expertosService.fueraDeLinea().subscribe(() => {
        this.enLinea = false;
        this.actualizarUsuarioEnLinea(0);
        this.detenerPresencia();
        this.pendientes = [];
      });
    } else {
      this.expertosService.ponerseEnLinea().subscribe(() => {
        this.enLinea = true;
        this.actualizarUsuarioEnLinea(1);
        this.iniciarPresencia();
      });
    }
  }

  private actualizarUsuarioEnLinea(valor: number): void {
    if (this.usuario) {
      this.usuario.en_linea = valor;
      sessionStorage.setItem('usuario', JSON.stringify(this.usuario));
    }
  }

  private iniciarPresencia(): void {
    this.obtenerPendientes();

    this.pollingId = setInterval(() => this.obtenerPendientes(), this.INTERVALO_POLLING);
    this.senalId = setInterval(() => {
      this.expertosService.senal().subscribe({ error: () => { } });
    }, this.INTERVALO_SENAL);
  }

  private detenerPresencia(): void {
    if (this.pollingId) { clearInterval(this.pollingId); this.pollingId = null; }
    if (this.senalId) { clearInterval(this.senalId); this.senalId = null; }
  }

  // ------------------- SOLICITUDES -------------------

  obtenerPendientes(): void {
    this.solicitudesService.pendientes(true).subscribe({
      next: (response: any) => {
        const nuevas = (response.body as any[]) || [];

        // Avisar con sonido visual cuando entra una solicitud nueva
        if (nuevas.length > this.pendientes.length) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'info',
            title: 'Tienes una nueva solicitud',
            showConfirmButton: false,
            timer: 3000
          });
        }

        this.pendientes = nuevas;
      },
      error: () => { }
    });
  }

  obtenerAceptadas(silenciosa: boolean): void {
    this.solicitudesService.aceptadas(silenciosa).subscribe({
      next: (response: any) => {
        this.aceptadas = (response.body as any[]) || [];
      },
      error: () => { }
    });
  }

  obtenerHistorial(): void {
    this.solicitudesService.historial().subscribe({
      next: (response: any) => {
        this.historial = (response.body as any[]) || [];
      },
      error: () => { }
    });
  }

  responder(solicitud: any, accion: 'aceptar' | 'rechazar'): void {
    this.solicitudesService.responder({ id: solicitud.id, accion }).subscribe({
      next: () => {
        this.pendientes = this.pendientes.filter(s => s.id !== solicitud.id);
        if (accion === 'aceptar') {
          this.obtenerAceptadas(false);
          Swal.fire({
            title: 'Solicitud aceptada',
            text: 'Ya puedes ver los datos de contacto del cliente.',
            icon: 'success',
            confirmButtonColor: '#2979FF'
          });
        } else {
          this.obtenerHistorial();
        }
      }
    });
  }

  async finalizar(solicitud: any): Promise<void> {
    const result = await Swal.fire({
      title: '¿Finalizar servicio?',
      text: `Se marcará como finalizado el servicio con ${solicitud.cliente_nombres}.`,
      icon: 'question',
      iconColor: '#2979FF',
      showCancelButton: true,
      confirmButtonColor: '#2979FF',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, finalizar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      this.solicitudesService.finalizar(solicitud.id).subscribe({
        next: () => {
          this.obtenerAceptadas(false);
          this.obtenerHistorial();
        }
      });
    }
  }

  // ------------------- CALIFICACIÓN -------------------

  async calificarCliente(solicitud: any): Promise<void> {
    const { value: datos } = await Swal.fire({
      title: `Calificar a ${solicitud.cliente_nombres}`,
      html:
        '<select id="swal-puntaje" class="swal2-select">' +
        '<option value="5">5 - Excelente</option>' +
        '<option value="4">4 - Muy bueno</option>' +
        '<option value="3">3 - Bueno</option>' +
        '<option value="2">2 - Regular</option>' +
        '<option value="1">1 - Malo</option>' +
        '</select>' +
        '<textarea id="swal-comentario" class="swal2-textarea" placeholder="Comentario (opcional)"></textarea>',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Calificar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2979FF',
      preConfirm: () => {
        const puntaje = (document.getElementById('swal-puntaje') as HTMLSelectElement).value;
        const comentario = (document.getElementById('swal-comentario') as HTMLTextAreaElement).value;
        return { puntaje: Number(puntaje), comentario };
      }
    });

    if (datos) {
      this.calificacionesService.crear({
        solicitud_id: solicitud.id,
        puntaje: datos.puntaje,
        comentario: datos.comentario || undefined
      }).subscribe({
        next: () => {
          Swal.fire({
            title: 'Gracias',
            text: 'Tu calificación fue registrada.',
            icon: 'success',
            confirmButtonColor: '#2979FF'
          });
          this.obtenerHistorial();
        }
      });
    }
  }

  abrirWhatsApp(telefono: string): void {
    if (!telefono) { return; }
    const numero = telefono.replace(/\D/g, '');
    window.open(`https://wa.me/57${numero}`, '_blank');
  }

  cerrarSesion(): void {
    if (this.enLinea) {
      this.expertosService.fueraDeLinea().subscribe({
        next: () => this.authService.logout(),
        error: () => this.authService.logout()
      });
    } else {
      this.authService.logout();
    }
  }
}
