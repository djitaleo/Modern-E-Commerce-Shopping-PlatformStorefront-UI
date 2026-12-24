import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import {
  calculateTotals,
  evaluatePaymentAttempt,
  formatInvoiceNumber,
  formatPaymentMethodLabel,
  buildSellerMessageContent,
  buildBuyerMessageContent,
  calculateRevenueMetrics,
  BillingLineItem,
} from './src/utils/billing';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const DB_FILE = path.join(__dirname, 'database.json');

// Initial seed data
const initialDb = {
  users: [
    { id: 1, name: 'Super Admin', email: 'admin@shopverse.com', password: '', role: 'SUPER_ADMIN' },
    { id: 2, name: 'TechPro Vendor', email: 'vendor@techpro.com', password: '', role: 'VENDOR' },
    { id: 3, name: 'John Doe', email: 'john@example.com', password: '', role: 'CUSTOMER' }
  ],
  vendors: [
    { id: 1, userId: 2, storeName: 'TechPro Official Store', description: 'Leading provider of professional electronics and audio gear.', logo: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=200', status: 'ACTIVE' }
  ],
  categories: [
    { id: 1, name: 'Electronics', slug: 'electronics', icon: 'Cpu' },
    { id: 2, name: 'Accessories', slug: 'accessories', icon: 'Watch' },
    { id: 3, name: 'Clothing', slug: 'clothing', icon: 'Shirt' },
    { id: 4, name: 'Home', slug: 'home', icon: 'Home' },
    { id: 5, name: 'Sports', slug: 'sports', icon: 'Activity' }
  ],
  brands: [
    { id: 1, name: 'TechPro', slug: 'techpro' },
    { id: 2, name: 'Urban Life', slug: 'urban-life' },
    { id: 3, name: 'Home & Co', slug: 'home-and-co' },
    { id: 4, name: 'SportMax', slug: 'sportmax' },
    { id: 5, name: 'Others', slug: 'others' }
  ],
  products: [
    {
      id: 1,
      name: 'Auriculares Inalámbricos SoundPro X1',
      slug: 'auriculares-inalambricos-soundpro-x1',
      description: 'Auriculares inalámbricos con cancelación de ruido activa y 40 horas de batería.',
      price: 89.990,
      originalPrice: 109.990,
      status: 'NUEVO',
      stock: 45,
      rating: 4.9,
      reviewsCount: 128,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: 'Smartwatch Active 5',
      slug: 'smartwatch-active-5',
      description: 'Reloj inteligente deportivo con pantalla AMOLED, GPS y monitor de frecuencia cardíaca.',
      price: 119.990,
      originalPrice: 149.990,
      status: '-20%',
      stock: 30,
      rating: 4.8,
      reviewsCount: 94,
      categoryId: 2,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      name: 'Zapatillas Urban X1',
      slug: 'zapatillas-urban-x1',
      description: 'Zapatillas urbanas cómodas y transpirables para uso diario.',
      price: 74.990,
      originalPrice: 89.990,
      status: 'NUEVO',
      stock: 60,
      rating: 4.7,
      reviewsCount: 156,
      categoryId: 3,
      brandId: 2,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 4,
      name: 'Mochila Explorer',
      slug: 'mochila-explorer',
      description: 'Mochila resistente al agua con compartimento para laptop y soporte ergonómico.',
      price: 42.490,
      originalPrice: 49.000,
      status: '-15%',
      stock: 25,
      rating: 4.9,
      reviewsCount: 73,
      categoryId: 2,
      brandId: 2,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 5,
      name: 'Funda Protectora Pro',
      slug: 'funda-protectora-pro',
      description: 'Funda de alta resistencia con acabado cristalino antiamarilleo.',
      price: 15.990,
      originalPrice: 19.990,
      status: 'NUEVO',
      stock: 100,
      rating: 4.6,
      reviewsCount: 45,
      categoryId: 2,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 6,
      name: 'Parlante Bluetooth Sonic',
      slug: 'parlante-bluetooth-sonic',
      description: 'Parlante portátil resistente al agua con sonido envolvente de 360 grados.',
      price: 35.990,
      originalPrice: 39.000,
      status: '-10%',
      stock: 40,
      rating: 4.8,
      reviewsCount: 88,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 7,
      name: 'Lentes de Sol Premium',
      slug: 'lentes-de-sol-premium',
      description: 'Gafas de sol polarizadas con protección UV400 y marco de titanio.',
      price: 28.990,
      originalPrice: 35.000,
      status: 'NUEVO',
      stock: 50,
      rating: 4.7,
      reviewsCount: 64,
      categoryId: 2,
      brandId: 2,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 8,
      name: 'Remera Essential',
      slug: 'remera-essential',
      description: 'Remera 100% algodón orgánico de corte entallado y suave al tacto.',
      price: 14.990,
      originalPrice: 19.990,
      status: '-25%',
      stock: 120,
      rating: 4.9,
      reviewsCount: 112,
      categoryId: 3,
      brandId: 2,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 9,
      name: 'Smart TV Ultra 4K 55"',
      slug: 'smart-tv-ultra-4k-55',
      description: 'Televisor LED 4K UHD con HDR y Smart TV integrado.',
      price: 249.990,
      originalPrice: 289.990,
      status: 'NUEVO',
      stock: 15,
      rating: 4.9,
      reviewsCount: 52,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 10,
      name: 'Tablet Pro 11"',
      slug: 'tablet-pro-11',
      description: 'Tablet de alto rendimiento con pantalla retina y lápiz óptico incluido.',
      price: 189.990,
      originalPrice: 209.990,
      status: '-10%',
      stock: 20,
      rating: 4.8,
      reviewsCount: 67,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 11,
      name: 'Auriculares Gamer RGB',
      slug: 'auriculares-gamer-rgb',
      description: 'Auriculares circumaurales con sonido surround 7.1 e iluminación RGB.',
      price: 45.990,
      originalPrice: 55.990,
      status: 'NUEVO',
      stock: 35,
      rating: 4.7,
      reviewsCount: 84,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 12,
      name: 'Teclado Mecánico Inalámbrico',
      slug: 'teclado-mecanico-inalambrico',
      description: 'Teclado mecánico retroiluminado con switches intercambiables y conectividad dual.',
      price: 38.990,
      originalPrice: 45.990,
      status: '-15%',
      stock: 40,
      rating: 4.9,
      reviewsCount: 95,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 13,
      name: 'Mouse Ergonómico Vertical',
      slug: 'mouse-ergonomico-vertical',
      description: 'Mouse inalámbrico diseñado para reducir la fatiga en la muñeca.',
      price: 19.990,
      originalPrice: 24.990,
      status: 'REGULAR',
      stock: 55,
      rating: 4.6,
      reviewsCount: 41,
      categoryId: 1,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 14,
      name: 'Cámara de Seguridad Wi-Fi',
      slug: 'camara-de-seguridad-wi-fi',
      description: 'Cámara de vigilancia inteligente con visión nocturna y detección de movimiento.',
      price: 32.990,
      originalPrice: 39.990,
      status: '-20%',
      stock: 30,
      rating: 4.8,
      reviewsCount: 63,
      categoryId: 4,
      brandId: 3,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 15,
      name: 'Cargador Inalámbrico Rápido',
      slug: 'cargador-inalambrico-rapido',
      description: 'Base de carga rápida Qi de 15W compatible con todos los smartphones.',
      price: 16.990,
      originalPrice: 21.990,
      status: 'NUEVO',
      stock: 75,
      rating: 4.7,
      reviewsCount: 38,
      categoryId: 2,
      brandId: 1,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 16,
      name: 'Silla de Oficina Ergonómica',
      slug: 'silla-de-oficina-ergonomica',
      description: 'Silla de escritorio ajustable con soporte lumbar y malla transpirable.',
      price: 159.990,
      originalPrice: 179.990,
      status: '-10%',
      stock: 12,
      rating: 4.9,
      reviewsCount: 104,
      categoryId: 4,
      brandId: 3,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1505797149-43c004944432?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 17,
      name: 'Cafetera Express Automática',
      slug: 'cafetera-express-automatica',
      description: 'Cafetera para espresso y cappuccino con espumador de leche integrado.',
      price: 129.990,
      originalPrice: 149.990,
      status: 'NUEVO',
      stock: 18,
      rating: 4.9,
      reviewsCount: 89,
      categoryId: 4,
      brandId: 3,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 18,
      name: 'Licuadora de Alta Potencia',
      slug: 'licuadora-de-alta-potencia',
      description: 'Licuadora con cuchillas de acero inoxidable ideal para smoothies y sopas.',
      price: 48.990,
      originalPrice: 57.990,
      status: '-15%',
      stock: 28,
      rating: 4.8,
      reviewsCount: 71,
      categoryId: 4,
      brandId: 3,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 19,
      name: 'Set de Sartenes Antiadherentes',
      slug: 'set-de-sartenes-antiadherentes',
      description: 'Juego de 3 sartenes de aluminio forjado con revestimiento antiadherente.',
      price: 54.990,
      originalPrice: 64.990,
      status: 'REGULAR',
      stock: 32,
      rating: 4.7,
      reviewsCount: 56,
      categoryId: 4,
      brandId: 3,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 20,
      name: 'Lámpara de Escritorio LED',
      slug: 'lampara-de-escritorio-led',
      description: 'Lámpara de mesa táctil con niveles de brillo ajustables y puerto USB.',
      price: 22.990,
      originalPrice: 29.990,
      status: '-25%',
      stock: 45,
      rating: 4.6,
      reviewsCount: 49,
      categoryId: 4,
      brandId: 3,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1534349762230-e0cadf32f57a?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 21,
      name: 'Botella Térmica Acero',
      slug: 'botella-termica-acero',
      description: 'Botella de doble pared que mantiene bebidas frías 24h y calientes 12h.',
      price: 18.990,
      originalPrice: 22.990,
      status: 'NUEVO',
      stock: 90,
      rating: 4.9,
      reviewsCount: 134,
      categoryId: 5,
      brandId: 4,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 22,
      name: 'Mancuernas Ajustables 20kg',
      slug: 'mancuernas-ajustables-20kg',
      description: 'Sistema de pesas modulares ajustable para entrenamiento en casa.',
      price: 79.990,
      originalPrice: 89.990,
      status: '-10%',
      stock: 16,
      rating: 4.8,
      reviewsCount: 68,
      categoryId: 5,
      brandId: 4,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 23,
      name: 'Campera Impermeable Outdoor',
      slug: 'campera-impermeable-outdoor',
      description: 'Campera técnica para montaña y actividades al aire libre con capucha.',
      price: 95.990,
      originalPrice: 110.000,
      status: 'NUEVO',
      stock: 25,
      rating: 4.9,
      reviewsCount: 55,
      categoryId: 3,
      brandId: 4,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=600',
      createdAt: new Date().toISOString()
    },
    {
      id: 24,
      name: 'Gorra Deportiva Running',
      slug: 'gorra-deportiva-running',
      description: 'Gorra ultraligera de secado rápido con protección solar.',
      price: 12.990,
      originalPrice: 15.990,
      status: 'REGULAR',
      stock: 80,
      rating: 4.7,
      reviewsCount: 42,
      categoryId: 5,
      brandId: 4,
      vendorId: 1,
      imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600',
      createdAt: new Date().toISOString()
    }
  ],
  carts: [
    { id: 1, userId: 3 }
  ],
  cartItems: [
    { id: 1, cartId: 1, productId: 1, quantity: 1 }
  ],
  wishlists: [],
  orders: [],
  orderItems: [],
  invoices: [],
  messages: []
};

// Load or initialize DB
function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    // Hash default passwords
    const hashed = bcrypt.hashSync('password123', 10);
    initialDb.users.forEach(u => u.password = hashed);
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed.invoices)) parsed.invoices = [];
    if (!Array.isArray(parsed.messages)) parsed.messages = [];
    if (!Array.isArray(parsed.orders)) parsed.orders = [];
    if (!Array.isArray(parsed.orderItems)) parsed.orderItems = [];
    return parsed;
  } catch (e) {
    return initialDb;
  }
}

