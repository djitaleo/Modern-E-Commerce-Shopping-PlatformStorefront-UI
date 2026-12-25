import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Product,
  Category,
  Brand,
  Vendor,
  Cart,
  WishlistItem,
  User,
  FilterState,
  Invoice,
  NotificationMessage,
  OrderTransaction,
} from '../types';
import {
  HARDCODED_BRANDS,
  HARDCODED_CATEGORIES,
  HARDCODED_DEMO_PASSWORD,
  HARDCODED_INITIAL_CART_ITEMS,
  HARDCODED_INVOICES,
  HARDCODED_MESSAGES,
  HARDCODED_PRODUCTS,
  HARDCODED_TRANSACTIONS,
  HARDCODED_USERS,
  HARDCODED_VENDORS,
} from '../data/hardcodedData';
import {
  attachProductRelations,
  CheckoutPayload,
  CheckoutResult,
  computeVendorStats,
  createHardcodedCheckout,
  queryHardcodedProducts,
} from '../utils/storeLogic';

interface StoredCartItem {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
}

interface StoredWishlistItem {
  id: number;
  userId: number;
  productId: number;
}

interface PersistedStoreState {
  users: User[];
  vendors: Vendor[];
  products: Product[];
  cartItems: StoredCartItem[];
  wishlistItems: StoredWishlistItem[];
  transactions: OrderTransaction[];
  invoices: Invoice[];
  messages: NotificationMessage[];
}

export interface NewProductInput {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  status?: string;
  stock: number;
  categoryId: number;
  brandId: number;
  vendorId: number;
  imageUrl: string;
}

const STORAGE_KEY = 'shopverse_hardcoded_store_v1';

function createInitialStoreState(): PersistedStoreState {
  return {
    users: HARDCODED_USERS.map(u => ({ ...u })),
    vendors: HARDCODED_VENDORS.map(v => ({ ...v })),
    products: HARDCODED_PRODUCTS.map(p => ({ ...p })),
    cartItems: HARDCODED_INITIAL_CART_ITEMS.map(c => ({ ...c })),
    wishlistItems: [],
    transactions: HARDCODED_TRANSACTIONS.map(t => ({ ...t })),
    invoices: HARDCODED_INVOICES.map(i => ({ ...i })),
    messages: HARDCODED_MESSAGES.map(m => ({ ...m })),
  };
}

function loadStoreState(): PersistedStoreState {
  if (typeof window === 'undefined') return createInitialStoreState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStoreState();
    const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.users) || !Array.isArray(parsed.vendors)) {
      return createInitialStoreState();
    }
    const repairedProducts = parsed.products.map(p => {
      const seedMatch = HARDCODED_PRODUCTS.find(hp => hp.id === p.id);
      if (
        seedMatch &&
        (p.imageUrl?.includes('photo-1541872703-74c5e44368f9') ||
          p.imageUrl?.includes('photo-1521572267360-ee0c2909d518'))
      ) {
        return { ...p, imageUrl: seedMatch.imageUrl };
      }
      return p;
    });
    return {
      users: parsed.users,
      vendors: parsed.vendors,
      products: repairedProducts,
      cartItems: Array.isArray(parsed.cartItems) ? parsed.cartItems : [],
      wishlistItems: Array.isArray(parsed.wishlistItems) ? parsed.wishlistItems : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return createInitialStoreState();
  }
}

