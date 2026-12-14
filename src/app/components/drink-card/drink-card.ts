
import { Component, input, inject, signal } from '@angular/core';
import { Drink } from '../../models/drink';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';
import { LoginModalService } from '../../services/login-modal';

@Component({
  selector: 'app-drink-card',
  imports: [RouterLink],
  templateUrl: './drink-card.html',
  styleUrl: './drink-card.css',
})
export class DrinkCard {
  drink = input.required<Drink>();

  loginModal = inject(LoginModalService);
  private orderService = inject(OrderService);

  quantity = signal(1);
  isIntiger = Number.isInteger;

  // Mensaje que se mostrará al usuario
  feedback = signal('');
  feedbackType = signal<'success' | 'error' | ''>('');

  usePlaceholderImage(event: Event): void {
    const image = event.target;

    if (image instanceof HTMLImageElement && !image.src.endsWith('/images/img2.jpg')) {
      image.src = '/images/img2.jpg';
    }
  }

  async addToOrder(event: Event): Promise<void> {
    event.stopPropagation();

    const quantity = this.quantity();

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      this.feedback.set('Please enter a quantity between 1 and 20.');
      this.feedbackType.set('error');
      return;
    }

    try {
      this.feedback.set('');

      await this.orderService.addDrink(
        this.drink(),
        quantity
      );

      this.feedback.set('Added to your order!');
      this.feedbackType.set('success');

      this.quantity.set(1);

    } catch (error) {
      console.error('No se ha podido añadir la bebida:', error);

      this.feedback.set('Could not add the drink. Please try again.');
      this.feedbackType.set('error');
    }
  }
}
