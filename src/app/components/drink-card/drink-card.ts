import { Component, input,inject,signal } from '@angular/core';
import { Drink } from '../../models/drink';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';
import {LoginModalService} from '../../services/login-modal';

@Component({
  selector: 'app-drink-card',
  imports: [RouterLink],
  templateUrl: './drink-card.html',
  styleUrl: './drink-card.css',
})
export class DrinkCard {
  drink=input.required<Drink>();

  loginModal = inject(LoginModalService);
  private orderService = inject(OrderService);
  quantity = signal(1);
  isIntiger = Number.isInteger;

  usePlaceholderImage(event: Event): void {
    const image = event.target;
    if (image instanceof HTMLImageElement && !image.src.endsWith('/images/img2.jpg')) {
      image.src = '/images/img2.jpg';
    }
  }

  addToOrder(event: Event): void {
    event.stopPropagation();
    this.orderService.addDrink(this.drink(), this.quantity());
    this.quantity.set(1);
  }

}
