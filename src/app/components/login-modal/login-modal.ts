
import { Component, inject } from '@angular/core';
import { LoginModalService } from '../../services/login-modal';
import {RouterLink} from '@angular/router';

@Component({
    selector: 'app-login-modal',
    imports: [RouterLink],
    templateUrl: './login-modal.html',
    styleUrl: './login-modal.css',
})
export class LoginModal {

    modalService = inject(LoginModalService);

    close(): void {
        this.modalService.close();
    }
}
