import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs/operators';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  getProducts() { return this.http.get<{ products: Product[] }>('https://dummyjson.com/products').pipe(map((response) => response.products)); }
  getProductById(id: number) { return this.http.get<Product>(`https://dummyjson.com/products/${id}`); }
}
