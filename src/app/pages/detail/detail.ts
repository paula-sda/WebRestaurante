import { Component, signal, inject } from '@angular/core';
import { Drink } from '../../models/drink';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FALLBACK_DRINKS } from '../../data/fallback-drinks';
import { DrinkService } from '../../services/drink';
import { OrderService } from '../../services/order';
import { LoginModalService } from '../../services/login-modal';

@Component({
  selector: 'app-detail',
  imports: [RouterLink],
  templateUrl: './detail.html',
  styleUrl: './detail.css',
})
export class Detail {
  private drinkService = inject(DrinkService);
  loginModal = inject(LoginModalService);
  private orderService = inject(OrderService);

quantity = signal(1);
  private Activatedroute = inject(ActivatedRoute);

  drink = signal<Drink | null>(null);
  ingredients = signal<{ name: string; image: string }[]>([]);

  usePlaceholderImage(event: Event): void {
    const image = event.target;
    if (image instanceof HTMLImageElement && !image.src.endsWith('/images/img2.jpg')) {
      image.src = '/images/img2.jpg';
    }
  }

  addToOrder(event: Event): void {
    event.stopPropagation();

    const bebida = this.drink();

    if (!bebida || this.quantity() < 1) {
      return;
    }

    this.orderService.addDrink(bebida, this.quantity());
    this.quantity.set(1);
  }
  

  constructor() {
    this.Activatedroute.params.subscribe((params) => {
      const id = params['id'];
      console.log('ID del drink:', id);

      // Fallback drinks have local IDs and are not stored in MongoDB.
      const localDrink = FALLBACK_DRINKS.find((drink) => drink.idDrink === id);
      if (localDrink) {
        this.drink.set(localDrink);
        this.ingredients.set(localDrink.ingredients ?? []);
        return;
      }

      this.drinkService.getDrinkById(id).subscribe({
        next: (drink) => {
          this.drink.set(drink);
          this.ingredients.set(drink.ingredients ?? []);

          console.log('Selected drink:', drink);
        },

        error: (error: unknown) => {
          console.error('Error getting drink:', error);
          this.drink.set(null);
          this.ingredients.set([]);
        },
      });
    });
  }
}
