import { Injectable, computed, effect, signal } from '@angular/core';
import { Product } from '../models/product.model';

export interface CartItem { product: Product; quantity: number; }

@Injectable({ providedIn: 'root' })
export class CartStore {
  readonly items = signal<CartItem[]>(JSON.parse(localStorage.getItem('cart') ?? '[]') as CartItem[]);
  readonly itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0));
  constructor() { effect(() => localStorage.setItem('cart', JSON.stringify(this.items()))); }
  add(product: Product, quantity = 1): void {
    const current = this.items();
    const existing = current.find((item) => item.product.id === product.id);
    if (existing) { this.items.set(current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)); return; }
    this.items.set([...current, { product, quantity }]);
  }
  updateQuantity(productId: number, quantity: number): void {
    this.items.set(this.items().map((item) => item.product.id === productId ? { ...item, quantity } : item).filter((item) => item.quantity > 0));
  }
  clear(): void { this.items.set([]); }
}
