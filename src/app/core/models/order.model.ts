export interface OrderItem {
  productId: number;
  title: string;
  quantity: number;
  price: number;
}
export interface Order {
  id: number;
  customer: string;
  products: OrderItem[];
  total: number;
  status: "pending" | "paid" | "shipped" | "delivered";
  date: string;
}
