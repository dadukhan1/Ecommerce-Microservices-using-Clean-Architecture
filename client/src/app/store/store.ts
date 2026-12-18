import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { StoreState } from './store-state';
import { IProduct } from '../shared/models/product';
import { ProductItems } from './product-items/product-items';
import { IType } from '../shared/models/type';
import { IBrand } from '../shared/models/brand';
import { StoreParams } from '../shared/models/storeParams';
import { Pagination } from '../shared/pagination/pagination';

@Component({
  selector: 'app-store',
  imports: [ProductItems, Pagination, RouterOutlet],
  templateUrl: './store.html',
  styleUrl: './store.scss',
})
export class Store implements OnInit, AfterViewInit {
  private storeService = inject(StoreState);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  @ViewChild('search') searchTerm?: ElementRef<HTMLInputElement>;

  products: IProduct[] = [];
  brands: IBrand[] = [];
  types: IType[] = [];
  storeParams = new StoreParams();
  totalCount = 0;
  isLoading = false;
  readonly mobileFiltersOpen = signal(false);

  sortOptions = [
    { name: 'Alphabetical', value: 'name' },
    { name: 'Price: Ascending', value: 'priceAsc' },
    { name: 'Price: Descending', value: 'priceDesc' },
  ];

  ngOnInit(): void {
    const params = this.route.snapshot.queryParams;
    const page = Number(params['page']);
    if (page > 0) this.storeParams.pageNumber = page;
    if (params['brandId']) this.storeParams.brandId = params['brandId'];
    if (params['typeId']) this.storeParams.typeId = params['typeId'];
    if (params['sort']) this.storeParams.sort = params['sort'];
    if (params['search']) this.storeParams.search = params['search'];

    this.getProducts();
    this.getBrands();
    this.getTypes();
  }

  ngAfterViewInit(): void {
    if (this.searchTerm && this.storeParams.search) {
      this.searchTerm.nativeElement.value = this.storeParams.search;
    }
  }

  toggleMobileFilters(): void {
    this.mobileFiltersOpen.update((v) => !v);
  }

  private syncQueryParams() {
    const queryParams: Record<string, string | number | null> = {
      page: this.storeParams.pageNumber > 1 ? this.storeParams.pageNumber : null,
      brandId: this.storeParams.brandId || null,
      typeId: this.storeParams.typeId || null,
      sort: this.storeParams.sort || null,
      search: this.storeParams.search || null,
    };

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl: true,
    });
  }

  getProducts() {
    this.isLoading = true;
    this.storeService.getProducts(this.storeParams).subscribe({
      next: (response) => {
        this.products = response.data ?? [];
        if (response.pageIndex > 0) {
          this.storeParams.pageNumber = response.pageIndex;
        }
        if (response.pageSize > 0) {
          this.storeParams.pageSize = response.pageSize;
        }
        this.totalCount = response.count ?? 0;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.log(error);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  getBrands() {
    this.storeService.getBrands().subscribe({
      next: (response) => {
        this.brands = [{ id: '', name: 'All' }, ...response];
        this.cdr.markForCheck();
      },
      error: (error) => console.log(error),
    });
  }

  getTypes() {
    this.storeService.getTypes().subscribe({
      next: (response) => {
        this.types = [{ id: '', name: 'All' }, ...response];
        this.cdr.markForCheck();
      },
      error: (error) => console.log(error),
    });
  }

  onBrandSelected(brandId: string) {
    this.storeParams.brandId = brandId;
    this.storeParams.pageNumber = 1;
    this.syncQueryParams();
    this.getProducts();
    this.mobileFiltersOpen.set(false);
  }

  onTypeSelected(typeId: string) {
    this.storeParams.typeId = typeId;
    this.storeParams.pageNumber = 1;
    this.syncQueryParams();
    this.getProducts();
    this.mobileFiltersOpen.set(false);
  }

  onSortSelected(sort: string) {
    this.storeParams.sort = sort;
    this.storeParams.pageNumber = 1;
    this.syncQueryParams();
    this.getProducts();
  }

  onPageChanged(page: number) {
    if (this.storeParams.pageNumber !== page) {
      this.storeParams.pageNumber = page;
      this.syncQueryParams();
      this.getProducts();
    }
  }

  onSearch() {
    this.storeParams.search = this.searchTerm?.nativeElement.value;
    this.storeParams.pageNumber = 1;
    this.syncQueryParams();
    this.getProducts();
  }

  onReset() {
    if (this.searchTerm) {
      this.searchTerm.nativeElement.value = '';
    }
    this.storeParams = new StoreParams();
    this.syncQueryParams();
    this.getProducts();
    this.mobileFiltersOpen.set(false);
  }
}
