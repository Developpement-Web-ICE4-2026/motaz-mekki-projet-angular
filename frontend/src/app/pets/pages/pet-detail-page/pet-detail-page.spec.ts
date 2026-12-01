import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from '../../../app.routes';

describe('Pet routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('renders the pet list at /pets', async () => {
    const harness = await RouterTestingHarness.create('/pets');

    expect(harness.routeNativeElement?.textContent).toContain('Your pets');
  });

  it('reads the id and renders the selected pet for direct navigation', async () => {
    const harness = await RouterTestingHarness.create('/pets/42');

    expect(harness.routeNativeElement?.textContent).toContain('Selected pet ID: 42');
  });
});
