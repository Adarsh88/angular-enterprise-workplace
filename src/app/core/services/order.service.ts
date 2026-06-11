import { Injectable, signal } from "@angular/core";
import { Order } from "../models/order.model";

@Injectable({ providedIn: "root" })
export class OrderService {
  readonly orders = signal<Order[]>([
    {
      id: 1001,
      customer: "Meera Customer",
      products: [
        { productId: 1, title: "Essence Mascara", quantity: 2, price: 12 },
      ],
      total: 24,
      status: "pending",
      date: new Date().toISOString(),
    },
    {
      id: 1002,
      customer: "Arjun Customer",
      products: [
        { productId: 2, title: "Eyeshadow Palette", quantity: 1, price: 18 },
      ],
      total: 18,
      status: "paid",
      date: new Date().toISOString(),
    },
  ]);
}
