import {
  DestroyRef,
  Injectable,
  computed,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { BehaviorSubject, combineLatest, of } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  map,
  switchMap,
  tap,
} from "rxjs/operators";
import { Product } from "../models/product.model";
import { ProductService } from "../services/product.service";
import { StockWebSocketService } from "@core/services/stock.service";
import { StockUpdateBus } from "@core/services/stock-update.bus";
import { Router, ActivatedRoute } from "@angular/router";
import { effect } from "@angular/core";

export interface ProductQuery {
  search: string;
  category: string;
  sort: "title" | "price";
  page: number;
  pageSize: number;
}

export interface ProductFormValue {
  title: string;
  category: string;
  price: number;
  stock: number;
}

export interface CatalogueFilters {
  categories: string[];
  maxPrice: number;
  inStock: boolean;
}

@Injectable({ providedIn: "root" })
export class ProductStore {
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly search$ = new BehaviorSubject<string>("");
  private readonly category$ = new BehaviorSubject<string>("");
  private readonly sort$ = new BehaviorSubject<"title" | "price">("title");
  private readonly page$ = new BehaviorSubject<number>(1);
  private readonly pageSize$ = new BehaviorSubject<number>(10);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);

  readonly catalogueFilters = signal<CatalogueFilters>({
    categories: [],
    maxPrice: 10000,
    inStock: false,
  });

  readonly priceFloor = computed(() => 0);
  readonly priceCeiling = computed(() =>
    this.products().length
      ? Math.ceil(Math.max(...this.products().map((p) => p.price)))
      : 10000,
  );

  readonly catalogueProducts = computed(() => {
    const f = this.catalogueFilters();
    let items = this.products();

    if (f.categories.length) {
      items = items.filter((p) => f.categories.includes(p.category));
    }
    items = items.filter((p) => p.price <= f.maxPrice);
    if (f.inStock) {
      items = items.filter((p) => p.stock > 0);
    }
    return items;
  });

  readonly query = signal<ProductQuery>({
    search: "",
    category: "",
    sort: "title",
    page: 1,
    pageSize: 10,
  });

  readonly categories = computed(() =>
    [...new Set(this.products().map((item) => item.category))].sort(),
  );

  private readonly bus = inject(StockUpdateBus);
  private readonly stockWs = inject(StockWebSocketService);

  readonly filteredProducts = computed(() => {
    const q = this.query();
    let items = [...this.products()];

    if (q.search) {
      const normalized = q.search.toLowerCase();
      items = items.filter((item) =>
        item.title.toLowerCase().includes(normalized),
      );
    }

    if (q.category) {
      items = items.filter((item) => item.category === q.category);
    }

    items.sort((a, b) =>
      q.sort === "price" ? a.price - b.price : a.title.localeCompare(b.title),
    );

    const start = (q.page - 1) * q.pageSize;
    return items.slice(start, start + q.pageSize);
  });

  private initUrlSync(): void {
    // Read query params → signal on init
    const params = this.route.snapshot.queryParams;
    this.catalogueFilters.set({
      categories: params["categories"] ? params["categories"].split(",") : [],
      maxPrice: params["maxPrice"] ? +params["maxPrice"] : this.priceCeiling(),
      inStock: params["inStock"] === "true",
    });

    // Signal → URL whenever filters change
    effect(() => {
      const f = this.catalogueFilters();
      this.router.navigate([], {
        queryParams: {
          categories: f.categories.length ? f.categories.join(",") : null,
          maxPrice: f.maxPrice !== this.priceCeiling() ? f.maxPrice : null,
          inStock: f.inStock ? "true" : null,
        },
        queryParamsHandling: "merge",
        replaceUrl: true,
      });
    });
  }

  setCatalogueFilter<K extends keyof CatalogueFilters>(
    key: K,
    value: CatalogueFilters[K],
  ): void {
    this.catalogueFilters.update((f) => ({ ...f, [key]: value }));
  }

  resetCatalogueFilters(): void {
    this.catalogueFilters.set({
      categories: [],
      maxPrice: this.priceCeiling(),
      inStock: false,
    });
  }

  constructor() {
    combineLatest([
      this.search$.pipe(debounceTime(300), distinctUntilChanged()),
      this.category$.pipe(distinctUntilChanged()),
      this.sort$.pipe(distinctUntilChanged()),
      this.page$.pipe(distinctUntilChanged()),
      this.pageSize$.pipe(distinctUntilChanged()),
    ])
      .pipe(
        map(
          ([search, category, sort, page, pageSize]) =>
            ({
              search,
              category,
              sort,
              page,
              pageSize,
            }) satisfies ProductQuery,
        ),
        switchMap((query) => of(query)),
        tap((query) => this.query.set(query)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.bus.updates$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ productId, stock }) => {
        this.patchStock(productId, stock);
      });
    this.initUrlSync();
  }

  load(): void {
    this.loading.set(true);
    this.productService
      .getProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.loading.set(false);
          // Pass a getter so the WS service never holds a store reference
          this.stockWs.connect(() => this.products().map((p) => p.id));
        },
        error: () => this.loading.set(false),
      });
  }

  addProduct(product: ProductFormValue): void {
    const nextId =
      this.products().length > 0
        ? Math.max(...this.products().map((item) => item.id)) + 1
        : 1;

    const created: Product = {
      id: nextId,
      title: product.title,
      category: product.category,
      price: product.price,
      stock: product.stock,
      description: "",
      thumbnail: "",
      images: [],
    };

    this.products.update((items) => [created, ...items]);
  }

  updateProduct(product: Product): void {
    this.products.update((items) =>
      items.map((item) => (item.id === product.id ? product : item)),
    );
  }

  patchStock(id: number, stock: number): void {
    this.products.update((items) =>
      items.map((item) => (item.id === id ? { ...item, stock } : item)),
    );
  }

  updateSearch(value: string): void {
    this.page$.next(1);
    this.search$.next(value.trim());
  }

  updateCategory(value: string): void {
    this.page$.next(1);
    this.category$.next(value);
  }

  updateSort(value: "title" | "price"): void {
    this.sort$.next(value);
  }

  updatePage(page: number): void {
    this.page$.next(page);
  }

  removeOptimistic(id: number): void {
    const snapshot = this.products();
    this.products.set(snapshot.filter((item) => item.id !== id));

    setTimeout(() => {
      const failed = false;
      if (failed) {
        this.products.set(snapshot);
      }
    }, 500);
  }
}
