import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Breadcrumb, BreadcrumbService } from '../../shared/breadcrumb/breadcrumb';

@Component({
  selector: 'app-header',
  imports: [Breadcrumb],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private breadcrumbService = inject(BreadcrumbService);

  private rawTitle = signal<string | undefined>(undefined);

  readonly showBreadcrumb = computed(() => {
    const title = this.rawTitle();
    return !!title && title !== 'Home';
  });

  readonly pageTitle = computed(() => {
    const title = this.rawTitle();
    return title ? this.breadcrumbService.resolve(title) : 'eCommerce';
  });

  constructor() {
    this.updateHeader();

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.updateHeader());
  }

  private updateHeader(): void {
    let route = this.activatedRoute.root;
    let lastBreadcrumb: string | undefined;

    while (route.firstChild) {
      route = route.firstChild;
      const crumb = route.snapshot.data['breadcrumb'];
      if (crumb) {
        lastBreadcrumb = crumb;
      }
    }

    this.rawTitle.set(lastBreadcrumb);
  }
}
