
import { Component, inject, ChangeDetectorRef,signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LoginModalService } from '../../services/login-modal';
import { LoginService } from '../../services/login';
import { LoginForm } from '../../models/login';
import { OrderService } from '../../services/order';

@Component({
    selector: 'app-login-modal',
    imports: [RouterLink, FormsModule],
    templateUrl: './login-modal.html',
    styleUrl: './login-modal.css',
})
export class LoginModal {
    modalService = inject(LoginModalService);
    private loginService = inject(LoginService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private orderService = inject(OrderService);
    

    // Datos del formulario de inicio de sesión
    loginForm: LoginForm = {
        email: '',
        reservationCode: '',
        tableNumber: 1,
    };

    // El usuario solo escribe los seis caracteres del código
    // El prefijo RDM- se añade automáticamente
    reservationCodeSuffix = '';

    // Mensajes de respuesta y estado del formulario
    errorMessage = signal('');
    successMessage = signal('');
    isLoading = signal(false);
    submitted = signal(false);

    // Cierra la ventana de inicio de sesión
    close(): void {
        this.modalService.close();
    }

    // Convierte el código a mayúsculas y elimina caracteres no permitidos
    onCodeChange(value: string): void {
        this.reservationCodeSuffix = value
            .toUpperCase()
            .replace(/[^A-F0-9]/g, '')
            .slice(0, 6);
    }

    // Comprueba que el correo electrónico tenga un formato válido
    get emailError(): string {
        if (!this.loginForm.email.trim()) {
            return 'Introduce tu correo electrónico.';
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(this.loginForm.email.trim())) {
            return 'Introduce un correo electrónico válido.';
        }

        return '';
    }

    // Comprueba que el código tenga seis caracteres válidos
    get codeError(): string {
        if (!this.reservationCodeSuffix) {
            return 'Introduce el código de reserva.';
        }

        if (!/^[A-F0-9]{6}$/.test(this.reservationCodeSuffix)) {
            return 'El código debe contener 6 caracteres hexadecimales.';
        }

        return '';
    }

    // Comprueba que el número de mesa sea un entero entre 1 y 10
    get tableError(): string {
        const table = Number(this.loginForm.tableNumber);

        if (!Number.isInteger(table) || table < 1 || table > 10) {
            return 'Introduce un número de mesa entre 1 y 10.';
        }

        return '';
    }

    // Envía los datos al backend para comprobar la reserva
    
async submitLogin(): Promise<void> {
    this.submitted.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    // Comprueba los campos antes de enviar la petición
    if (this.emailError || this.codeError || this.tableError) {
        this.cdr.markForCheck();
        return;
    }

    this.isLoading.set(true);
    this.loginForm.reservationCode = `RDM-${this.reservationCodeSuffix}`;

    // Actualiza la vista para mostrar el estado de comprobación
    this.cdr.markForCheck();

    try {
        const response = await this.loginService.login(this.loginForm);
        
        // Guardar los datos del cliente para gestionar sus pedidos
        this.modalService.customer.set({
            email: response.customer.email,
            reservationCode: response.customer.reservationCode,
            tableNumber: response.customer.tableNumber
        });

        this.modalService.isLoggedIn.set(true); 

        // Recuperar el pedido abierto del cliente
        await this.orderService.loadActiveOrder();

        this.successMessage.set('¡Acceso correcto! Bienvenido a tu mesa.');

        console.log('Cliente identificado:', response.customer);
        
        this.close();
        await this.router.navigate(['/menu']);

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        this.errorMessage.set(
            'No se ha encontrado una reserva confirmada para hoy con esos datos.'
        );

    } finally {
        this.isLoading.set(false);

        // Fuerza la actualización de la vista al terminar la petición
        this.cdr.markForCheck();
    }
}

}
