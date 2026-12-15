/*Para esta clase me he ayudado de IA*/
/* He utilizado EmailJS para el envio de correos sin necesitar un servido*/

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';


import type { ReservationDraft, ReservationForm } from '../models/reservation';
import { environment } from '../../environments/environment';



@Injectable({
  providedIn: 'root',
})
export class EmailService {
  private readonly apiUrl = `${environment.apiUrl}/reservations`;
  constructor(private http: HttpClient) {}

  getDraft(): Promise<{ draft: ReservationDraft | null }> {
    return firstValueFrom(
      this.http.get<{ draft: ReservationDraft | null }>(`${this.apiUrl}/draft`, {
        withCredentials: true,
      })
    );
  }

  saveDraft(draft: ReservationForm): Promise<unknown> {
    const { date, hour, persons, name, email, phone } = draft;
    return firstValueFrom(
      this.http.put(
        `${this.apiUrl}/draft`,
        { date, hour, persons, name, email, phone },
        { withCredentials: true }
      )
    );
  }

  deleteDraft(): Promise<unknown> {
    return firstValueFrom(
      this.http.delete(`${this.apiUrl}/draft`, { withCredentials: true })
    );
  }

  sendReservationConfirmation(reservation: ReservationForm): Promise<unknown> {
      return firstValueFrom(
        this.http.post(this.apiUrl, reservation, { withCredentials: true })
      );
    }
  }

