/*Para esta clase me he ayudado de IA*/
/* He utilizado EmailJS para el envio de correos sin necesitar un servido*/

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';


import type { ReservationEmail, ReservationForm } from '../models/reservation';
import { environment } from '../../environments/environment';



@Injectable({
  providedIn: 'root',
})
export class EmailService {
  private readonly apiUrl = `${environment.apiUrl}/reservations`;
  constructor(private http: HttpClient) {}

  sendReservationConfirmation(reservation: ReservationForm): Promise<unknown> {
      return firstValueFrom(
        this.http.post(this.apiUrl, reservation)
      );
    }
  }

