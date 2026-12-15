
import { Injectable, signal, computed } from '@angular/core';
import { Drink } from '../models/drink';

import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { OrderAccess, OrderResponse } from '../models/order';

import { LoginModalService } from './login-modal';

export interface OrderItem {
    drink: Drink;
    quantity: number;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {
    items = signal<OrderItem[]>([]);


    private http = inject(HttpClient);
    private loginModal = inject(LoginModalService);

    private readonly apiUrl = `${environment.apiUrl}/orders`;

    // Adaptar el pedido recibido del backend al formato del carrito
    private updateLocalOrder(order: OrderResponse['order']): void {
        if (!order) {
            this.items.set([]);
            return;
        }

        this.items.set(
            order.items.map(item => ({
                drink: {
                    idDrink: item.drinkId,
                    strDrink: item.name,
                    price: item.unitPrice,
                    strAlcoholic: '',
                    strDrinkThumb: '',
                    ingredients: []
                },
                quantity: item.quantity
            }))
        );
    }

        async loadActiveOrder(): Promise<void> {
        const customer = this.loginModal.customer();

        if (!customer) {
            return;
        }

        const response = await this.getActiveOrder(customer);
        this.updateLocalOrder(response.order);
    }


    // Consultar el pedido abierto del cliente
    getActiveOrder(access: OrderAccess): Promise<OrderResponse> {
        return firstValueFrom(
            this.http.get<OrderResponse>(`${this.apiUrl}/active`, {
                params: {
                    email: access.email,
                    reservationCode: access.reservationCode,
                    tableNumber: access.tableNumber
                },
                withCredentials: true
            })
        );
    }

    // Añadir una bebida al pedido
    addDrinkToBackend(
        access: OrderAccess,
        drinkId: string,
        quantity: number
    ): Promise<OrderResponse> {
        return firstValueFrom(
            this.http.post<OrderResponse>(
                `${this.apiUrl}/items`,
                { ...access, drinkId, quantity },
                { withCredentials: true }
            )
        );
    }

    // Modificar la cantidad de una bebida
    updateDrinkQuantity(
        access: OrderAccess,
        drinkId: string,
        quantity: number
    ): Promise<OrderResponse> {
        return firstValueFrom(
            this.http.patch<OrderResponse>(
                `${this.apiUrl}/items/${drinkId}`,
                {
                    ...access,
                    quantity
                },
                { withCredentials: true }
            )
        );
    }

    // Eliminar una bebida del pedido
    removeDrink(
        access: OrderAccess,
        drinkId: string
    ): Promise<OrderResponse> {
        return firstValueFrom(
            this.http.request<OrderResponse>(
                'DELETE',
                `${this.apiUrl}/items/${drinkId}`,
                {
                    body: access,
                    withCredentials: true
                }
            )
        );
    }


        // Cambiar la cantidad de una bebida
    async changeQuantity(drinkId: string, quantity: number): Promise<void> {
        const customer = this.loginModal.customer();

        if (!customer) {
            return;
        }

        try {
            const response = await this.updateDrinkQuantity(
                customer,
                drinkId,
                quantity
            );

            this.updateLocalOrder(response.order);

        } catch (error) {
            console.error('Error al modificar la cantidad:', error);
            throw error;
        }
    }

    // Eliminar una bebida del pedido
    async deleteDrink(drinkId: string): Promise<void> {
        const customer = this.loginModal.customer();

        if (!customer) {
            return;
        }

        try {
            const response = await this.removeDrink(
                customer,
                drinkId
            );

            this.updateLocalOrder(response.order);

        } catch (error) {
            console.error('Error al eliminar la bebida:', error);
            throw error;
        }
    }



    totalItems = computed(() =>
        this.items().reduce((total, item) => total + item.quantity, 0)
    );

    totalPrice = computed(() =>
        this.items().reduce(
            (total, item) => total + item.drink.price * item.quantity,
            0
        )
    );

    
    async addDrink(drink: Drink, quantity: number): Promise<void> {
        const customer = this.loginModal.customer();

        if (!customer) {
            return;
        }

        try {
            const response = await this.addDrinkToBackend(
                customer,
                drink.idDrink,
                quantity
            );

            this.updateLocalOrder(response.order);

        } catch (error) {
            console.error('Error al añadir la bebida al pedido:', error);
            throw error;
        }
    }

    
    clearOrder(): void {
        this.items.set([]);
    }
}
