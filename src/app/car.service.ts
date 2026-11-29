import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  price: number;
  fuel: string;
  transmission: string;
  location: string;
  imageUrl: string;
  description?: string;
  tag?: string;
  isDealer?: boolean;
}

export type CarDraft = Omit<Car, 'id' | 'tag'>;

export interface AuthResult {
  token: string;
  email: string;
  displayName: string;
  accountType: 'private' | 'dealer';
  dealerName: string | null;
  dealerPlan: string | null;
  listingLimit: number;
}

export interface DealerPlan {
  code: string;
  name: string;
  monthlyPrice: number;
  listingLimit: number;
  description: string;
}

export interface DealerDashboard {
  dealerName: string;
  plan: string;
  listingLimit: number;
  activeListings: number;
  listings: Car[];
}

const API_URL = 'http://localhost:5080/api';

export const CAR_MAKES = [
  'Abarth', 'Acura', 'Aiways', 'Alfa Romeo', 'Alpine', 'Aston Martin', 'Audi',
  'Bentley', 'BMW', 'BYD', 'Cadillac', 'Chevrolet', 'Chrysler', 'Citroën',
  'Cupra', 'Dacia', 'Daewoo', 'Daihatsu', 'Dodge', 'DS Automobiles', 'Ferrari',
  'Fiat', 'Ford', 'Genesis', 'Honda', 'Hyundai', 'Infiniti', 'Isuzu', 'Jaguar',
  'Jeep', 'Kia', 'Lancia', 'Land Rover', 'Lexus', 'Lotus', 'Maserati', 'Mazda',
  'McLaren', 'Mercedes-Benz', 'MG', 'MINI', 'Mitsubishi', 'Nissan', 'Opel',
  'Peugeot', 'Polestar', 'Pontiac', 'Porsche', 'RAM', 'Renault', 'Rolls-Royce',
  'Saab', 'SEAT', 'Škoda', 'Smart', 'Subaru', 'Suzuki', 'Tesla', 'Toyota',
  'Volkswagen', 'Volvo',
];

export const DEMO_CARS: Car[] = [
  { id: 'demo-golf', make: 'Volkswagen', model: 'Golf 1.5 eTSI Style', year: 2023, mileage: 28400, price: 28950, fuel: 'Mild hybrid', transmission: 'Automaat', location: 'Antwerpen', imageUrl: '/car-placeholder.svg', description: 'Een comfortabele Golf in uitstekende staat, met onderhoudshistoriek en een panoramisch dak.', tag: 'Populair' },
  { id: 'demo-audi', make: 'Audi', model: 'A4 Avant 40 TDI quattro', year: 2022, mileage: 41900, price: 35900, fuel: 'Diesel', transmission: 'Automaat', location: 'Gent', imageUrl: '/car-placeholder.svg', description: 'Ruime en elegante Avant met quattro-aandrijving. Klaar voor lange ritten.', tag: 'Net binnen' },
  { id: 'demo-skoda', make: 'Škoda', model: 'Enyaq iV 80 Sportline', year: 2023, mileage: 19200, price: 41900, fuel: 'Elektrisch', transmission: 'Automaat', location: 'Leuven', imageUrl: '/car-placeholder.svg', description: 'Volledig elektrische SUV met een royale actieradius en een sportieve uitrusting.', tag: 'Elektrisch' },
  { id: 'demo-seat', make: 'SEAT', model: 'Leon Sportstourer FR', year: 2021, mileage: 53700, price: 22950, fuel: 'Benzine', transmission: 'Manueel', location: 'Brugge', imageUrl: '/car-placeholder.svg', description: 'Sportieve en praktische Leon met een fijne handgeschakelde versnellingsbak.', tag: 'Goede deal' },
  { id: 'demo-cupra', make: 'CUPRA', model: 'Formentor 1.5 TSI', year: 2022, mileage: 32750, price: 31450, fuel: 'Benzine', transmission: 'Automaat', location: 'Hasselt', imageUrl: '/car-placeholder.svg', description: 'Een eigenzinnige crossover met veel karakter en een complete uitrusting.', tag: 'Favoriet' },
  { id: 'demo-porsche', make: 'Porsche', model: 'Macan 2.0 PDK', year: 2021, mileage: 46800, price: 57900, fuel: 'Benzine', transmission: 'Automaat', location: 'Mechelen', imageUrl: '/car-placeholder.svg', description: 'Sportieve SUV met een verzorgd interieur en volledige onderhoudshistoriek.', tag: 'Bijzonder' },
];

@Injectable({ providedIn: 'root' })
export class CarService {
  constructor(private readonly http: HttpClient) {}

  getCars(): Observable<Car[]> {
    return this.http.get<Car[]>(`${API_URL}/cars`).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  authenticate(
    mode: 'login' | 'register',
    email: string,
    password: string,
    displayName: string,
    accountType: 'private' | 'dealer',
    dealerName: string,
    vatNumber: string,
    dealerPlan: string,
  ): Observable<AuthResult> {
    const path = mode === 'login' ? 'login' : 'register';
    return this.http.post<AuthResult>(`${API_URL}/auth/${path}`, {
      email, password, displayName, accountType, dealerName, vatNumber, dealerPlan,
    }).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  getDealerPlans(): Observable<DealerPlan[]> {
    return this.http.get<DealerPlan[]>(`${API_URL}/dealers/plans`).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  getDealerDashboard(): Observable<DealerDashboard> {
    return this.http.get<DealerDashboard>(`${API_URL}/dealers/me`, { headers: this.authHeaders() }).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  getMyCars(): Observable<Car[]> {
    return this.http.get<Car[]>(`${API_URL}/cars/mine`, { headers: this.authHeaders() }).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  deleteCar(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/cars/${id}`, { headers: this.authHeaders() }).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  createCar(draft: CarDraft): Observable<Car> {
    return this.http.post<Car>(`${API_URL}/cars`, draft, { headers: this.authHeaders() }).pipe(
      catchError((error: HttpErrorResponse) => throwError(() => new Error(this.errorMessage(error)))),
    );
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${localStorage.getItem('vagvinder_token') ?? ''}` });
  }

  private errorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) return 'Kan de server niet bereiken. Controleer of de AutoVinder API actief is.';
    const body = error.error as { errors?: Record<string, string[]>; message?: string; title?: string } | null;
    const validationMessage = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
    return validationMessage ?? body?.message ?? body?.title ?? 'Er ging iets mis. Probeer het opnieuw.';
  }
}
