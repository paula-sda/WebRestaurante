import { Component,inject,signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LoginModalService } from '../../services/login-modal';
import { OrderService } from '../../services/order';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  loginModal = inject(LoginModalService);
  private orderService = inject(OrderService);
  showLogoutConfirmation = signal(false);

  openLogin() {
    this.loginModal.open();
  }

  confirmLogout() {
    this.loginModal.isLoggedIn.set(false);
    this.orderService.clearOrder();
    this.showLogoutConfirmation.set(true);
  }
  cancelLogout() {
    this.showLogoutConfirmation.set(false);
  }
}
