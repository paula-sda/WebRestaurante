import {Injectable, signal} from '@angular/core';
import { LoginForm } from '../models/login';

@Injectable({
  providedIn: 'root'
})

export class LoginModalService {
    isOpen = signal(false);
    isLoggedIn = signal(false);
    customer = signal<LoginForm | null>(null);
    open() {
        this.isOpen.set(true);
    }
    close() {
        this.isOpen.set(false);
    }
    logout() {
    this.isLoggedIn.set(false);
    this.customer.set(null);
}
}