import { Component, signal, inject } from '@angular/core';
import { Drink } from '../../models/drink';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FALLBACK_DRINKS } from '../../data/fallback-drinks';
import { DrinkService } from '../../services/drink';

@Component({
  selector: 'app-detail',
  imports: [RouterLink],
  templateUrl: './detail.html',
  styleUrl: './detail.css',
})
export class Detail {
  private drinkService = inject(DrinkService);
  private Activatedroute = inject(ActivatedRoute);

  drink = signal<Drink | null>(null);
  ingredients = signal<{ name: string; image: string }[]>([]);

  usePlaceholderImage(event: Event): void {
    const image = event.target;
    if (image instanceof HTMLImageElement && !image.src.endsWith('/images/img2.jpg')) {
      image.src = '/images/img2.jpg';
    }
  }

  constructor() {
    this.Activatedroute.params.subscribe((params) => {
      const id = params['id'];
      console.log('ID del drink:', id);

      this.drinkService.getDrinks().subscribe({
        next: (drinks) => {
          const selectedDrink = drinks.find(
            (drink) => drink.idDrink === id
          );

          if (selectedDrink) {
            this.setDrink(selectedDrink);
          } else {
            const localDrink = FALLBACK_DRINKS.find(
              (drink) => drink.idDrink === id
            );

            this.setDrink(localDrink);
          }
          },
          error: (error: unknown) => {
          console.error('Error getting drink:', error);

          const localDrink = FALLBACK_DRINKS.find(
            (drink) => drink.idDrink === id
          );

          this.setDrink(localDrink);
        },
      });
    });
  }

  private setDrink(drink: Drink | undefined): void {
    this.drink.set(drink ?? null);
    this.ingredients.set(drink?.ingredients ?? []);

    console.log('Selected drink:', drink);
  }
}


