import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CAR_MAKES, Car, CarDraft, CarService, DealerDashboard, DealerPlan, DEMO_CARS } from './car.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  readonly cars = signal<Car[]>(DEMO_CARS);
  readonly loading = signal(true);
  readonly apiUnavailable = signal(false);
  readonly searchText = signal('');
  readonly selectedMake = signal('Alle merken');
  readonly sortOrder = signal('Aanbevolen');
  readonly modal = signal<'login' | 'register' | 'sell' | 'details' | 'dealer-portal' | 'my-listings' | null>(null);
  readonly selectedCar = signal<Car | null>(null);
  readonly token = signal(this.readStorage('vagvinder_token'));
  readonly accountEmail = signal(this.readStorage('vagvinder_email') ?? '');
  readonly accountType = signal(this.readStorage('vagvinder_account_type') ?? 'private');
  readonly accountDealerName = signal(this.readStorage('vagvinder_dealer_name') ?? '');
  readonly favorites = signal<string[]>(this.readFavorites());
  readonly makes = ['Alle merken', ...CAR_MAKES];
  readonly dealerPlans = signal<DealerPlan[]>([]);
  readonly dealerPlansError = signal('');
  readonly dealerDashboard = signal<DealerDashboard | null>(null);
  readonly myCars = signal<Car[]>([]);
  readonly dealerDashboardLoading = signal(false);
  readonly dealerDashboardError = signal('');
  readonly placeholderImage = '/car-placeholder.svg';

  readonly filteredCars = computed(() => {
    let result = this.cars().filter((car) => {
      const query = this.searchText().trim().toLowerCase();
      const matchesSearch = !query || `${car.make} ${car.model} ${car.location}`.toLowerCase().includes(query);
      const matchesMake = this.selectedMake() === 'Alle merken' || car.make === this.selectedMake();
      return matchesSearch && matchesMake;
    });

    if (this.sortOrder() === 'Prijs laag-hoog') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (this.sortOrder() === 'Nieuwste eerst') {
      result = [...result].sort((a, b) => b.year - a.year);
    } else if (this.sortOrder() === 'Kilometerstand') {
      result = [...result].sort((a, b) => a.mileage - b.mileage);
    }

    return result;
  });

  draft: CarDraft = this.emptyDraft();
  email = '';
  password = '';
  displayName = '';
  registrationType: 'private' | 'dealer' = 'private';
  dealerName = '';
  vatNumber = '';
  dealerPlan = 'starter';
  authError = '';
  formError = '';
  submitting = false;

  constructor(private readonly carService: CarService) {}

  ngOnInit(): void {
    this.loadCars();
    this.carService.getDealerPlans().subscribe({
      next: (plans) => {
        this.dealerPlans.set(plans);
        this.dealerPlansError.set('');
      },
      error: (error: Error) => this.dealerPlansError.set(error.message),
    });
  }

  loadCars(): void {
    this.loading.set(true);
    this.carService.getCars().subscribe({
      next: (cars) => {
        this.cars.set(cars.length > 0 ? cars : DEMO_CARS);
        this.apiUnavailable.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.cars.set(DEMO_CARS);
        this.apiUnavailable.set(true);
        this.loading.set(false);
      },
    });
  }

  openModal(modal: 'login' | 'register' | 'sell' | 'dealer-portal' | 'my-listings'): void {
    this.authError = '';
    this.formError = '';
    this.modal.set(modal);
    if (modal === 'dealer-portal') this.loadDealerDashboard();
    if (modal === 'my-listings') this.loadMyCars();
  }

  openDealerSignup(): void {
    this.registrationType = 'dealer';
    this.openModal('register');
  }

  closeModal(): void {
    this.modal.set(null);
    this.authError = '';
    this.formError = '';
  }

  async submitAuth(event: Event): Promise<void> {
    event.preventDefault();
    const mode = this.modal();
    if (mode !== 'login' && mode !== 'register') return;

    this.submitting = true;
    this.authError = '';
    this.carService.authenticate(
      mode,
      this.email,
      this.password,
      this.displayName,
      mode === 'register' ? this.registrationType : 'private',
      this.dealerName,
      this.vatNumber,
      this.dealerPlan,
    ).subscribe({
      next: (result) => {
        localStorage.setItem('vagvinder_token', result.token);
        localStorage.setItem('vagvinder_email', result.email);
        localStorage.setItem('vagvinder_account_type', result.accountType);
        if (result.dealerName) localStorage.setItem('vagvinder_dealer_name', result.dealerName);
        this.token.set(result.token);
        this.accountEmail.set(result.email);
        this.accountType.set(result.accountType);
        this.accountDealerName.set(result.dealerName ?? '');
        this.displayName = '';
        this.password = '';
        this.dealerName = '';
        this.vatNumber = '';
        this.submitting = false;
        this.closeModal();
      },
      error: (error: Error) => {
        this.authError = error.message;
        this.submitting = false;
      },
    });
  }

  submitCar(event: Event): void {
    event.preventDefault();
    if (!this.token()) {
      this.closeModal();
      this.openModal('login');
      this.authError = 'Log in om je advertentie te plaatsen.';
      return;
    }

    this.submitting = true;
    this.formError = '';
    this.carService.createCar(this.draft).subscribe({
      next: (car) => {
        this.cars.update((cars) => [car, ...cars]);
        this.draft = this.emptyDraft();
        this.submitting = false;
        this.closeModal();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (error: Error) => {
        this.formError = error.message;
        this.submitting = false;
      },
    });
  }

  signOut(): void {
    localStorage.removeItem('vagvinder_token');
    localStorage.removeItem('vagvinder_email');
    localStorage.removeItem('vagvinder_account_type');
    localStorage.removeItem('vagvinder_dealer_name');
    this.token.set(null);
    this.accountEmail.set('');
    this.accountType.set('private');
    this.accountDealerName.set('');
    this.dealerDashboard.set(null);
  }

  loadDealerDashboard(): void {
    this.dealerDashboardLoading.set(true);
    this.dealerDashboardError.set('');
    this.carService.getDealerDashboard().subscribe({
      next: (dashboard) => {
        this.dealerDashboard.set(dashboard);
        this.dealerDashboardLoading.set(false);
      },
      error: (error: Error) => {
        this.dealerDashboardError.set(error.message);
        this.dealerDashboardLoading.set(false);
      },
    });
  }

  loadMyCars(): void {
    this.dealerDashboardLoading.set(true);
    this.dealerDashboardError.set('');
    this.carService.getMyCars().subscribe({
      next: (cars) => {
        this.myCars.set(cars);
        this.dealerDashboardLoading.set(false);
      },
      error: (error: Error) => {
        this.dealerDashboardError.set(error.message);
        this.dealerDashboardLoading.set(false);
      },
    });
  }

  removeCar(car: Car): void {
    this.carService.deleteCar(car.id).subscribe({
      next: () => {
        this.myCars.update((cars) => cars.filter((item) => item.id !== car.id));
        this.dealerDashboard.update((dashboard) => dashboard ? {
          ...dashboard,
          activeListings: dashboard.activeListings - 1,
          listings: dashboard.listings.filter((item) => item.id !== car.id),
        } : null);
        this.cars.update((cars) => cars.filter((item) => item.id !== car.id));
      },
      error: (error: Error) => this.dealerDashboardError.set(error.message),
    });
  }

  startDealerListing(): void {
    this.draft = this.emptyDraft();
    this.openModal('sell');
  }

  toggleFavorite(car: Car, event: Event): void {
    event.stopPropagation();
    const next = this.favorites().includes(car.id)
      ? this.favorites().filter((id) => id !== car.id)
      : [...this.favorites(), car.id];
    this.favorites.set(next);
    localStorage.setItem('vagvinder_favorites', JSON.stringify(next));
  }

  isFavorite(car: Car): boolean {
    return this.favorites().includes(car.id);
  }

  showDetails(car: Car): void {
    this.selectedCar.set(car);
    this.modal.set('details');
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.src !== new URL(this.placeholderImage, document.baseURI).href) {
      image.src = this.placeholderImage;
    }
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(price);
  }

  formatMileage(mileage: number): string {
    return `${new Intl.NumberFormat('nl-BE').format(mileage)} km`;
  }

  formatAccountType(): string {
    return this.accountType() === 'dealer' ? 'Dealerportaal' : 'Particulier';
  }

  private emptyDraft(): CarDraft {
    return {
      make: 'Volkswagen',
      model: '',
      year: new Date().getFullYear(),
      mileage: 0,
      price: 0,
      fuel: 'Benzine',
      transmission: 'Manueel',
      location: '',
      imageUrl: '',
      description: '',
    };
  }

  private readFavorites(): string[] {
    try {
      const saved = this.readStorage('vagvinder_favorites');
      return saved ? JSON.parse(saved) as string[] : [];
    } catch {
      return [];
    }
  }

  private readStorage(key: string): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  }
}
