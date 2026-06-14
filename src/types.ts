export interface PriceHistoryEntry {
  date: string;
  costPrice: number;
  retailPrice: number;
  quantityAdded?: number;
  source: string; // e.g. "Reçu #REC-001" or "Mise à jour manuelle"
}

export interface ProductSupplier {
  id: string;
  name: string; // e.g. "Bleuetière Macamic"
  contactEmail?: string;
  contactPhone?: string;
  unitCost: number; // Wholesale unit cost
}

export interface Product {
  id: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  category: string;
  price: number;
  unitEn: string;
  unitFr: string;
  stock: number;
  imageUrl: string;
  rating: number;
  featured: boolean;
  costPrice?: number; // True wholesale buying price
  priceHistory?: PriceHistoryEntry[];
  suppliers?: ProductSupplier[];
  isBundle?: boolean;
  bundleItems?: { productId: string; quantity: number }[];
}

export interface ClientRequest {
  id: string;
  clientId: string;
  clientName: string;
  date: string;
  subject: string;
  message: string;
  status: 'pending' | 'approved' | 'denied';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ClientProfile {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  accountType?: 'Business' | 'Personal';
  email: string;
  phone: string;
  pin: string; // Dynamic client login PIN
  loyaltyPoints: number;
  orders: Order[];
  isTracked?: boolean;
}

export interface Order {
  id: string;
  date: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed';
  clientName: string;
  clientEmail: string;
}

export interface Employee {
  id: string;
  name: string;
  role: 'Sales' | 'Stocking' | 'Manager';
  pin: string;
  activeShiftId: string | null;
}

export interface ShiftLog {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  hours: number | null;
  earnings: number | null;
}

export interface AdminSettings {
  featuredMessage: string;
  storeStatus: 'Open' | 'Closed' | 'Curbside Only';
  discountMultiplier: number; // For admin sales
  logoUrl?: string; // Persistent custom image logo url or base64 data URL
}

export interface ReceiptItem {
  id: string;
  name: string;
  quantity: number;
  costPrice: number; // buy price / supply wholesale cost
  unit: string; // e.g. "baskets", "lb", "crates"
  matchedProductId?: string; // Links back to existing Product.id
}

export interface Receipt {
  id: string;
  date: string; // "YYYY-MM-DD" style dated organization
  fileName: string; // e.g. "facture_abitibi_11juin.png"
  vendor: string; // e.g. "Bleuetière Macamic"
  items: ReceiptItem[];
  totalCost: number;
  status: 'scanned' | 'approved';
  notes?: string;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  author: string;
  category: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
  linkedProductIds: string[];
  likes: number;
  imageUrl: string;
  createdAt: string;
}
