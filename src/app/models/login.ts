
export interface LoginForm {
    email: string;
    reservationCode: string;
    tableNumber: number;
}

export interface LoginResponse {
    message: string;
    customer: {
        name: string;
        email: string;
        reservationCode?: string;
        tableNumber: number;
    };
}
