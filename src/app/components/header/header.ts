import { Component,inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LoginModalService } from '../../services/login-modal';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private loginModal = inject(LoginModalService);
  openLogin() {
    this.loginModal.open();
  }
}
