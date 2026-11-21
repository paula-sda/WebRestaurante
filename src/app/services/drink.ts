import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Drink } from '../models/drink';

@Injectable({
  providedIn: 'root',
})
export class DrinkService {
    private apiUrl = 'http://localhost:3000/api/drinks';

  constructor(private http: HttpClient) {}
  getDrinks(): Observable<Drink[]> {
    return this.http.get<Drink[]>(this.apiUrl);
  }
  getDrinkById(id: string): Observable<Drink> {
    return this.http.get<Drink>(`${this.apiUrl}/${id}`);
  }

}