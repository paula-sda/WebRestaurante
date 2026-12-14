
import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';
import { LoginModalService } from '../../services/login-modal';

@Component({
    selector: 'app-my-order',
    imports: [DecimalPipe, RouterLink],
    templateUrl: './my-order.html',
    styleUrl: './my-order.css'
})
export class MyOrder {

    orderService = inject(OrderService);
    loginModal = inject(LoginModalService);

    async increaseQuantity(drinkId: string, currentQuantity: number): Promise<void> {
        if (currentQuantity >= 20) {
            return;
        }

        try {
            await this.orderService.changeQuantity(
                drinkId,
                currentQuantity + 1
            );
        } catch (error) {
            console.error('Error al aumentar la cantidad:', error);
        }
    }

    async decreaseQuantity(drinkId: string, currentQuantity: number): Promise<void> {
        if (currentQuantity <= 1) {
            return;
        }

        try {
            await this.orderService.changeQuantity(
                drinkId,
                currentQuantity - 1
            );
        } catch (error) {
            console.error('Error al reducir la cantidad:', error);
        }
    }

    async removeItem(drinkId: string): Promise<void> {
        try {
            await this.orderService.deleteDrink(drinkId);
        } catch (error) {
            console.error('Error al eliminar la bebida:', error);
        }
    }
}
