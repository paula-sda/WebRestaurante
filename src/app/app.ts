import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import{Header} from './components/header/header';
import{Footer} from './components/footer/footer';
import { LoginModal } from './components/login-modal/login-modal';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, LoginModal],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('WebRestaurante');
}