function saveDb(db: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

async function startServer() {
  getDb(); // ensure initialized

  const app = express();
  app.use(cors());
  app.use(express.json());

  // --- API ROUTES ---

  // Auth
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, role = 'CUSTOMER', storeName } = req.body;
      const db = getDb();
      const existing = db.users.find((u: any) => u.email === email);
      if (existing) return res.status(400).json({ error: 'Email already registered' });

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        id: db.users.length + 1,
        name,
        email,
        password: hashedPassword,
        role
      };
      db.users.push(newUser);

      if (role === 'VENDOR') {
        db.vendors.push({
          id: db.vendors.length + 1,
          userId: newUser.id,
          storeName: storeName || `${name}'s Store`,
          description: '',
          logo: '',
          status: 'ACTIVE'
        });
      }

      const newCart = { id: db.carts.length + 1, userId: newUser.id };
      db.carts.push(newCart);
      saveDb(db);

      const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const db = getDb();
      const user = db.users.find((u: any) => u.email === email);
      if (!user) return res.status(400).json({ error: 'Invalid email or password' });

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(400).json({ error: 'Invalid email or password' });

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Categories & Brands
  app.get('/api/categories', (req, res) => {
    const db = getDb();
    res.json(db.categories);
  });

  app.get('/api/brands', (req, res) => {
    const db = getDb();
    res.json(db.brands);
  });

  // Products
  app.get('/api/products', (req, res) => {
    try {
      const { search, category, brand, minPrice, maxPrice, rating, sort, page = 1, limit = 12 } = req.query;
      const db = getDb();
      let products = [...db.products];

      // Attach relations
      products = products.map((p: any) => ({
        ...p,
        Category: db.categories.find((c: any) => c.id === p.categoryId),
        Brand: db.brands.find((b: any) => b.id === p.brandId),
        Vendor: db.vendors.find((v: any) => v.id === p.vendorId)
      }));

      if (search) {
        const query = (search as string).toLowerCase();
        products = products.filter((p: any) => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query));
      }
      if (category && category !== 'All Products') {
        products = products.filter((p: any) => p.Category && p.Category.slug === category);
      }
      if (brand && brand !== 'All') {
        products = products.filter((p: any) => p.Brand && p.Brand.name === brand);
      }
      if (minPrice !== undefined) {
        products = products.filter((p: any) => p.price >= Number(minPrice));
      }
      if (maxPrice !== undefined) {
        products = products.filter((p: any) => p.price <= Number(maxPrice));
      }
      if (rating) {
        products = products.filter((p: any) => p.rating >= Number(rating));
      }

      // Sorting
      if (sort === 'price-low') products.sort((a, b) => a.price - b.price);
      else if (sort === 'price-high') products.sort((a, b) => b.price - a.price);
      else if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
      else if (sort === 'newest') products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      else if (sort === 'best-selling') products.sort((a, b) => b.reviewsCount - a.reviewsCount);

      const total = products.length;
      const pageNum = Number(page);
      const limitNum = Number(limit);
      const paginated = products.slice((pageNum - 1) * limitNum, pageNum * limitNum);

      res.json({
        products: paginated,
        total,
        totalPages: Math.ceil(total / limitNum),
        currentPage: pageNum
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/products/:id', (req, res) => {
    try {
      const db = getDb();
      const product = db.products.find((p: any) => p.id === Number(req.params.id));
      if (!product) return res.status(404).json({ error: 'Product not found' });
      
      const enriched = {
        ...product,
        Category: db.categories.find((c: any) => c.id === product.categoryId),
        Brand: db.brands.find((b: any) => b.id === product.brandId),
        Vendor: db.vendors.find((v: any) => v.id === product.vendorId),
        ProductReviews: []
      };
      res.json(enriched);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/products', (req, res) => {
    try {
      const { name, description, price, originalPrice, status, stock, categoryId, brandId, vendorId, imageUrl } = req.body;
      const db = getDb();
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newProduct = {
        id: db.products.length + 1,
        name,
        slug,
        description,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : Number(price),
        status: status || 'REGULAR',
        stock: Number(stock) || 10,
        rating: 5.0,
        reviewsCount: 1,
        categoryId: Number(categoryId),
        brandId: Number(brandId),
        vendorId: Number(vendorId) || 1,
        imageUrl,
        createdAt: new Date().toISOString()
      };
      db.products.push(newProduct);
      saveDb(db);
      res.json(newProduct);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Cart
  app.get('/api/cart/:userId', (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const db = getDb();
      let cart = db.carts.find((c: any) => c.userId === userId);
      if (!cart) {
        cart = { id: db.carts.length + 1, userId };
        db.carts.push(cart);
        saveDb(db);
      }

      const items = db.cartItems
        .filter((ci: any) => ci.cartId === cart.id)
        .map((ci: any) => ({
          ...ci,
          Product: db.products.find((p: any) => p.id === ci.productId)
        }));

      res.json({ ...cart, CartItems: items });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/cart/items', (req, res) => {
    try {
      const { userId, productId, quantity = 1 } = req.body;
      const db = getDb();
      let cart = db.carts.find((c: any) => c.userId === Number(userId));
      if (!cart) {
        cart = { id: db.carts.length + 1, userId: Number(userId) };
        db.carts.push(cart);
      }

      let item = db.cartItems.find((ci: any) => ci.cartId === cart.id && ci.productId === Number(productId));
      if (item) {
        item.quantity += Number(quantity);
      } else {
        item = {
          id: db.cartItems.length + 1,
          cartId: cart.id,
          productId: Number(productId),
          quantity: Number(quantity)
        };
        db.cartItems.push(item);
      }
      saveDb(db);

      const items = db.cartItems
        .filter((ci: any) => ci.cartId === cart.id)
        .map((ci: any) => ({
          ...ci,
          Product: db.products.find((p: any) => p.id === ci.productId)
        }));

      res.json({ ...cart, CartItems: items });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/cart/items/:id', (req, res) => {
    try {
      const itemId = Number(req.params.id);
      const { quantity, userId } = req.body;
      const db = getDb();
      
      const idx = db.cartItems.findIndex((ci: any) => ci.id === itemId);
      if (idx === -1) return res.status(404).json({ error: 'Cart item not found' });

      if (quantity <= 0) {
        db.cartItems.splice(idx, 1);
      } else {
        db.cartItems[idx].quantity = Number(quantity);
      }
      saveDb(db);

      const cart = db.carts.find((c: any) => c.userId === Number(userId)) || { id: 1, userId };
      const items = db.cartItems
        .filter((ci: any) => ci.cartId === cart.id)
        .map((ci: any) => ({
          ...ci,
          Product: db.products.find((p: any) => p.id === ci.productId)
        }));

      res.json({ ...cart, CartItems: items });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/cart/items/:id', (req, res) => {
    try {
      const itemId = Number(req.params.id);
      const userId = Number(req.query.userId);
      const db = getDb();

      db.cartItems = db.cartItems.filter((ci: any) => ci.id !== itemId);
      saveDb(db);

      const cart = db.carts.find((c: any) => c.userId === userId) || { id: 1, userId };
      const items = db.cartItems
        .filter((ci: any) => ci.cartId === cart.id)
        .map((ci: any) => ({
          ...ci,
          Product: db.products.find((p: any) => p.id === ci.productId)
        }));

      res.json({ ...cart, CartItems: items });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Wishlist
  app.get('/api/wishlist/:userId', (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const db = getDb();
      const list = db.wishlists
        .filter((w: any) => w.userId === userId)
        .map((w: any) => ({
          ...w,
          Product: db.products.find((p: any) => p.id === w.productId)
        }));
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/wishlist', (req, res) => {
    try {
      const { userId, productId } = req.body;
      const db = getDb();
      const existingIdx = db.wishlists.findIndex((w: any) => w.userId === Number(userId) && w.productId === Number(productId));
      
      if (existingIdx !== -1) {
        db.wishlists.splice(existingIdx, 1);
        saveDb(db);
        return res.json({ removed: true });
      }

      const newWish = {
        id: db.wishlists.length + 1,
        userId: Number(userId),
        productId: Number(productId)
      };
      db.wishlists.push(newWish);
      saveDb(db);
      res.json({ added: true, item: newWish });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Orders & Automatic Invoice + Seller/Buyer Messaging
  app.post('/api/orders', (req, res) => {
    try {
      const {
        userId,
        paymentMethod,
        shippingAddress,
        items,
        cardLast4,
        simulateOutcome,
        buyerName: rawBuyerName,
      } = req.body || {};

      const numericUserId = Number(userId);
      if (!Number.isFinite(numericUserId) || numericUserId <= 0) {
        return res.status(400).json({ error: 'Valid user account is required' });
      }
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Order must contain at least one item' });
      }
      const cleanAddress = String(shippingAddress || '').trim();
      if (!cleanAddress) {
        return res.status(400).json({ error: 'Shipping address is required' });
      }
      const allowedMethods = ['card', 'mobile_money', 'paypal', 'bank'];
      const cleanMethod = allowedMethods.includes(String(paymentMethod || '').toLowerCase())
        ? String(paymentMethod).toLowerCase()
        : 'card';

      const db = getDb();
      const buyer = db.users.find((u: any) => u.id === numericUserId);
      const buyerName = String(rawBuyerName || buyer?.name || 'Customer').trim();
      const buyerEmail = buyer?.email || 'customer@example.com';

      const lineItems: BillingLineItem[] = [];
      for (const reqItem of items) {
        const prodId = Number(reqItem?.productId);
        const qty = Math.floor(Number(reqItem?.quantity));
        if (!Number.isFinite(prodId) || !Number.isFinite(qty) || qty <= 0 || qty > 999) {
          return res.status(400).json({ error: 'Invalid item quantity or product' });
        }
        const product = db.products.find((p: any) => p.id === prodId);
        if (!product) {
          return res.status(404).json({ error: `Product #${prodId} not found` });
        }
        const vendor = db.vendors.find((v: any) => v.id === product.vendorId) || {
          id: 1,
          storeName: 'TechPro Official Store',
        };
        const unitPrice = Number(product.price);
        lineItems.push({
          productId: product.id,
          name: product.name,
          quantity: qty,
          unitPrice,
          lineTotal: Math.round((unitPrice * qty + Number.EPSILON) * 100) / 100,
          vendorId: vendor.id,
          vendorName: vendor.storeName,
        });
      }

      const totals = calculateTotals(lineItems);
      const safeLast4 = String(cardLast4 || '').replace(/\D/g, '').slice(-4);
      const paymentMethodLabel = formatPaymentMethodLabel(cleanMethod, safeLast4);
      const decision = evaluatePaymentAttempt({
        paymentMethod: cleanMethod,
        total: totals.total,
        cardLast4: safeLast4,
        simulateOutcome,
      });

      const now = new Date();
      const nowIso = now.toISOString();
      const nextOrderId =
        db.orders.reduce((max: number, o: any) => Math.max(max, Number(o.id) || 0), 0) + 1;
      const nextInvoiceId =
        db.invoices.reduce((max: number, inv: any) => Math.max(max, Number(inv.id) || 0), 0) + 1;
      const invoiceNumber = formatInvoiceNumber(nextOrderId, now);

      const newOrder = {
        id: nextOrderId,
        userId: numericUserId,
        subtotal: totals.subtotal,
        shippingFee: totals.shipping,
        totalAmount: totals.total,
        status: decision.status,
        paymentMethod: cleanMethod,
        paymentMethodLabel,
        paymentStatus: decision.paymentStatus,
        failureReason: decision.failureReason,
        shippingAddress: cleanAddress,
        invoiceId: nextInvoiceId,
        invoiceNumber,
        createdAt: nowIso,
      };
      db.orders.push(newOrder);

      let nextOrderItemId =
        db.orderItems.reduce((max: number, oi: any) => Math.max(max, Number(oi.id) || 0), 0) + 1;
      for (const li of lineItems) {
        db.orderItems.push({
          id: nextOrderItemId++,
          orderId: newOrder.id,
          productId: li.productId,
          quantity: li.quantity,
          price: li.unitPrice,
        });
      }

      // Always generate an invoice / receipt record (PAID on success, FAILED on insufficient funds)
      const newInvoice = {
        id: nextInvoiceId,
        invoiceNumber,
        orderId: newOrder.id,
        userId: numericUserId,
        buyerName,
        buyerEmail,
        shippingAddress: cleanAddress,
        paymentMethod: cleanMethod,
        paymentMethodLabel,
        status: decision.ok ? 'PAID' : 'FAILED',
        failureReason: decision.failureReason,
        subtotal: totals.subtotal,
        shipping: totals.shipping,
        tax: totals.tax,
        total: totals.total,
        items: lineItems,
        issuedAt: nowIso,
      };
      db.invoices.push(newInvoice);

      // Group items by vendor so every seller receives an automatic notification message
      const vendorBuckets = new Map<number, { vendorName: string; total: number; itemCount: number }>();
      for (const li of lineItems) {
        const current = vendorBuckets.get(li.vendorId) || {
          vendorName: li.vendorName,
          total: 0,
          itemCount: 0,
        };
        current.total += li.lineTotal;
        current.itemCount += li.quantity;
        vendorBuckets.set(li.vendorId, current);
      }

      let nextMsgId =
        db.messages.reduce((max: number, m: any) => Math.max(max, Number(m.id) || 0), 0) + 1;
      const createdSellerMessages: any[] = [];

      for (const [vendorId, bucket] of vendorBuckets.entries()) {
        const content = buildSellerMessageContent({
          orderId: newOrder.id,
          invoiceNumber,
          buyerName,
          buyerEmail,
          vendorName: bucket.vendorName,
          vendorTotal: bucket.total,
          itemCount: bucket.itemCount,
          paymentMethodLabel,
          outcome: decision.status,
          failureReason: decision.failureReason,
        });

        const sellerMsg = {
          id: nextMsgId++,
          orderId: newOrder.id,
          invoiceId: newInvoice.id,
          invoiceNumber,
          recipientRole: 'VENDOR',
          vendorId,
          recipientName: bucket.vendorName,
          type: content.type,
          subject: content.subject,
          body: content.body,
          amount: Math.round((bucket.total + Number.EPSILON) * 100) / 100,
          failureReason: decision.failureReason,
          read: false,
          createdAt: nowIso,
        };
        db.messages.push(sellerMsg);
        createdSellerMessages.push(sellerMsg);
      }

      // Automatic buyer notification message
      const buyerContent = buildBuyerMessageContent({
        orderId: newOrder.id,
        invoiceNumber,
        buyerName,
        total: totals.total,
        paymentMethodLabel,
        outcome: decision.status,
        failureReason: decision.failureReason,
      });
      const buyerMsg = {
        id: nextMsgId++,
        orderId: newOrder.id,
        invoiceId: newInvoice.id,
        invoiceNumber,
        recipientRole: 'CUSTOMER',
        userId: numericUserId,
        recipientName: buyerName,
        type: buyerContent.type,
        subject: buyerContent.subject,
        body: buyerContent.body,
        amount: totals.total,
        failureReason: decision.failureReason,
        read: false,
        createdAt: nowIso,
      };
      db.messages.push(buyerMsg);

      // Clear cart ONLY on successful payment; keep cart intact on failed (insufficient funds) attempts
      if (decision.ok) {
        const cart = db.carts.find((c: any) => c.userId === numericUserId);
        if (cart) {
          db.cartItems = db.cartItems.filter((ci: any) => ci.cartId !== cart.id);
        }
      }

      saveDb(db);

      if (!decision.ok) {
        return res.status(402).json({
          success: false,
          error: `Payment failed: ${decision.failureReason}`,
          failureReason: decision.failureReason,
          orderId: newOrder.id,
          order: newOrder,
          invoice: newInvoice,
          sellerMessages: createdSellerMessages,
          buyerMessage: buyerMsg,
        });
      }

      return res.json({
        success: true,
        orderId: newOrder.id,
        order: newOrder,
        invoice: newInvoice,
        sellerMessages: createdSellerMessages,
        buyerMessage: buyerMsg,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/orders/:userId', (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const db = getDb();
      const orders = db.orders
        .filter((o: any) => o.userId === userId)
        .map((o: any) => ({
          ...o,
          Invoice: db.invoices.find((inv: any) => inv.orderId === o.id) || null,
          OrderItem: db.orderItems
            .filter((oi: any) => oi.orderId === o.id)
            .map((oi: any) => ({
              ...oi,
              Product: db.products.find((p: any) => p.id === oi.productId)
            }))
        }))
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/invoices', (req, res) => {
    try {
      const db = getDb();
      const invoices = [...db.invoices].sort(
        (a: any, b: any) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
      );
      res.json(invoices);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/invoices/:userId', (req, res) => {
    try {
      const userId = Number(req.params.userId);
      const db = getDb();
      const invoices = db.invoices
        .filter((inv: any) => inv.userId === userId)
        .sort((a: any, b: any) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());
      res.json(invoices);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/messages', (req, res) => {
    try {
      const { recipientRole, vendorId, userId, type } = req.query;
      const db = getDb();
      let messages = [...db.messages];
      if (recipientRole) {
        messages = messages.filter((m: any) => m.recipientRole === String(recipientRole));
      }
      if (vendorId !== undefined && vendorId !== '') {
        messages = messages.filter((m: any) => Number(m.vendorId) === Number(vendorId));
      }
      if (userId !== undefined && userId !== '') {
        messages = messages.filter((m: any) => Number(m.userId) === Number(userId));
      }
      if (type && type !== 'ALL') {
        messages = messages.filter((m: any) => m.type === String(type));
      }
      messages.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(messages);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/messages/:id/read', (req, res) => {
    try {
      const msgId = Number(req.params.id);
      const db = getDb();
      const msg = db.messages.find((m: any) => m.id === msgId);
      if (!msg) return res.status(404).json({ error: 'Message not found' });
      msg.read = true;
      saveDb(db);
      res.json(msg);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/messages/read-all', (req, res) => {
    try {
      const { recipientRole, vendorId, userId } = req.body || {};
      const db = getDb();
      let updated = 0;
      for (const m of db.messages) {
        const matchesRole = !recipientRole || m.recipientRole === recipientRole;
        const matchesVendor = vendorId === undefined || Number(m.vendorId) === Number(vendorId);
        const matchesUser = userId === undefined || Number(m.userId) === Number(userId);
        if (matchesRole && matchesVendor && matchesUser && !m.read) {
          m.read = true;
          updated += 1;
        }
      }
      saveDb(db);
      res.json({ updated });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/transactions', (req, res) => {
    try {
      const db = getDb();
      const transactions = db.orders
        .map((o: any) => {
          const userRecord = db.users.find((u: any) => u.id === o.userId);
          return {
            ...o,
            User: userRecord
              ? { id: userRecord.id, name: userRecord.name, email: userRecord.email, role: userRecord.role }
              : undefined,
            Invoice: db.invoices.find((inv: any) => inv.orderId === o.id) || null,
            items: db.orderItems
              .filter((oi: any) => oi.orderId === o.id)
              .map((oi: any) => ({
                ...oi,
                Product: db.products.find((p: any) => p.id === oi.productId)
              }))
          };
        })
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(transactions);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vendor stats
  app.get('/api/vendor/stats/:vendorId', (req, res) => {
    try {
      const vendorId = Number(req.params.vendorId);
      const db = getDb();
      const productsCount = db.products.filter((p: any) => Number(p.vendorId) === vendorId).length;
      const metrics = calculateRevenueMetrics(db.orders);
      const unreadMessagesCount = db.messages.filter(
        (m: any) => m.recipientRole === 'VENDOR' && Number(m.vendorId) === vendorId && !m.read
      ).length;
      res.json({
        productsCount,
        totalSales: metrics.totalRevenue,
        completedOrdersCount: metrics.completedCount,
        failedOrdersCount: metrics.failedCount,
        pendingOrdersCount: metrics.pendingCount,
        unreadMessagesCount,
        rating: 4.85
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false }
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on port ${PORT}.`);
  });
}

startServer();
