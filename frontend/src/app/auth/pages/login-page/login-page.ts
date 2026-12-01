import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  login(): void {
    this.auth.login();
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/pets';
    void this.router.navigateByUrl(returnUrl);
  }
}
