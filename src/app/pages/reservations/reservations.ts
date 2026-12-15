import { Component ,signal, inject} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EmailService } from '../../services/email';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatButtonModule} from '@angular/material/button';
import {form, FormField,email,minLength,pattern,required} from '@angular/forms/signals';
import type { ReservationDraft, ReservationForm } from '../../models/reservation';
import { RESERVATION_HOURS, PERSON_NUMBER } from '../../data/reservation-options';


@Component({
  selector: 'app-reservations',
  imports: [MatTooltipModule, MatButtonModule, FormField],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css',
})

export class Reservations {

  private route = inject(ActivatedRoute);
  private emailService = inject(EmailService);

  horasReserva = RESERVATION_HOURS;
  opcionesPersonas = PERSON_NUMBER;

  reserva=signal<ReservationForm>({
    date:this.fechaActual(),
    hour: '20:00',
    persons:'2',
    name: '',
    email: '',
    phone: '',
  });

  reservaForm = form(this.reserva, (path) => { 
    required(path.date);
    required(path.hour);
    required(path.persons);
    required(path.name);
    minLength(path.name,2);
    required(path.email);
    email(path.email);
    required(path.phone);
    pattern(path.phone, /^[0-9+() -]{9,16}$/);
  });
  

  error='';
  confirmed = false;
  sent = false;
  minDate = this.fechaActual();
  pendingDraft = signal<ReservationDraft | null>(null);
  showDraftPrompt = signal(false);
  confirmedReservation = signal<ReservationForm | null>(null);
  draftSaveStatus = signal('');

  private draftSaveTimer?: ReturnType<typeof setTimeout>;
  private draftSaveInFlight: Promise<void> = Promise.resolve();

   constructor(){
    this.reserva.update((datos)=>({
      ...datos,
      date:
        this.route.snapshot.queryParamMap.get('fecha') || this.fechaActual(),
      hour:
        this.route.snapshot.queryParamMap.get('hora') || '20:00',
      persons: this.route.snapshot.queryParamMap.get('personas') || '2',

    }));

    void this.loadDraft();
   }

   private async loadDraft(): Promise<void> {
    try {
      const { draft } = await this.emailService.getDraft();
      if (draft) {
        this.pendingDraft.set(draft);
        this.showDraftPrompt.set(true);
      }
    } catch (error) {
      console.error('No se pudo recuperar el borrador de reserva:', error);
    }
   }

   recuperarBorrador(): void {
    const draft = this.pendingDraft();
    if (!draft) return;

    this.reserva.set({
      date: draft.date ?? this.reserva().date,
      hour: draft.hour ?? this.reserva().hour,
      persons: String(draft.persons ?? this.reserva().persons),
      name: draft.name ?? '',
      email: draft.email ?? '',
      phone: draft.phone ?? '',
    });
    this.pendingDraft.set(null);
    this.showDraftPrompt.set(false);
   }

   async descartarBorrador(): Promise<void> {
    this.clearDraftSaveTimer();
    try {
      await this.draftSaveInFlight;
      await this.emailService.deleteDraft();
      this.pendingDraft.set(null);
      this.showDraftPrompt.set(false);
      this.reserva.set(this.formularioInicial());
      this.confirmedReservation.set(null);
      this.confirmed = false;
      this.error = '';
      this.draftSaveStatus.set('');
    } catch (error) {
      console.error('No se pudo descartar el borrador de reserva:', error);
      this.error = 'No se pudo descartar el borrador. Inténtalo de nuevo.';
    }
   }

   onDraftChanged(): void {
    // Empezar a editar el formulario significa continuar con estos datos,
    // así que se descarta la oferta del borrador anterior y se guarda lo actual.
    if (this.showDraftPrompt()) {
      this.showDraftPrompt.set(false);
      this.pendingDraft.set(null);
    }
    this.clearDraftSaveTimer();

    const draft = { ...this.reserva() };
    this.draftSaveStatus.set('');
    this.draftSaveTimer = setTimeout(() => {
      this.draftSaveStatus.set('Guardando borrador…');
      this.draftSaveInFlight = this.draftSaveInFlight
        .catch(() => undefined)
        .then(() => this.emailService.saveDraft(draft))
        .then(() => {
          this.draftSaveStatus.set('Borrador guardado');
        })
        .catch((error) => {
          console.error('No se pudo guardar el borrador de reserva:', error);
          this.draftSaveStatus.set('No se pudo guardar el borrador.');
        });
    }, 500);
   }

   private clearDraftSaveTimer(): void {
    if (this.draftSaveTimer) {
      clearTimeout(this.draftSaveTimer);
      this.draftSaveTimer = undefined;
    }
   }

   private formularioInicial(): ReservationForm {
    return {
      date: this.route.snapshot.queryParamMap.get('fecha') || this.fechaActual(),
      hour: this.route.snapshot.queryParamMap.get('hora') || '20:00',
      persons: this.route.snapshot.queryParamMap.get('personas') || '2',
      name: '',
      email: '',
      phone: '',
    };
   }

   get fechaInvalida(): boolean{
    const fecha = this.reserva().date;
    return fecha !==''&& fecha<this.minDate;
   }

   fechaActual(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth()+1).padStart(2,'0');
    const day = String(today.getDate()).padStart(2,'0');

    return `${year}-${month}-${day}`;

   }

   async confirmarReserva(): Promise<void>{
    this.error = '';
    this.confirmed= false;

    const data = this.reserva();

    if(data.date < this.minDate){
      this.error='La fecha de la reserva no puede ser anterior a hoy.';
      return;
    }

    if(this.reservaForm().invalid()){
      this.error='Revisa los datos introducidos antes de confirmar la reserva.';
      return;
    }

    if(data.date=== '2027-01-01' && data.hour ==='20:30'){
      this.error='Lo sentimos, no hay disponibilidad para esa fecha y hora.';
      return;
    }

    this.sent = true;
    try {
      this.clearDraftSaveTimer();
      await this.draftSaveInFlight;
      await this.emailService.sendReservationConfirmation(data);
      this.confirmed = true;
      this.confirmedReservation.set(data);
      this.pendingDraft.set(null);
      this.showDraftPrompt.set(false);
      this.draftSaveStatus.set('');
      this.reserva.set(this.formularioInicial());
    } catch (error) {
      console.error('No se pudo enviar la solicitud de la reserva:', error);
      this.error = 'No se pudo enviar la solicitud de la reserva. Inténtalo de nuevo más tarde.';
      this.onDraftChanged();
    } finally {
      this.sent = false;
    }
   }
}
