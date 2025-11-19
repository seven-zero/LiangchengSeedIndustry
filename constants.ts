import { Product, Category, Order, Dealer } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: '济麦 22 (高产抗病)',
    category: Category.WHEAT,
    price: 120, // 假设每袋价格
    cost: 85,
    stock: 500,
    minStockThreshold: 100,
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=500&q=80' // Wheat field
  },
  {
    id: '2',
    name: '烟农 19 (广适型)',
    category: Category.WHEAT,
    price: 115,
    cost: 80,
    stock: 50, // 低库存模拟
    minStockThreshold: 80,
    image: 'https://images.unsplash.com/photo-1501430654243-c934cec2e1c0?w=500&q=80' // Wheat grains
  },
  {
    id: '3',
    name: '郑单 958 (耐密植)',
    category: Category.CORN,
    price: 65,
    cost: 35,
    stock: 1200,
    minStockThreshold: 200,
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=500&q=80' // Corn cob
  },
  {
    id: '4',
    name: '登海 605 (抗倒伏)',
    category: Category.CORN,
    price: 70,
    cost: 40,
    stock: 800,
    minStockThreshold: 150,
    image: 'https://images.unsplash.com/photo-1634467524884-897d0af5e08e?w=500&q=80' // Corn field
  },
  {
    id: '5',
    name: '复合肥 (控释型)',
    category: Category.FERTILIZER,
    price: 180,
    cost: 140,
    stock: 200,
    minStockThreshold: 50,
    image: 'https://images.unsplash.com/photo-1622383563227-044011358d20?w=500&q=80' // Fertilizer/Soil
  }
];

export const INITIAL_DEALERS: Dealer[] = [
  {
    id: 'd1',
    storeName: '宏发农资服务站',
    ownerName: '王宏发',
    phone: '13800138000',
    location: '赵家镇集贸市场',
    mainWheatVarieties: '济麦22',
    mainCornVarieties: '郑单958, 登海605',
    notes: '老客户，结账准时，春季需求量大'
  },
  {
    id: 'd2',
    storeName: '丰收种业经销处',
    ownerName: '李丰收',
    phone: '13912345678',
    location: '大王庄村口',
    mainWheatVarieties: '烟农19, 济麦22',
    mainCornVarieties: '郑单958',
    notes: '喜欢尝试新品种'
  },
  {
    id: 'd3',
    storeName: '绿野农业科技',
    ownerName: '张经理',
    phone: '13698765432',
    location: '县城农资大世界A区',
    mainWheatVarieties: '全品类',
    mainCornVarieties: '登海系列',
    notes: '采购量大，价格敏感'
  }
];

// Helper to get a date string for a specific month in the current/last year
const getSeasonDate = (month: number, day: number, isLastYear: boolean = false) => {
  const date = new Date();
  date.setMonth(month - 1);
  date.setDate(day);
  if (isLastYear) date.setFullYear(date.getFullYear() - 1);
  return date.toISOString();
};

export const INITIAL_ORDERS: Order[] = [
  // Last Autumn - Wheat Season Orders
  {
    id: '1001',
    date: getSeasonDate(10, 5, true), 
    type: 'OUT',
    dealerId: 'd1',
    items: [{ productId: '1', productName: '济麦 22 (高产抗病)', quantity: 20, priceAtSale: 120 }],
    totalAmount: 2400,
  },
  // This Spring - Corn Season Orders
  {
    id: '1002',
    date: getSeasonDate(4, 15, false),
    type: 'OUT',
    dealerId: 'd2',
    items: [{ productId: '3', productName: '郑单 958 (耐密植)', quantity: 50, priceAtSale: 65 }],
    totalAmount: 3250,
  },
  // Recent - Mixed or Prep
  {
    id: '1003',
    date: new Date().toISOString(),
    type: 'IN',
    items: [{ productId: '4', productName: '登海 605 (抗倒伏)', quantity: 200, priceAtSale: 40 }],
    totalAmount: 8000,
  }
];