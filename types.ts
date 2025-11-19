export enum Category {
  WHEAT = '小麦种子',
  CORN = '玉米种子',
  FERTILIZER = '农资肥料',
  OTHER = '其他辅助'
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number; // Selling price (per bag/kg)
  cost: number;  // Purchasing cost
  stock: number;
  minStockThreshold: number;
  image?: string; // URL to product image
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  priceAtSale: number;
}

export interface Order {
  id: string;
  date: string; // ISO string
  type: 'IN' | 'OUT'; // Inbound (Restock) or Outbound (Sale)
  dealerId?: string; // Optional link to a dealer for OUT orders
  items: OrderItem[];
  totalAmount: number;
}

export interface Dealer {
  id: string;
  storeName: string;
  ownerName: string;
  phone: string;
  location: string;
  mainWheatVarieties: string; // Free text or comma separated
  mainCornVarieties: string;
  notes?: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalProfit: number;
  lowStockCount: number;
  totalStockValue: number;
}