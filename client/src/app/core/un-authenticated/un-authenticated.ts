import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-un-authenticated',
  imports: [RouterLink],
  templateUrl: './un-authenticated.html',
  styleUrl: './un-authenticated.scss',
})
export class UnAuthenticated {
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  goBack(): void {
    if (window.history.length > 1) {
      this.location.back();
      return;
    }

    void this.router.navigateByUrl('/');
  }
}
