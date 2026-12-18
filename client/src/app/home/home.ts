import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StoreState } from '../store/store-state';
import { IProduct } from '../shared/models/product';
import { IBrand } from '../shared/models/brand';
import { IType } from '../shared/models/type';
import { StoreParams } from '../shared/models/storeParams';

export interface CategoryCard extends IType {
  image: string;
  fallbackImage: string;
  count: number;
}

export interface BrandCard extends IBrand {
  image: string;
  fallbackImage: string;
  topProductName?: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private storeService = inject(StoreState);
  private cdr = inject(ChangeDetectorRef);

  heroImage =
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80';

  private categoryFallbacks: Record<string, string> = {
    shoes: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=700&q=80',
    rackets: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=700&q=80',
    football: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=700&q=80',
    'kit bags': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80',
  };

  private brandFallbacks: Record<string, string> = {
    adidas: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=700&q=80',
    asics: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=700&q=80',
    victor: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=700&q=80',
    puma: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=700&q=80',
    nike: 'https://images.unsplash.com/photo-1614632537197-38a17061c2bd?auto=format&fit=crop&w=700&q=80',
    babolat: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=700&q=80',
  };

  defaultFallback =
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80';

  private allProducts: IProduct[] = [];
  private rawTypes: IType[] = [];
  private rawBrands: IBrand[] = [];

  categories: CategoryCard[] = [];
  featuredProducts: IProduct[] = [];
  brands: BrandCard[] = [];
  totalProducts = 0;

  ngOnInit(): void {
    const params = new StoreParams();
    params.pageSize = 10;

    this.storeService.getProducts(params).subscribe({
      next: (res) => {
        this.allProducts = res.data ?? [];
        this.featuredProducts = this.allProducts.slice(0, 4);
        this.totalProducts = res.count ?? this.allProducts.length;
        this.syncCategoryAndBrandImages();
        this.cdr.markForCheck();
      },
      error: (err) => console.error(err),
    });

    this.storeService.getTypes().subscribe({
      next: (res) => {
        this.rawTypes = res ?? [];
        this.syncCategoryAndBrandImages();
        this.cdr.markForCheck();
      },
      error: (err) => console.error(err),
    });

    this.storeService.getBrands().subscribe({
      next: (res) => {
        this.rawBrands = res ?? [];
        this.syncCategoryAndBrandImages();
        this.cdr.markForCheck();
      },
      error: (err) => console.error(err),
    });
  }

  getProductImage(product: IProduct): string {
    const path = product.imageFile;
    if (path) {
      return path.startsWith('/') || path.startsWith('http') ? path : '/' + path;
    }
    return this.getFallbackForType(product.productType);
  }

  getFallbackForType(type?: string): string {
    if (!type) return this.defaultFallback;
    return this.categoryFallbacks[type.toLowerCase()] ?? this.defaultFallback;
  }

  onImgError(event: Event, fallback: string): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== fallback) {
      img.src = fallback;
    }
  }

  private normalizeImage(path?: string): string | undefined {
    if (!path) return undefined;
    return path.startsWith('/') || path.startsWith('http') ? path : '/' + path;
  }

  private syncCategoryAndBrandImages(): void {
    this.categories = this.rawTypes.map((type) => {
      const matches = this.allProducts.filter(
        (p) => p.productType?.toLowerCase() === type.name.toLowerCase(),
      );
      const fallback = this.getFallbackForType(type.name);
      return {
        ...type,
        count: matches.length,
        fallbackImage: fallback,
        image: this.normalizeImage(matches[0]?.imageFile) ?? fallback,
      };
    });

    this.brands = this.rawBrands.map((brand) => {
      const topProduct = this.allProducts.find(
        (p) => p.productBrand?.toLowerCase() === brand.name.toLowerCase(),
      );
      const fallback =
        this.brandFallbacks[brand.name.toLowerCase()] ?? this.defaultFallback;
      return {
        ...brand,
        fallbackImage: fallback,
        image: this.normalizeImage(topProduct?.imageFile) ?? fallback,
        topProductName: topProduct?.name,
      };
    });
  }
}
