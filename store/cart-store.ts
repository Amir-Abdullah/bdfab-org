import { create } from 'zustand';

export interface CartItem {
  id: string; // usually computed as `${productId}-${variantId || 'base'}`
  productId: string;
  variantId?: string;
  name: string;
  imageUrl?: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
}

// Helper to load/save cart to localStorage
const CART_STORAGE_KEY = 'bdfab_cart_items';

const getInitialItems = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (err) {
    console.error('Failed to parse cart items from localStorage:', err);
    return [];
  }
};

const saveItems = (items: CartItem[]) => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error('Failed to save cart items to localStorage:', err);
    }
  }
};

export const useCartStore = create<CartState>((set, get) => ({
  items: getInitialItems(),
  
  addToCart: (newItem) => {
    const items = get().items;
    const computedId = `${newItem.productId}-${newItem.variantId || 'base'}`;
    
    // Check if item already exists
    const existingIndex = items.findIndex((i) => i.id === computedId);
    let updatedItems = [...items];
    
    if (existingIndex > -1) {
      // Update quantity
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + newItem.quantity,
      };
    } else {
      // Add new item with calculated ID
      updatedItems.push({
        ...newItem,
        id: computedId,
      });
    }
    
    set({ items: updatedItems });
    saveItems(updatedItems);
  },
  
  updateQuantity: (id, quantity) => {
    const updatedItems = get().items.map((item) => {
      if (item.id === id) {
        return { ...item, quantity: Math.max(1, quantity) };
      }
      return item;
    });
    
    set({ items: updatedItems });
    saveItems(updatedItems);
  },
  
  removeFromCart: (id) => {
    const updatedItems = get().items.filter((item) => item.id !== id);
    set({ items: updatedItems });
    saveItems(updatedItems);
  },
  
  clearCart: () => {
    set({ items: [] });
    saveItems([]);
  },
  
  getTotalPrice: () => {
    return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
  },
}));
