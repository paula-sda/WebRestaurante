import { Component, signal, computed, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

import { DrinkCard } from '../../components/drink-card/drink-card';
import { FALLBACK_DRINKS } from '../../data/fallback-drinks';
import { Drink } from '../../models/drink';
import { DrinkService } from '../../services/drink';

@Component({
  selector: 'app-menu',
  imports: [DrinkCard],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  private drinkService = inject(DrinkService);

  drinks = signal<Drink[]>([]);
  selectedType = signal('all');
  minPrice = signal(5);
  maxPrice = signal(8);
  loading = signal(true);
  error=signal('');

  filteredDrinks = computed(() => {
    return this.drinks().filter((drink) => {
      const matchesType =
        this.selectedType() === 'all' || drink.strAlcoholic === this.selectedType();
      const matchesPrice = drink.price >= this.minPrice() && drink.price <= this.maxPrice();
      return matchesType && matchesPrice;
    });
  });

  constructor() {
    console.log('Menu creado');
    this.getDrinks();
  }

  async getDrinks() {
    console.log('Obteniendo drinks...');
    this.loading.set(true);
    this.error.set('');
    try {
      const drinks = await firstValueFrom(
        this.drinkService.getDrinks().pipe(timeout({first:10000})), 
      );

      this.drinks.set(drinks);
      console.log('Todas las bebidas:', this.drinks().length);
    } catch (error) {
      console.error('Error al obtener las bebidas:', error);
      this.useFallbackDrinks('No se pudo conectar con la API. Se muestra el menú local.');
    } finally {
      this.loading.set(false);
    }
  }

  private useFallbackDrinks(message: string): void {
    this.drinks.set(FALLBACK_DRINKS);
    this.error.set(message);
  }
}
