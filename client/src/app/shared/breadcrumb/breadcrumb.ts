import { computed, DestroyRef, Injectable, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export interface BreadcrumbItem {
  label: string;
  url: string;
}

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private overrides = signal<Record<string, string>>({});

  set(key: string, label: string): void {
    this.overrides.update((curr) => ({ ...curr, [key]: label }));
  }

  clear(key: string): void {
    this.overrides.update((curr) => {
      const next = { ...curr };
      delete next[key];
      return next;
    });
  }

  resolve(rawLabel: string): string {
    if (rawLabel.startsWith('@')) {
      return this.overrides()[rawLabel] ?? 'Product Details';
    }
    return rawLabel;
  }
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.scss',
})
export class Breadcrumb {
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private breadcrumbService = inject(BreadcrumbService);

  private routeItems = signal<BreadcrumbItem[]>([]);

  readonly breadcrumbs = computed(() =>
    this.routeItems().map((item) => ({
      ...item,
      label: this.breadcrumbService.resolve(item.label),
    })),
  );

  constructor() {
    this.updateBreadcrumbs();

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.updateBreadcrumbs());
  }

  private updateBreadcrumbs(): void {
    this.routeItems.set(this.buildBreadcrumbs(this.activatedRoute.root));
  }

  private buildBreadcrumbs(route: ActivatedRoute): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [];
    let currentRoute = route;
    let currentUrl = '';

    while (currentRoute.firstChild) {
      currentRoute = currentRoute.firstChild;

      const segments = currentRoute.snapshot.url.map((segment) => segment.path).join('/');
      if (segments) {
        currentUrl += `/${segments}`;
      }

      const label = currentRoute.snapshot.data['breadcrumb'];
      if (label && label !== 'Home') {
        items.push({
          label,
          url: currentUrl || '/',
        });
      }
    }

    if (items.length > 0) {
      return [{ label: 'Home', url: '/' }, ...items];
    }

    return [];
  }
}
