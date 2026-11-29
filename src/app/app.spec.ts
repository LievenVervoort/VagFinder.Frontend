import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { App } from './app';
import { CarService, DEMO_CARS } from './car.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{
        provide: CarService,
        useValue: {
          getCars: () => of(DEMO_CARS),
          getDealerPlans: () => of([
            { code: 'starter', name: 'Starter', monthlyPrice: 39, listingLimit: 10, description: 'Tot 10 actieve advertenties' },
          ]),
          getMyCars: () => of([]),
          getDealerDashboard: () => of({
            dealerName: 'Test garage', plan: 'starter', listingLimit: 10, activeListings: 0, listings: [],
          }),
          deleteCar: () => of(void 0),
          authenticate: () => of({
            token: 'test-token', email: 'test@example.com', displayName: 'Test',
            accountType: 'private', dealerName: null, dealerPlan: null, listingLimit: 1,
          }),
          createCar: () => of(DEMO_CARS[0]),
        },
      }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the marketplace hero', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Goed gezelschap');
    expect(compiled.querySelector('.brand')?.textContent).toContain('AutoVinder');
  });
});
