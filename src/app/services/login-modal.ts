import {Injectable, signal} from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class LoginModalService {
    isOpen = signal(false);
    isLoggedIn = signal(false);
    open() {
        this.isOpen.set(true);
    }
    close() {
        this.isOpen.set(false);
    }
}