import { CartItem } from './services/cart.service';

export interface Order {
  id: string;
  userId: string;
  date: Date;
  items: CartItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
}
