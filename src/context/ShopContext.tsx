import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Category, Brand, Cart, WishlistItem, User, FilterState } from '../types';

interface ShopContextType {
  user: User | null;
  token: string | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role?: string, storeName?: string) => Promise<void>;
  logout: () => void;
  
  products: Product[];
  totalProducts: number;
  totalPages: number;
  loading: boolean;
  categories: Category[];
  brands: Brand[];
  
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
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('shopverse_user');
    return saved ? JSON.parse(saved) : { id: 3, name: 'John Doe', email: 'john@example.com', role: 'CUSTOMER' };
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('shopverse_token') || 'demo_token');
  
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    category: 'All Products',
    brand: 'All',
    minPrice: 0,
    maxPrice: 200,
    rating: 0,
    sort: 'best-selling',
    page: 1,
    viewMode: 'grid',
  });

  const [cart, setCart] = useState<Cart | null>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('shop'); // shop, offers, new-arrivals, contact, vendor, admin
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>(() => {
    const browserLang = typeof window !== 'undefined' ? (navigator.language || navigator.languages?.[0] || 'es') : 'es';
    return browserLang.toLowerCase().startsWith('en') ? 'en' : 'es';
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    fetchCategoriesAndBrands();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchWishlist();
      localStorage.setItem('shopverse_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('shopverse_user');
      localStorage.removeItem('shopverse_token');
    }
  }, [user]);

  const fetchCategoriesAndBrands = async () => {
    try {
      const [catRes, brandRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/brands')
      ]);
      const cats = await catRes.json();
      const brs = await brandRes.json();
      setCategories([{ id: 0, name: 'All Products', slug: 'All Products' }, ...cats]);
      setBrands(brs);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.brand && filters.brand !== 'All') params.append('brand', filters.brand);
      params.append('minPrice', filters.minPrice.toString());
      params.append('maxPrice', filters.maxPrice.toString());
      if (filters.rating > 0) params.append('rating', filters.rating.toString());
      params.append('sort', filters.sort);
      params.append('page', filters.page.toString());
      params.append('limit', '12');

      const res = await fetch(`/api/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotalProducts(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/cart/${user.id}`);
      const data = await res.json();
      setCart(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/wishlist/${user.id}`);
      const data = await res.json();
      setWishlist(data);
    } catch (e) {
      console.error(e);
    }
  };

  const login = async (email: string, pass: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('shopverse_token', data.token);
    setIsAuthOpen(false);
    showToast(`Welcome back, ${data.user.name}!`);
  };

  const register = async (name: string, email: string, pass: string, role = 'CUSTOMER', storeName = '') => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: pass, role, storeName })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('shopverse_token', data.token);
    setIsAuthOpen(false);
    showToast(`Account created successfully! Welcome, ${data.user.name}`);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setCart(null);
    setWishlist([]);
    showToast('Logged out successfully');
  };

  const updateFilter = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: key !== 'page' ? 1 : value }));
  };

  const addToCart = async (productId: number, quantity = 1) => {
    if (!user) {
      setIsAuthOpen(true);
      showToast('Please sign in to add items to your cart');
      return;
    }
    try {
      const res = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId, quantity })
      });
      const data = await res.json();
      setCart(data);
      showToast('Added product to shopping cart');
    } catch (e) {
      console.error(e);
      showToast('Failed to add item to cart');
    }
  };

  const updateCartQuantity = async (itemId: number, quantity: number) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/cart/items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, quantity })
      });
      const data = await res.json();
      setCart(data);
    } catch (e) {
      console.error(e);
    }
  };

  const removeFromCart = async (itemId: number) => {
    if (!user) return;
    try {
      const res = await fetch(`/api/cart/items/${itemId}?userId=${user.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      setCart(data);
      showToast('Item removed from cart');
    } catch (e) {
      console.error(e);
    }
  };

  const toggleWishlist = async (productId: number) => {
    if (!user) {
      setIsAuthOpen(true);
      showToast('Please sign in to manage wishlist');
      return;
    }
    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId })
      });
      const data = await res.json();
      await fetchWishlist();
      if (data.added) showToast('Added to wishlist');
      else showToast('Removed from wishlist');
    } catch (e) {
      console.error(e);
    }
  };

  const isInWishlist = (productId: number) => {
    return wishlist.some(w => w.productId === productId);
  };

  return (
    <ShopContext.Provider value={{
      user, token, login, register, logout,
      products, totalProducts, totalPages, loading, categories, brands,
      filters, setFilters, updateFilter,
      cart, refreshCart: fetchCart, addToCart, updateCartQuantity, removeFromCart,
      wishlist, toggleWishlist, isInWishlist,
      selectedProduct, setSelectedProduct,
      isCartOpen, setIsCartOpen,
      isAuthOpen, setIsAuthOpen,
      isCheckoutOpen, setIsCheckoutOpen,
      activeTab, setActiveTab,
      toastMessage, showToast,
      language, setLanguage
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within ShopProvider');
  return context;
};
