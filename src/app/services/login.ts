import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../environments/environment';
import { LoginForm, LoginResponse } from '../models/login';

@Injectable({
    providedIn: 'root'
})
export class LoginService {
    private http = inject(HttpClient);

    private readonly apiUrl = `${environment.apiUrl}/reservations/login`;

    login(data: LoginForm): Promise<LoginResponse> {
        return firstValueFrom(
            this.http.post<LoginResponse>(
                this.apiUrl,
                {
                    email: data.email,
                    reservationCode: data.reservationCode,
                    tableNumber: data.tableNumber
                },
                { withCredentials: true }
            )
        );
    }
}
