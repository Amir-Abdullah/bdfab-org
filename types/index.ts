export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  description?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  status: 'ACTIVE' | 'INACTIVE';
  _count?: {
    products: number;
  };
}

export interface ProductVariant {
  id: string;
  name: string;
  priceDelta: number;
  stock: number;
  variantName?: string;
  price?: number;
  stockQuantity?: number;
  color?: string;
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText?: string;
}

export interface Review {
  id: string;
  rating: number;
  title?: string;
  comment: string;
  userName: string;
  date: string;
  user?: {
    firstName: string;
  };
}

export interface Product {
  id: string;
  name: string;
  title?: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  description: string;
  shortDescription: string;
  price: number; // in BDT
  basePrice?: number;
  comparePrice?: number;
  images: string[];
  productImages?: ProductImage[];
  materials: string[];
  rating: number;
  averageRating?: number;
  specifications: Record<string, string>;
  variants: ProductVariant[];
  reviews: Review[];
  featured: boolean;
  isFeatured?: boolean;
  status?: 'ACTIVE' | 'INACTIVE';
  productType?: 'PHYSICAL' | 'SERVICE';
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  brand?: {
    id: string;
    name: string;
  };
  primaryImage?: ProductImage;
  _count?: {
    reviews: number;
  };
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  isCustomPrint?: boolean;
  isEstimated?: boolean;
  customPrintDetails?: {
    material?: string;
    color?: string;
    finish?: string;
    infill?: number;
    resolution?: string;
    estimatedWeightG?: number;
    estimatedTotalBdt?: number;
    tokenDepositBdt?: number;
    remainingBalanceBdt?: number;
    isTokenDeposit?: boolean;
    priorityOrder?: boolean;
    uploadId?: string;
    quotationId?: string;
    dimensions?: { x: number; y: number; z: number };
    disclaimer?: string;
  };
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED';
}

export interface UserAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  variantName?: string;
  imageUrl?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: UserAddress | string;
  paymentMethod: 'COD' | 'BKASH' | 'NAGAD' | 'CARD';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  orderStatus: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
}

export interface Quotation {
  id: string;
  uploadId?: string;
  fileName: string;
  fileSizeMb: number;
  material: string;
  color: string;
  finish?: string;
  resolution: string;
  infill: string | number;
  infillPercentage?: number;
  quantity: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW' | 'STANDARD' | 'EXPRESS' | 'RUSH';
  status: 'PENDING' | 'SLICING_QUEUED' | 'AUTO_PRICED' | 'EXACT_PRICED' | 'PRICED' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  materialCost?: number | null;
  printTimeCost?: number | null;
  totalPrice: number | null;
  estimatedWeightG?: number | null;
  estimatedDays?: number | null;
  priceBreakdown?: any;
  clientEstimate?: any;
  slicerMetrics?: any;
  validUntil: string | null;
  printTrackingId: string | null;
  specialInstructions?: string;
  adminNotes?: string | null;
  createdAt?: string;
  upload?: Upload;
}

export interface Upload {
  id: string;
  fileName: string;
  fileType: 'STL' | 'OBJ' | 'STEP' | '3MF';
  fileSizeMb: number;
  status: 'PENDING' | 'PROCESSING' | 'ANALYZED' | 'FAILED';
  uploadedAt: string;
  volumeCm3?: number;
  dimensions?: {
    x: number;
    y: number;
    z: number;
  };
}

export interface Transaction {
  id: string;
  orderId?: string;
  amount: number;
  currency: string;
  gateway: 'BKASH' | 'NAGAD' | 'SSLCOMMERZ' | 'COD';
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  txValId?: string;
  createdAt: string;
}

export interface PrintTracking {
  id: string;
  fileName: string;
  currentStage: 'Received' | 'Queued' | 'Assigned' | 'Printing' | 'Quality Check' | 'Post Processing' | 'Packaging' | 'Shipped' | 'Delivered';
  progressPercentage: number;
  estimatedCompletion: string;
  notes?: string;
  lastUpdated: string;
}
