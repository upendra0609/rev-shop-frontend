import { Product } from './product.model';
import { Address } from './address.model';

export interface Order {
  orderId: number;
  userId: number;
  status: string;
  totalCost: number;
  items: OrderItem[];
  paymentMethod?: string;
  address?: Address;
  createdAt: string;
}

export interface OrderItem {
  id: number;
  product: Product;
  quantity: number;
  price: number;
  itemTotal: number;
}
