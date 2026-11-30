
import { Injectable, signal, computed } from '@angular/core';
import { Drink } from '../models/drink';

export interface OrderItem {
    drink: Drink;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {

    items = signal<OrderItem[]>([]);

    totalItems = computed(() =>
        this.items().reduce((total, item) => total + item.quantity, 0)
    );

    totalPrice = computed(() =>
        this.items().reduce(
            (total, item) => total + item.drink.price * item.quantity,
            0
        )
    );

    addDrink(drink: Drink, quantity: number): void {
        const currentItems = this.items();
        const existingItem = currentItems.find(
            item => item.drink.idDrink === drink.idDrink
        );

        if (existingItem) {
            this.items.update(items =>
                items.map(item =>
                    item.drink.idDrink === drink.idDrink
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                )
            );
        } else {
            this.items.update(items => [
                ...items,
                { drink, quantity }
            ]);
        }
    }
    
    clearOrder(): void {
        this.items.set([]);
    }
}
