
export interface OrderAccess {
    email: string;
    reservationCode: string;
    tableNumber: number;
}

export interface OrderResponse {
    message?: string;
    order: {
        orderNumber: string;
        reservationCode: string;
        tableNumber: number;
        items: {
            drinkId: string;
            name: string;
            quantity: number;
            unitPrice: number;
            subtotal: number;
        }[];
        total: number;
        status: 'open' | 'closed' | 'cancelled';
        paymentStatus: 'unpaid' | 'paid';
    } | null;
}