interface ShopContextType {
  user: User | null;
  token: string | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role?: string, storeName?: string) => Promise<void>;
  logout: () => void;

  users: User[];
  vendors: Vendor[];
  allProducts: Product[];
  products: Product[];
  totalProducts: number;
  totalPages: number;
  loading: boolean;
  categories: Category[];
  brands: Brand[];

  transactions: OrderTransaction[];
  invoices: Invoice[];
  messages: NotificationMessage[];
  addProduct: (input: NewProductInput) => Product;
  processCheckout: (input: Omit<CheckoutPayload, 'user'>) => CheckoutResult;
  markMessageRead: (id: number) => void;
  markAllMessagesRead: (options?: {
    recipientRole?: 'VENDOR' | 'CUSTOMER' | 'ADMIN';
    vendorId?: number;
    userId?: number;
  }) => void;
  getVendorStats: (vendorId: number) => ReturnType<typeof computeVendorStats>;
  resetDemoData: () => void;

  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  updateFilter: (key: keyof FilterState, value: any) => void;

  cart: Cart | null;
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateCartQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;

  wishlist: WishlistItem[];
  toggleWishlist: (productId: number) => Promise<void>;
  isInWishlist: (productId: number) => boolean;

  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  isAuthOpen: boolean;
  setIsAuthOpen: (open: boolean) => void;

  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;

  activeTab: string;
  setActiveTab: (tab: string) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<PersistedStoreState>(() => loadStoreState());
  const sessionSecretsRef = useRef<Map<string, string>>(new Map());

  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return HARDCODED_USERS[2];
    try {
      const saved = window.localStorage.getItem('shopverse_user');
      return saved ? (JSON.parse(saved) as User) : { ...HARDCODED_USERS[2] };
    } catch {
      return { ...HARDCODED_USERS[2] };
    }
  });
  const [token, setToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return 'local_hardcoded_session';
    return window.localStorage.getItem('shopverse_token') || 'local_hardcoded_session';
  });

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: 'All Products',
    brand: 'All',
    minPrice: 0,
    maxPrice: 500,
    rating: 0,
    sort: 'best-selling',
    page: 1,
    viewMode: 'grid',
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>('en');

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3500);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [store]);

  useEffect(() => {
    if (user) {
      window.localStorage.setItem('shopverse_user', JSON.stringify(user));
    } else {
      window.localStorage.removeItem('shopverse_user');
      window.localStorage.removeItem('shopverse_token');
    }
  }, [user]);

  const categories = useMemo<Category[]>(
    () => [{ id: 0, name: 'All Products', slug: 'All Products' }, ...HARDCODED_CATEGORIES],
    []
  );
  const brands = useMemo<Brand[]>(() => HARDCODED_BRANDS, []);

  const allProducts = useMemo<Product[]>(
    () => attachProductRelations(store.products, HARDCODED_CATEGORIES, HARDCODED_BRANDS, store.vendors),
    [store.products, store.vendors]
  );

  const productQuery = useMemo(
    () => queryHardcodedProducts(store.products, HARDCODED_CATEGORIES, HARDCODED_BRANDS, store.vendors, filters, 12),
    [store.products, store.vendors, filters]
  );

  const cart = useMemo<Cart | null>(() => {
    if (!user) return null;
    const userCartItems = store.cartItems
      .filter(ci => Number(ci.userId) === Number(user.id))
      .map(ci => {
        const product = allProducts.find(p => p.id === ci.productId);
        if (!product) return null;
        return {
          id: ci.id,
          cartId: Number(user.id),
          productId: ci.productId,
          quantity: ci.quantity,
          Product: product,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      id: Number(user.id),
      userId: Number(user.id),
      CartItems: userCartItems,
    };
  }, [user, store.cartItems, allProducts]);

  const wishlist = useMemo<WishlistItem[]>(() => {
    if (!user) return [];
    return store.wishlistItems
      .filter(w => Number(w.userId) === Number(user.id))
      .map(w => {
        const product = allProducts.find(p => p.id === w.productId);
        if (!product) return null;
        return {
          id: w.id,
          userId: w.userId,
          productId: w.productId,
          Product: product,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [user, store.wishlistItems, allProducts]);

  const login = async (email: string, pass: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = store.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (!matched) {
      throw new Error('Invalid email or password');
    }
    const isSeededAccount = HARDCODED_USERS.some(u => u.email.toLowerCase() === normalizedEmail);
    const savedSessionSecret = sessionSecretsRef.current.get(normalizedEmail);
    const validPassword =
      (isSeededAccount && pass === HARDCODED_DEMO_PASSWORD) ||
      (savedSessionSecret !== undefined && pass === savedSessionSecret) ||
      (!isSeededAccount && savedSessionSecret === undefined && pass.length > 0);

    if (!validPassword) {
      throw new Error('Invalid email or password');
    }

    const sessionToken = `local_session_${matched.id}`;
    setToken(sessionToken);
    setUser(matched);
    window.localStorage.setItem('shopverse_token', sessionToken);
    setIsAuthOpen(false);
    showToast(`Welcome back, ${matched.name}!`);
  };

  const register = async (name: string, email: string, pass: string, role = 'CUSTOMER', storeName = '') => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!name.trim() || !normalizedEmail || !pass) {
      throw new Error('Please complete all required fields');
    }
    if (store.users.some(u => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with that email already exists');
    }

    const nextUserId = store.users.reduce((max, u) => Math.max(max, u.id), 0) + 1;
    const allowedRole: User['role'] = role === 'VENDOR' ? 'VENDOR' : 'CUSTOMER';
    const createdUser: User = {
      id: nextUserId,
      name: name.trim(),
      email: normalizedEmail,
      role: allowedRole,
    };

    sessionSecretsRef.current.set(normalizedEmail, pass);

    setStore(prev => {
      const nextVendors =
        allowedRole === 'VENDOR'
          ? [
              ...prev.vendors,
              {
                id: prev.vendors.reduce((max, v) => Math.max(max, v.id), 0) + 1,
                userId: nextUserId,
                storeName: storeName.trim() || `${createdUser.name}'s Store`,
                ownerEmail: normalizedEmail,
                description: 'Marketplace seller store.',
                status: 'ACTIVE',
              },
            ]
          : prev.vendors;

      return {
        ...prev,
        users: [...prev.users, createdUser],
        vendors: nextVendors,
      };
    });

    const sessionToken = `local_session_${createdUser.id}`;
    setToken(sessionToken);
    setUser(createdUser);
    window.localStorage.setItem('shopverse_token', sessionToken);
    setIsAuthOpen(false);
    showToast(`Account created successfully! Welcome, ${createdUser.name}`);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    showToast('Logged out successfully');
  };

  const updateFilter = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: key !== 'page' ? 1 : value }));
  };

  const refreshCart = async () => {
    // Cart is derived reactively from hardcoded client store state
  };

  const addToCart = async (productId: number, quantity = 1) => {
    if (!user) {
      setIsAuthOpen(true);
      showToast('Please sign in to add items to your cart');
      return;
    }
    const safeQty = Math.max(1, Math.floor(quantity));
    setStore(prev => {
      const existing = prev.cartItems.find(
        ci => Number(ci.userId) === Number(user.id) && ci.productId === productId
      );
      if (existing) {
        return {
          ...prev,
          cartItems: prev.cartItems.map(ci =>
            ci.id === existing.id ? { ...ci, quantity: ci.quantity + safeQty } : ci
          ),
        };
      }
      const nextId = prev.cartItems.reduce((max, ci) => Math.max(max, ci.id), 0) + 1;
      return {
        ...prev,
        cartItems: [
          ...prev.cartItems,
          { id: nextId, userId: Number(user.id), productId, quantity: safeQty },
        ],
      };
    });
    showToast('Added product to shopping cart');
  };

  const updateCartQuantity = async (itemId: number, quantity: number) => {
    if (!user) return;
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }
    setStore(prev => ({
      ...prev,
      cartItems: prev.cartItems.map(ci =>
        ci.id === itemId && Number(ci.userId) === Number(user.id)
          ? { ...ci, quantity: Math.floor(quantity) }
          : ci
      ),
    }));
  };

  const removeFromCart = async (itemId: number) => {
    if (!user) return;
    setStore(prev => ({
      ...prev,
      cartItems: prev.cartItems.filter(
        ci => !(ci.id === itemId && Number(ci.userId) === Number(user.id))
      ),
    }));
    showToast('Item removed from cart');
  };

  const toggleWishlist = async (productId: number) => {
    if (!user) {
      setIsAuthOpen(true);
      showToast('Please sign in to manage wishlist');
      return;
    }
    let added = false;
    setStore(prev => {
      const existing = prev.wishlistItems.find(
        w => Number(w.userId) === Number(user.id) && w.productId === productId
      );
      if (existing) {
        added = false;
        return {
          ...prev,
          wishlistItems: prev.wishlistItems.filter(w => w.id !== existing.id),
        };
      }
      added = true;
      const nextId = prev.wishlistItems.reduce((max, w) => Math.max(max, w.id), 0) + 1;
      return {
        ...prev,
        wishlistItems: [...prev.wishlistItems, { id: nextId, userId: Number(user.id), productId }],
      };
    });
    showToast(added ? 'Added to wishlist' : 'Removed from wishlist');
  };

  const isInWishlist = (productId: number) => {
    return wishlist.some(w => w.productId === productId);
  };

  const addProduct = (input: NewProductInput): Product => {
    const nextId = store.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const slug = `${input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${nextId}`;
    const created: Product = {
      id: nextId,
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      price: Number(input.price),
      originalPrice: input.originalPrice ? Number(input.originalPrice) : Number(input.price),
      status: input.status || 'NEW',
      stock: Math.max(0, Math.floor(Number(input.stock))),
      rating: 5.0,
      reviewsCount: 0,
      categoryId: Number(input.categoryId) || 1,
      brandId: Number(input.brandId) || 1,
      vendorId: Number(input.vendorId) || 1,
      imageUrl: input.imageUrl.trim(),
      createdAt: new Date().toISOString(),
    };

    setStore(prev => ({
      ...prev,
      products: [created, ...prev.products],
    }));

    return created;
  };

  const processCheckout = (input: Omit<CheckoutPayload, 'user'>): CheckoutResult => {
    if (!user) {
      throw new Error('Please sign in to complete checkout');
    }
    const result = createHardcodedCheckout(
      { ...input, user },
      {
        products: store.products,
        vendors: store.vendors,
        orders: store.transactions,
        invoices: store.invoices,
        messages: store.messages,
      }
    );

    setStore(prev => ({
      ...prev,
      transactions: [result.transaction, ...prev.transactions],
      invoices: [result.invoice, ...prev.invoices],
      messages: [...result.sellerMessages, result.buyerMessage, ...prev.messages],
      // Clear cart only on successful payment; preserve items on failed (insufficient funds) attempt
      cartItems: result.success
        ? prev.cartItems.filter(ci => Number(ci.userId) !== Number(user.id))
        : prev.cartItems,
    }));

    return result;
  };

  const markMessageRead = (id: number) => {
    setStore(prev => ({
      ...prev,
      messages: prev.messages.map(m => (m.id === id ? { ...m, read: true } : m)),
    }));
  };

  const markAllMessagesRead = (options?: {
    recipientRole?: 'VENDOR' | 'CUSTOMER' | 'ADMIN';
    vendorId?: number;
    userId?: number;
  }) => {
    setStore(prev => ({
      ...prev,
      messages: prev.messages.map(m => {
        if (options?.recipientRole && m.recipientRole !== options.recipientRole) return m;
        if (options?.vendorId !== undefined && Number(m.vendorId) !== Number(options.vendorId)) return m;
        if (options?.userId !== undefined && Number(m.userId) !== Number(options.userId)) return m;
        return { ...m, read: true };
      }),
    }));
  };

  const getVendorStats = useCallback(
    (vendorId: number) =>
      computeVendorStats(vendorId, store.products, store.transactions, store.messages),
    [store.products, store.transactions, store.messages]
  );

  const resetDemoData = () => {
    const initial = createInitialStoreState();
    setStore(initial);
    setUser({ ...HARDCODED_USERS[2] });
    setToken('local_hardcoded_session');
    window.localStorage.removeItem(STORAGE_KEY);
    showToast('Demo data reset to defaults');
  };

  return (
    <ShopContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        users: store.users,
        vendors: store.vendors,
        allProducts,
        products: productQuery.products,
        totalProducts: productQuery.total,
        totalPages: productQuery.totalPages,
        loading: false,
        categories,
        brands,
        transactions: store.transactions,
        invoices: store.invoices,
        messages: store.messages,
        addProduct,
        processCheckout,
        markMessageRead,
        markAllMessagesRead,
        getVendorStats,
        resetDemoData,
        filters,
        setFilters,
        updateFilter,
        cart,
        refreshCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
        selectedProduct,
        setSelectedProduct,
        isCartOpen,
        setIsCartOpen,
        isAuthOpen,
        setIsAuthOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        activeTab,
        setActiveTab,
        toastMessage,
        showToast,
        language,
        setLanguage,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within ShopProvider');
  return context;
};
