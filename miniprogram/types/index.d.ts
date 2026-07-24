interface IUserProfile {
  nickname: string;
  avatarUrl: string;
  role: 'user' | 'admin';
}

interface IAppOption {
  globalData: {
    cartCount: number;
    user: IUserProfile | null;
    cloudReady: boolean;
  };
}

type ProductKind = 'normal' | 'milk_tea';
type CategoryKey = 'breakfast' | 'lunch' | 'dinner' | 'drink';

interface Product {
  id: string;
  category: CategoryKey;
  name: string;
  description: string;
  image: string;
  kind: ProductKind;
  priceCents?: number;
  prices?: { medium: number; large: number };
}

interface MilkTeaOptions {
  size: 'medium' | 'large';
  temperature: 'standard_ice' | 'hot' | 'less_ice' | 'no_ice';
  sweetness: 'standard_sugar' | 'less_sugar' | 'half_sugar' | 'light_sugar' | 'no_extra_sugar';
}

interface CartLine {
  lineId: string;
  productId: string;
  name: string;
  image: string;
  unitPriceCents: number;
  quantity: number;
  options?: MilkTeaOptions;
  itemNote: string;
}

type OrderStatus = 'normal' | 'cancelled';

interface OrderRecord {
  id: string;
  orderNo: string;
  createdAt: number;
  status: OrderStatus;
  items: CartLine[];
  totalAmountCents: number;
}

interface CloudResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
