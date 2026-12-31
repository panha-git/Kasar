"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buildVariantSku,
  CATEGORIES,
  FREE_SHIPPING_THRESHOLD,
  getVariantPrice,
  getVariantStock,
} from "@/data/catalog";
import { DEMO_ORDERS, DEMO_PROMO_CODES, DEMO_REVIEWS } from "@/data/demo-commerce";
import { DEMO_PRODUCTS, DEMO_STORES, RETIRED_DEMO_PRODUCT_IDS } from "@/data/demo-products";
import { distributeVariantStock, makeVariantIds, normalizeStoredProduct } from "@/lib/product-model.mjs";
import type {
  CartItem,
  Category,
  MainTab,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  ProductReview,
  ShippingAddress,
  SortOption,
  StoreInfo,
  ThemeChoice,
  ToastMessage,
  ToastTone,
  UserProfile,
} from "@/types/store";

const STORAGE_KEYS = {
  products: "kesar_products_v8",
  cart: "kesar_cart_v2",
  wishlist: "kesar_wishlist_v2",
  viewed: "kesar_viewed_v2",
  orders: "kesar_orders_v2",
  reviews: "kesar_reviews_v2",
  promo: "kesar_promo_v1",
  theme: "kesar_theme",
  compare: "kesar_compare_v2",
  legacyUser: "kesar_user_v2",
};

const DEFAULT_USER: UserProfile = {
  name: "Guest",
  email: "",
  role: "guest",
  avatarInitials: "G",
  city: "Phnom Penh",
};

const DEVELOPMENT_DEMO_MODE = process.env.NODE_ENV === "development";
const SEEDED_PRODUCT_IDS = new Set([
  ...DEMO_PRODUCTS.map((product) => product.id),
  ...RETIRED_DEMO_PRODUCT_IDS,
]);

function isStoredProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Partial<Product>;
  return typeof product.id === "string" &&
    typeof product.title === "string" &&
    typeof product.store_id === "string" &&
    typeof product.category_id === "string" &&
    typeof product.photo === "string" &&
    Array.isArray(product.sizes) &&
    product.sizes.every((size) => Array.isArray(size) && typeof size[0] === "string" && Number.isFinite(size[1])) &&
    Array.isArray(product.colors) &&
    product.colors.every((color) => Array.isArray(color) && color.length >= 3 && color.every((part) => typeof part === "string")) &&
    typeof product.base === "number" && Number.isFinite(product.base) &&
    typeof product.stock === "number" && Number.isFinite(product.stock) &&
    typeof product.sku === "string";
}

function readStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return typeof item.key === "string" &&
    typeof item.productId === "string" &&
    Number.isSafeInteger(item.sizeIndex) && Number(item.sizeIndex) >= 0 &&
    Number.isSafeInteger(item.colorIndex) && Number(item.colorIndex) >= 0 &&
    Number.isSafeInteger(item.qty) && Number(item.qty) > 0;
}

function isOrderRecord(value: unknown): value is Order {
  if (!value || typeof value !== "object") return false;
  const order = value as Partial<Order>;
  const address = order.shipping;
  return typeof order.id === "string" &&
    typeof order.createdAt === "string" &&
    ["confirmed", "packed", "shipped", "delivered", "cancelled"].includes(String(order.status)) &&
    Array.isArray(order.items) &&
    order.items.every((item) => item && typeof item.productId === "string" && typeof item.title === "string" && Number.isFinite(item.unitPrice) && Number.isSafeInteger(item.qty) && item.qty > 0) &&
    typeof order.total === "number" && Number.isFinite(order.total) &&
    Boolean(address && typeof address.fullName === "string" && typeof address.email === "string" && typeof address.city === "string");
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
  promoLabel: string | null;
}

interface StoreContextValue {
  isHydrated: boolean;
  categories: Category[];
  stores: StoreInfo[];
  products: Product[];
  allProducts: Product[];
  filteredProducts: Product[];
  reviews: ProductReview[];
  orders: Order[];

  // Filters & navigation
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  search: string;
  setSearch: (q: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (catId: string | null) => void;
  selectedStore: string | null;
  setSelectedStore: (storeId: string | null) => void;
  onlyFeatured: boolean;
  setOnlyFeatured: (v: boolean) => void;
  onlyInStock: boolean;
  setOnlyInStock: (v: boolean) => void;
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  resetFilters: () => void;
  browseStore: (storeId: string) => void;

  // Cart & Promo
  cart: CartItem[];
  promoCode: string | null;
  cartSummary: CartSummary;
  addToCart: (
    productId: string,
    sizeIndex?: number,
    colorIndex?: number,
    qty?: number,
    silent?: boolean
  ) => boolean;
  updateCartQty: (key: string, nextQty: number) => void;
  removeFromCart: (key: string) => void;
  moveCartToWishlist: (key: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  buyNow: (productId: string, sizeIndex: number, colorIndex: number, qty: number) => void;

  // Likes & Recently Viewed
  wishlist: string[];
  viewedIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recordProductView: (productId: string) => void;
  clearSavedLikesAndViews: () => void;

  // Compare (up to 3 products from the same category)
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  isCompared: (productId: string) => boolean;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;

  // Quick View
  quickViewProductId: string | null;
  quickViewColorIndex: number;
  openQuickView: (productId: string, colorIndex?: number) => void;
  closeQuickView: () => void;

  // Orders & Reviews
  placeOrder: (
    shipping: ShippingAddress,
    paymentMethod: "card" | "kesar_pay" | "cod",
    paymentSummary: string
  ) => { ok: boolean; order?: Order; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string) => void;
  reorderOrder: (orderId: string) => void;
  addReview: (
    productId: string,
    rating: number,
    title: string,
    body: string
  ) => void;

  // Seller Studio actions
  restockProduct: (productId: string, amount: number) => void;
  addProduct: (
    product: Omit<
      Product,
      | "id"
      | "dataOrigin"
      | "demoKey"
      | "variantIds"
      | "published"
      | "rating"
      | "reviews"
      | "variants"
      | "variantStock"
      | "deliveryFee"
      | "freeDeliveryOver"
      | "deliveryEstimate"
      | "returnPolicy"
      | "specs"
    > & { published?: boolean }
  ) => Product | null;
  updateProduct: (productId: string, updates: Pick<Product, "title" | "base" | "category_id" | "store_id" | "photo" | "featured" | "published" | "sku" | "desc" | "sizes" | "colors">) => boolean;
  archiveProduct: (productId: string, archived: boolean) => void;
  setProductPublished: (productId: string, published: boolean) => void;
  addDemoProducts: () => { inserted: number; skipped: number };
  clearDemoProducts: () => { removed: number };

  // Drawers & Modals
  selectedProductId: string | null;
  openProduct: (productId: string) => void;
  closeProduct: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  welcomeOpen: boolean;
  setWelcomeOpen: (open: boolean) => void;

  // User & Theme
  user: UserProfile;
  resetLocalProfile: () => void;
  chooseRole: (role: "buyer" | "seller") => void;
  theme: ThemeChoice;
  resolvedTheme: "light" | "dark";
  setThemeChoice: (choice: ThemeChoice) => void;
  toggleTheme: () => void;

  // Toasts
  toasts: ToastMessage[];
  pushToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function applyThemeToDom(choice: ThemeChoice) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (choice === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (meta) meta.setAttribute("content", "dark");
  } else if (choice === "system") {
    document.documentElement.setAttribute("data-theme", "system");
    if (meta) meta.setAttribute("content", "light dark");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    if (meta) meta.setAttribute("content", "light");
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const checkoutSubmissionLock = useRef(false);

  const [products, setProducts] = useState<Product[]>(DEVELOPMENT_DEMO_MODE ? DEMO_PRODUCTS : []);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>(DEVELOPMENT_DEMO_MODE ? DEMO_ORDERS.map((order) => ({ ...order, dataOrigin: "demo" })) : []);
  const [reviews, setReviews] = useState<ProductReview[]>(DEVELOPMENT_DEMO_MODE ? DEMO_REVIEWS : []);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [promoCode, setPromoCode] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<MainTab>("shop");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [quickViewColorIndex, setQuickViewColorIndex] = useState<number>(0);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  const [theme, setTheme] = useState<ThemeChoice>("light");
  const [systemDark, setSystemDark] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    let cancelled = false;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");

    const onMqChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onMqChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.theme) {
        const next: ThemeChoice =
          e.newValue === "dark"
            ? "dark"
            : e.newValue === "system"
              ? "system"
              : "light";
        setTheme(next);
        applyThemeToDom(next);
      }
    };
    window.addEventListener("storage", onStorage);

    Promise.resolve().then(() => {
      if (cancelled) return;
      const storedProducts = DEVELOPMENT_DEMO_MODE
        ? safeRead<unknown>(STORAGE_KEYS.products, null)
        : null;
      const rawProducts = storedProducts ?? (DEVELOPMENT_DEMO_MODE ? DEMO_PRODUCTS : []);
      const normalizedProducts = Array.isArray(rawProducts)
        ? rawProducts.filter(isStoredProduct).map((product) => normalizeStoredProduct(product, SEEDED_PRODUCT_IDS, RETIRED_DEMO_PRODUCT_IDS))
        : [];
      const availableProducts = DEVELOPMENT_DEMO_MODE ? normalizedProducts : [];
      const availableIds = new Set(availableProducts.map((product) => product.id));
      setProducts(availableProducts);
      const storedCart = safeRead<unknown>(STORAGE_KEYS.cart, []);
      const cartItems = Array.isArray(storedCart) ? storedCart.filter(isCartItem) : [];
      setCart(cartItems.filter((item) => !DEVELOPMENT_DEMO_MODE || availableIds.has(item.productId)));
      const storedWishlist = readStringList(safeRead<unknown>(STORAGE_KEYS.wishlist, []));
      setWishlist(storedWishlist.filter((id) => !DEVELOPMENT_DEMO_MODE || availableIds.has(id)));
      const storedViewedIds = readStringList(safeRead<unknown>(STORAGE_KEYS.viewed, []));
      setViewedIds(storedViewedIds.filter((id) => !DEVELOPMENT_DEMO_MODE || availableIds.has(id)));
      const storedCompareIds = readStringList(safeRead<unknown>(STORAGE_KEYS.compare, []));
      setCompareIds(storedCompareIds.filter((id) => !DEVELOPMENT_DEMO_MODE || availableIds.has(id)).slice(0, 3));
      const rawOrders = DEVELOPMENT_DEMO_MODE
        ? safeRead<unknown>(STORAGE_KEYS.orders, DEMO_ORDERS)
        : [];
      const storedOrders = Array.isArray(rawOrders) ? rawOrders.filter(isOrderRecord) : [];
      setOrders(DEVELOPMENT_DEMO_MODE ? storedOrders.map((order) => ({ ...order, dataOrigin: "demo" })) : []);
      const rawReviews = DEVELOPMENT_DEMO_MODE ? safeRead<unknown>(STORAGE_KEYS.reviews, DEMO_REVIEWS) : [];
      const storedReviews = Array.isArray(rawReviews)
        ? rawReviews.filter((review): review is ProductReview => Boolean(review && typeof review === "object" && typeof review.id === "string" && typeof review.productId === "string" && typeof review.author === "string" && Number.isFinite(review.rating) && typeof review.body === "string"))
        : [];
      setReviews(storedReviews);
      setUser(DEFAULT_USER);
      const savedPromo = DEVELOPMENT_DEMO_MODE ? safeRead<unknown>(STORAGE_KEYS.promo, null) : null;
      setPromoCode(typeof savedPromo === "string" && Object.hasOwn(DEMO_PROMO_CODES, savedPromo) ? savedPromo : null);
      try {
        window.localStorage.removeItem(STORAGE_KEYS.legacyUser);
      } catch {
        // Remove only the old local profile record; other browser state is preserved.
      }
      setSystemDark(mq.matches);

      try {
        const savedTheme = window.localStorage.getItem(STORAGE_KEYS.theme);
        if (savedTheme === "dark" || savedTheme === "system") {
          setTheme(savedTheme);
          applyThemeToDom(savedTheme);
        } else {
          setTheme("light");
          applyThemeToDom("light");
        }
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
    });

    return () => {
      cancelled = true;
      mq.removeEventListener("change", onMqChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !DEVELOPMENT_DEMO_MODE) return;
    safeWrite(STORAGE_KEYS.products, products);
  }, [hydrated, products]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.cart, cart);
  }, [hydrated, cart]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.wishlist, wishlist);
  }, [hydrated, wishlist]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.viewed, viewedIds);
  }, [hydrated, viewedIds]);

  useEffect(() => {
    if (!hydrated) return;
    safeWrite(STORAGE_KEYS.compare, compareIds);
  }, [hydrated, compareIds]);

  useEffect(() => {
    if (!hydrated || !DEVELOPMENT_DEMO_MODE) return;
    safeWrite(STORAGE_KEYS.orders, orders);
  }, [hydrated, orders]);

  useEffect(() => {
    if (!hydrated || !DEVELOPMENT_DEMO_MODE) return;
    safeWrite(STORAGE_KEYS.reviews, reviews);
  }, [hydrated, reviews]);

  useEffect(() => {
    if (!hydrated || !DEVELOPMENT_DEMO_MODE) return;
    safeWrite(STORAGE_KEYS.promo, promoCode);
  }, [hydrated, promoCode]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastTone = "ok") => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const resolvedTheme: "light" | "dark" =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  const setThemeChoice = useCallback(
    (choice: ThemeChoice) => {
      setTheme(choice);
      applyThemeToDom(choice);
      try {
        if (choice === "light") {
          window.localStorage.removeItem(STORAGE_KEYS.theme);
        } else {
          window.localStorage.setItem(STORAGE_KEYS.theme, choice);
        }
      } catch {
        // still applied to DOM
      }
      pushToast(
        choice === "system"
          ? "Theme synced with system preference"
          : `Switched to ${choice} theme`,
        "info"
      );
    },
    [pushToast]
  );

  const toggleTheme = useCallback(() => {
    const target: ThemeChoice = resolvedTheme === "dark" ? "light" : "dark";
    setThemeChoice(target);
  }, [resolvedTheme, setThemeChoice]);

  const resetLocalProfile = useCallback(() => {
    setUser(DEFAULT_USER);
  }, []);

  const chooseRole = useCallback(
    (role: "buyer" | "seller") => {
      setUser({
        ...DEFAULT_USER,
        name: role === "seller" ? "Seller preview" : "Buyer preview",
        role,
        avatarInitials: role === "seller" ? "SP" : "BP",
      });
      setWelcomeOpen(false);
      pushToast(role === "seller" ? "Opened seller preview" : "Opened buyer marketplace preview", "info");
    },
    [pushToast]
  );

  const handleSetWelcomeOpen = useCallback((open: boolean) => {
    setWelcomeOpen(open);
  }, []);

  const resetFilters = useCallback(() => {
    setSearch("");
    setSelectedCategory(null);
    setSelectedStore(null);
    setOnlyFeatured(false);
    setOnlyInStock(false);
    setSortBy("featured");
  }, []);

  const browseStore = useCallback((storeId: string) => {
    setSelectedStore(storeId);
    setSelectedCategory(null);
    setActiveTab("shop");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const storeMap = new Map(DEMO_STORES.map((s) => [s.id, s]));
    const catMap = new Map(CATEGORIES.map((c) => [c.id, c]));

    const list = products.filter((p) => {
      if (p.archived || !p.published) return false;
      if (selectedCategory && p.category_id !== selectedCategory) return false;
      if (selectedStore && p.store_id !== selectedStore) return false;
      if (onlyFeatured && !p.featured) return false;
      if (onlyInStock && p.stock <= 0) return false;
      if (q) {
        const storeName = storeMap.get(p.store_id)?.name ?? "";
        const catName = catMap.get(p.category_id)?.name_en ?? "";
        const haystack =
          `${p.title} ${p.desc} ${p.sku} ${p.material} ${storeName} ${catName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.base - b.base);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.base - a.base);
        break;
      case "rating":
        sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || b.reviews - a.reviews);
        break;
      case "reviews":
        sorted.sort((a, b) => b.reviews - a.reviews);
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviews - a.reviews);
        break;
    }
    return sorted;
  }, [products, search, selectedCategory, selectedStore, onlyFeatured, onlyInStock, sortBy]);

  const addToCart = useCallback(
    (
      productId: string,
      sizeIndex = 0,
      colorIndex = 0,
      qty = 1,
      silent = false
    ): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.archived || !product.published) return false;

      const safeSizeIdx = Math.min(Math.max(0, sizeIndex), product.sizes.length - 1);
      const safeColorIdx = Math.min(Math.max(0, colorIndex), product.colors.length - 1);
      const variantAvailable = getVariantStock(product, safeSizeIdx, safeColorIdx);

      if (variantAvailable <= 0) {
        pushToast("Selected variant is currently out of stock", "warn");
        return false;
      }

      const sizeLabel = product.sizes[safeSizeIdx]?.[0] ?? "STD";
      const colorName = product.colors[safeColorIdx]?.[0] ?? "Default";
      const key = `${productId}__${sizeLabel}__${colorName}`;

      const currentVariantQtyInCart = cart
        .filter((i) => i.key === key)
        .reduce((acc, i) => acc + i.qty, 0);

      if (currentVariantQtyInCart + qty > variantAvailable) {
        pushToast(
          `Only ${variantAvailable} available for ${sizeLabel} · ${colorName}`,
          "warn"
        );
        return false;
      }

      setCart((prev) => {
        const idx = prev.findIndex((item) => item.key === key);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], qty: updated[idx].qty + qty };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            productId,
            sizeIndex: safeSizeIdx,
            colorIndex: safeColorIdx,
            qty,
          },
        ];
      });

      if (!silent) {
        pushToast(`Added ${product.title} (${sizeLabel}, ${colorName}) to bag`, "ok");
      }
      return true;
    },
    [products, cart, pushToast]
  );

  const updateCartQty = useCallback(
    (key: string, nextQty: number) => {
      if (nextQty <= 0) {
        setCart((prev) => prev.filter((item) => item.key !== key));
        return;
      }
      const target = cart.find((item) => item.key === key);
      if (!target) return;
      const product = products.find((p) => p.id === target.productId);
      if (!product) return;

      const available = getVariantStock(product, target.sizeIndex, target.colorIndex);
      if (nextQty > available) {
        pushToast(`Maximum stock (${available}) reached for this variant`, "warn");
        return;
      }

      setCart((prev) =>
        prev.map((item) => (item.key === key ? { ...item, qty: nextQty } : item))
      );
    },
    [cart, products, pushToast]
  );

  const removeFromCart = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      pushToast("Removed item from bag", "info");
    },
    [pushToast]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) pushToast(`Removed ${product.title} from Liked`, "info");
          return prev.filter((id) => id !== productId);
        }
        if (product) pushToast(`Saved ${product.title} to Liked`, "ok");
        return [productId, ...prev];
      });
    },
    [products, pushToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const recordProductView = useCallback((productId: string) => {
    setViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 20);
      return next;
    });
  }, []);

  const clearSavedLikesAndViews = useCallback(() => {
    setWishlist([]);
    setViewedIds([]);
    pushToast("Cleared saved liked items and viewing history", "info");
  }, [pushToast]);

  const toggleCompare = useCallback(
    (productId: string) => {
      const target = products.find((p) => p.id === productId);
      if (!target) return;
      if (compareIds.includes(productId)) {
        setCompareIds((prev) => prev.filter((id) => id !== productId));
        pushToast(`Removed ${target.title} from compare`, "info");
        return;
      }
      if (compareIds.length > 0) {
        const first = products.find((p) => p.id === compareIds[0]);
        if (first && first.category_id !== target.category_id) {
          const catName =
            CATEGORIES.find((c) => c.id === first.category_id)?.name_en ??
            "the same category";
          pushToast(
            `Compare up to 3 items from ${catName} only. Clear compare to switch categories.`,
            "warn"
          );
          return;
        }
      }
      if (compareIds.length >= 3) {
        pushToast("You can compare up to 3 products at once.", "warn");
        return;
      }
      const nextCount = compareIds.length + 1;
      setCompareIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
      pushToast(`Added ${target.title} to compare (${nextCount}/3)`, "ok");
    },
    [compareIds, products, pushToast]
  );

  const isCompared = useCallback(
    (productId: string) => compareIds.includes(productId),
    [compareIds]
  );

  const removeFromCompare = useCallback((productId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    setCompareOpen(false);
    pushToast("Cleared comparison list", "info");
  }, [pushToast]);

  const openQuickView = useCallback((productId: string, colorIndex = 0) => {
    setQuickViewColorIndex(colorIndex);
    setQuickViewProductId(productId);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProductId(null);
    setQuickViewColorIndex(0);
  }, []);

  const moveCartToWishlist = useCallback(
    (key: string) => {
      const target = cart.find((item) => item.key === key);
      if (!target) return;
      setCart((prev) => prev.filter((item) => item.key !== key));
      setWishlist((prev) =>
        prev.includes(target.productId) ? prev : [target.productId, ...prev]
      );
      pushToast("Saved item to Liked", "info");
    },
    [cart, pushToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
  }, []);

  const applyPromoCode = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Enter a promo code (try KESAR10 or FREESHIP)" };
      }
      if (!DEVELOPMENT_DEMO_MODE) {
        return { ok: false, message: "Promotions are unavailable until marketplace services are connected." };
      }
      const promo = DEMO_PROMO_CODES[normalized];
      if (!promo) {
        pushToast(`Code "${normalized}" is not valid`, "err");
        return {
          ok: false,
          message: "Invalid code. Try KESAR10, SAFFRON15, FREESHIP, or SAVE20.",
        };
      }
      setPromoCode(normalized);
      pushToast(`Applied ${normalized}: ${promo.label}`, "ok");
      return { ok: true, message: promo.label };
    },
    [pushToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    pushToast("Promo code removed", "info");
  }, [pushToast]);

  const cartSummary = useMemo<CartSummary>(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    let itemCount = 0;
    let subtotal = 0;

    for (const item of cart) {
      const product = productMap.get(item.productId);
      if (!product) continue;
      itemCount += item.qty;
      subtotal += getVariantPrice(product, item.sizeIndex) * item.qty;
    }

      const promo = promoCode ? DEMO_PROMO_CODES[promoCode] : undefined;
    let discount = 0;
    if (promo && subtotal > 0) {
      if (promo.type === "percent") {
        discount = Math.round(subtotal * (promo.value / 100) * 100) / 100;
      } else if (promo.type === "fixed") {
        discount = subtotal >= 120 ? promo.value : 0;
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const freeShipByThreshold = subtotal >= FREE_SHIPPING_THRESHOLD;
    const freeShipByPromo = promo?.type === "freeship";
    const shippingCost =
      itemCount === 0 ? 0 : freeShipByThreshold || freeShipByPromo ? 0 : 6;
    const tax = Math.round(afterDiscount * 0.08 * 100) / 100;
    const total = Math.round((afterDiscount + shippingCost + tax) * 100) / 100;
    const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

    return {
      itemCount,
      subtotal,
      discount,
      shippingCost,
      tax,
      total,
      freeShippingRemaining,
      promoLabel: promo?.label ?? null,
    };
  }, [cart, products, promoCode]);

  const buyNow = useCallback(
    (productId: string, sizeIndex: number, colorIndex: number, qty: number) => {
      const ok = addToCart(productId, sizeIndex, colorIndex, qty, true);
      if (ok) {
        setSelectedProductId(null);
        setCartOpen(false);
        setCheckoutOpen(true);
      }
    },
    [addToCart]
  );

  const placeOrder = useCallback(
    (
      shipping: ShippingAddress,
      paymentMethod: "card" | "kesar_pay" | "cod",
      paymentSummary: string
    ) => {
      if (!DEVELOPMENT_DEMO_MODE) {
        return { ok: false, error: "Checkout is unavailable until KESAR connects its order and payment services." };
      }
      if (checkoutSubmissionLock.current) return { ok: false, error: "An order preview is already being saved." };
      checkoutSubmissionLock.current = true;
      const fail = (error: string): { ok: false; error: string } => {
        checkoutSubmissionLock.current = false;
        return { ok: false, error };
      };
      if (cart.length === 0) {
        return fail("Your bag is empty.");
      }

      const productMap = new Map(products.map((p) => [p.id, p]));
      const snapshots: OrderItemSnapshot[] = [];
      const variantDeductions = new Map<string, number>(); // `${productId}|${s}:${c}`

      for (const item of cart) {
        const product = productMap.get(item.productId);
        if (!product || product.archived || !product.published) return fail("An item in your bag is no longer published. Remove it before checkout.");
        if (!Number.isSafeInteger(item.qty) || item.qty <= 0 || !product.sizes[item.sizeIndex] || !product.colors[item.colorIndex]) {
          return fail("An item in your bag has an invalid quantity or variant.");
        }
        const avail = getVariantStock(product, item.sizeIndex, item.colorIndex);
        if (item.qty > avail) {
          return fail(`Insufficient stock for ${product.title} (${avail} left).`);
        }
        const vKey = `${product.id}|${item.sizeIndex}:${item.colorIndex}`;
        const required = (variantDeductions.get(vKey) ?? 0) + item.qty;
        if (required > avail) return fail(`Insufficient stock for ${product.title} (${avail} left).`);
        variantDeductions.set(vKey, required);

        const sizeLabel = product.sizes[item.sizeIndex]?.[0] ?? "STD";
        const color = product.colors[item.colorIndex] ?? product.colors[0];
        snapshots.push({
          productId: product.id,
          title: product.title,
          sku: buildVariantSku(product, item.sizeIndex, item.colorIndex),
          sizeLabel,
          colorName: color[0],
          colorHex: color[1],
          colorBg: color[2],
          icon: product.icon,
          isBottle: product.isBottle,
          unitPrice: getVariantPrice(product, item.sizeIndex),
          qty: item.qty,
        });
      }

      const expressFee =
        shipping.deliveryMethod === "express" && promoCode !== "FREESHIP" ? 14 : 0;
      const finalShipping =
        shipping.deliveryMethod === "express" ? expressFee : cartSummary.shippingCost;
      const afterDiscount = Math.max(0, cartSummary.subtotal - cartSummary.discount);
      const finalTax = Math.round(afterDiscount * 0.08 * 100) / 100;
      const finalTotal =
        Math.round((afterDiscount + finalShipping + finalTax) * 100) / 100;

      const orderId = `KSR-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const newOrder: Order = {
        id: orderId,
        dataOrigin: "demo",
        createdAt: new Date().toISOString(),
        status: "confirmed",
        items: snapshots,
        subtotal: cartSummary.subtotal,
        discount: cartSummary.discount,
        promoCode,
        shippingCost: finalShipping,
        tax: finalTax,
        total: finalTotal,
        shipping,
        paymentMethod,
        paymentSummary,
      };

      setProducts((prev) =>
        prev.map((p) => {
          let changed = false;
          const nextVariantStock = { ...p.variantStock };
          for (const [vKey, used] of variantDeductions.entries()) {
            const [pid, sc] = vKey.split("|");
            if (pid === p.id) {
              changed = true;
              const cur = nextVariantStock[sc] ?? 0;
              nextVariantStock[sc] = Math.max(0, cur - used);
            }
          }
          if (!changed) return p;
          const nextTotal = Object.values(nextVariantStock).reduce((s, n) => s + n, 0);
          return { ...p, variantStock: nextVariantStock, stock: nextTotal };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      setPromoCode(null);
      pushToast(`Demo order ${orderId} saved locally. No payment was processed.`, "info");
      checkoutSubmissionLock.current = false;
      return { ok: true, order: newOrder };
    },
    [cart, products, cartSummary, promoCode, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      if (!DEVELOPMENT_DEMO_MODE) return;
      const order = orders.find((o) => o.id === orderId);
      const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
        confirmed: "packed",
        packed: "shipped",
        shipped: "delivered",
      };
      if (!order || nextStatus[order.status] !== status) {
        pushToast("That order status change is not available.", "warn");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId && nextStatus[o.status] === status ? { ...o, status } : o))
      );
      pushToast(`Order ${orderId} updated to ${status}`, "info");
    },
    [orders, pushToast]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      if (!DEVELOPMENT_DEMO_MODE) return;
      const target = orders.find((o) => o.id === orderId);
      if (!target || (target.status !== "confirmed" && target.status !== "packed")) {
        pushToast("Only confirmed or packed orders can be cancelled.", "warn");
        return;
      }
      setProducts((prev) =>
        prev.map((p) => {
          const matching = target.items.filter((i) => i.productId === p.id);
          if (matching.length === 0) return p;
          const nextVariantStock = { ...p.variantStock };
          for (const item of matching) {
            const sIdx = p.sizes.findIndex((s) => s[0] === item.sizeLabel);
            const cIdx = p.colors.findIndex((c) => c[0] === item.colorName);
            if (sIdx < 0 || cIdx < 0) continue;
            const sc = `${sIdx}:${cIdx}`;
            nextVariantStock[sc] = (nextVariantStock[sc] ?? 0) + item.qty;
          }
          const nextTotal = Object.values(nextVariantStock).reduce((s, n) => s + n, 0);
          return { ...p, variantStock: nextVariantStock, stock: nextTotal };
        })
      );
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o))
      );
      pushToast(`Order ${orderId} cancelled & inventory restored`, "warn");
    },
    [orders, pushToast]
  );

  const reorderOrder = useCallback(
    (orderId: string) => {
      if (!DEVELOPMENT_DEMO_MODE) {
        pushToast("Reordering is unavailable until account and order services are connected.", "warn");
        return;
      }
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;
      let addedCount = 0;
      for (const item of target.items) {
        const product = products.find((p) => p.id === item.productId);
        if (!product) continue;
        const sizeIdx = product.sizes.findIndex((s) => s[0] === item.sizeLabel);
        const colorIdx = product.colors.findIndex((c) => c[0] === item.colorName);
        if (sizeIdx < 0 || colorIdx < 0) continue;
        if (addToCart(product.id, sizeIdx, colorIdx, item.qty, true)) {
          addedCount += item.qty;
        }
      }
      if (addedCount > 0) {
        const requestedCount = target.items.reduce((sum, item) => sum + item.qty, 0);
        pushToast(
          addedCount === requestedCount
            ? `Added ${addedCount} item(s) from ${orderId} to your bag`
            : `Added ${addedCount} of ${requestedCount} items; some variants are unavailable`,
          addedCount === requestedCount ? "ok" : "warn"
        );
        setCartOpen(true);
      } else {
        pushToast("Items from that order are currently out of stock", "warn");
      }
    },
    [orders, products, addToCart, pushToast]
  );

  const addReview = useCallback(
    (productId: string, rating: number, title: string, body: string) => {
      if (!DEVELOPMENT_DEMO_MODE) {
        pushToast("Reviews are unavailable until verified accounts and orders are connected.", "warn");
        return false;
      }
      const newRev: ProductReview = {
        id: `rev_${Date.now()}`,
        productId,
        author: user.name,
        rating,
        date: new Date().toISOString().slice(0, 10),
        title: title.trim(),
        body: body.trim(),
        verified: false,
      };
      setReviews((prev) => [newRev, ...prev]);
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const totalScore = (p.rating ?? 0) * p.reviews + rating;
          const nextReviews = p.reviews + 1;
          const nextRating = Math.round((totalScore / nextReviews) * 10) / 10;
          return { ...p, reviews: nextReviews, rating: nextRating };
        })
      );
      pushToast("Thanks! Your review has been published", "ok");
    },
    [user, pushToast]
  );

  const restockProduct = useCallback(
    (productId: string, amount: number) => {
      if (!DEVELOPMENT_DEMO_MODE) {
        pushToast("Inventory changes are unavailable until seller services are connected.", "warn");
        return;
      }
      const prod = products.find((p) => p.id === productId);
      if (!prod || !Number.isSafeInteger(amount) || amount <= 0 || !Object.keys(prod.variantStock).length) {
        pushToast("Choose a product with variants and a positive whole-number quantity.", "warn");
        return;
      }
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextVariantStock = { ...p.variantStock };
          const keys = Object.keys(nextVariantStock);
          if (keys.length > 0) {
            const perKey = Math.floor(amount / keys.length);
            const remainder = amount % keys.length;
            keys.forEach((k, index) => {
              nextVariantStock[k] = (nextVariantStock[k] ?? 0) + perKey + (index < remainder ? 1 : 0);
            });
          }
          const nextTotal = Object.values(nextVariantStock).reduce((s, n) => s + n, 0);
          return { ...p, variantStock: nextVariantStock, stock: nextTotal };
        })
      );
      if (prod) {
        pushToast(`Added ${amount} units to ${prod.title}`, "ok");
      }
    },
    [products, pushToast]
  );

  const addProduct = useCallback(
    (
      input: Omit<
        Product,
        | "id"
        | "dataOrigin"
        | "demoKey"
        | "variantIds"
        | "published"
        | "rating"
        | "reviews"
        | "variants"
        | "variantStock"
        | "deliveryFee"
        | "freeDeliveryOver"
        | "deliveryEstimate"
        | "returnPolicy"
        | "specs"
      > & { published?: boolean }
    ): Product | null => {
      if (!DEVELOPMENT_DEMO_MODE) {
        pushToast("Product publishing is unavailable until seller services are connected.", "warn");
        return null;
      }
      if (!input.title.trim() || !input.sku.trim() || !Number.isFinite(input.base) || input.base < 0 || !input.sizes.length || !input.colors.length || products.some((product) => product.sku.toLowerCase() === input.sku.trim().toLowerCase())) {
        pushToast("Product could not be created. Check the name, unique SKU, price, and variants.", "warn");
        return null;
      }
      const variantKeys: string[] = [];
      for (let s = 0; s < input.sizes.length; s++) {
        for (let c = 0; c < input.colors.length; c++) {
          variantKeys.push(`${s}:${c}`);
        }
      }
      const variantStock = distributeVariantStock(input.stock, variantKeys);
      const totalStock = Object.values(variantStock).reduce((sum, n) => sum + n, 0);
      const primaryPhoto = input.photo || "/photos/products/furn_armchair.jpg";
      const productId = `p_custom_${crypto.randomUUID()}`;
      const created: Product = {
        ...input,
        id: productId,
      dataOrigin: "local",
        demoKey: undefined,
        published: input.published ?? true,
        isNew: true,
        photo: primaryPhoto,
        variants: input.colors.map(([colourName, swatchHex, softBg], idx) => ({
          colourName,
          swatchHex,
          softBg,
          images: idx === 0 ? [primaryPhoto] : [],
          skuCode:
            colourName
              .replace(/[^a-zA-Z0-9]/g, "")
              .toUpperCase()
              .slice(0, 3) || "DEF",
        })),
        rating: null,
        reviews: 0,
        stock: totalStock,
        variantStock,
        variantIds: makeVariantIds(productId, input.sizes, input.colors),
        deliveryFee: 6,
        freeDeliveryOver: FREE_SHIPPING_THRESHOLD,
        deliveryEstimate: "3–5 business days (tracked courier)",
        returnPolicy: "30-day free returns on unused items in original packaging.",
        specs: [
          ["Material", input.material],
          ["SKU prefix", input.sku],
          [input.sizeLabel, input.sizes.map((s) => s[0]).join(", ")],
          ["Available colours", input.colors.map((c) => c[0]).join(", ")],
        ],
      };
      setProducts((prev) => [created, ...prev]);
      pushToast(`Added "${created.title}" to this browser's local preview`, "info");
      return created;
    },
    [products, pushToast]
  );

  const updateProduct = useCallback((productId: string, updates: Pick<Product, "title" | "base" | "category_id" | "store_id" | "photo" | "featured" | "published" | "sku" | "desc" | "sizes" | "colors">) => {
    const title = updates.title.trim();
    const sizes: Product["sizes"] = updates.sizes.map(([label, delta]) => [label.trim(), delta] as [string, number]).filter(([label]) => label.length > 0);
    const colors: Product["colors"] = updates.colors.map(([name, hex, bg]) => [name.trim(), hex, bg] as [string, string, string]).filter(([name]) => name.length > 0);
    if (!DEVELOPMENT_DEMO_MODE || !title || !updates.sku.trim() || products.some((product) => product.id !== productId && product.sku.toLowerCase() === updates.sku.trim().toLowerCase()) || !Number.isFinite(updates.base) || updates.base < 0 || !sizes.length || !colors.length || !CATEGORIES.some((category) => category.id === updates.category_id) || !DEMO_STORES.some((store) => store.id === updates.store_id)) return false;
    const currentProduct = products.find((product) => product.id === productId);
    if (!currentProduct) return false;
    const nextCartItems = new Map<string, CartItem>();
    let removedCartVariants = 0;
    for (const item of cart) {
      if (item.productId !== productId) {
        nextCartItems.set(item.key, item);
        continue;
      }
      const previousSize = currentProduct.sizes[item.sizeIndex]?.[0];
      const previousColor = currentProduct.colors[item.colorIndex]?.[0];
      const nextSizeIndex = sizes.findIndex(([label]) => label === previousSize);
      const nextColorIndex = colors.findIndex(([name]) => name === previousColor);
      if (nextSizeIndex < 0 || nextColorIndex < 0) {
        removedCartVariants += 1;
        continue;
      }
      const key = `${productId}__${sizes[nextSizeIndex][0]}__${colors[nextColorIndex][0]}`;
      const existing = nextCartItems.get(key);
      nextCartItems.set(key, { ...item, key, sizeIndex: nextSizeIndex, colorIndex: nextColorIndex, qty: item.qty + (existing?.qty ?? 0) });
    }
    setCart([...nextCartItems.values()]);
    setProducts((prev) => prev.map((product) => {
      if (product.id !== productId) return product;
      const variantStock: Record<string, number> = {};
      sizes.forEach(([sizeLabel], sizeIndex) => colors.forEach(([colorName], colorIndex) => {
        const oldSizeIndex = product.sizes.findIndex(([label]) => label === sizeLabel);
        const oldColorIndex = product.colors.findIndex(([name]) => name === colorName);
        variantStock[`${sizeIndex}:${colorIndex}`] = oldSizeIndex < 0 || oldColorIndex < 0 ? 0 : (product.variantStock[`${oldSizeIndex}:${oldColorIndex}`] ?? 0);
      }));
      const variants = colors.map(([colourName, swatchHex, softBg], index) => {
        const previous = product.variants.find((variant) => variant.colourName === colourName);
        return { colourName, swatchHex, softBg, images: previous?.images ?? (index === 0 ? [updates.photo.trim() || product.photo] : []), skuCode: colourName.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 3) || "DEF" };
      });
      return { ...product, ...updates, title, sku: updates.sku.trim(), desc: updates.desc.trim(), photo: updates.photo.trim() || product.photo, sizes, colors, variants, variantStock, variantIds: makeVariantIds(product.id, sizes, colors), stock: Object.values(variantStock).reduce((sum, amount) => sum + amount, 0) };
    }));
    pushToast(`Saved ${title}`, "ok");
    if (removedCartVariants) pushToast(`${removedCartVariants} cart variant${removedCartVariants === 1 ? " was" : "s were"} removed because the option no longer exists.`, "info");
    return true;
  }, [products, cart, pushToast]);

  const archiveProduct = useCallback((productId: string, archived: boolean) => {
    if (!DEVELOPMENT_DEMO_MODE) return;
    setProducts((prev) => prev.map((product) => product.id === productId ? { ...product, archived } : product));
    pushToast(archived ? "Product archived" : "Product restored", "info");
  }, [pushToast]);

  const setProductPublished = useCallback((productId: string, published: boolean) => {
    if (!DEVELOPMENT_DEMO_MODE) return;
    setProducts((prev) => prev.map((product) => product.id === productId ? { ...product, published } : product));
    pushToast(published ? "Product published to the catalog" : "Product unpublished from the catalog", "info");
  }, [pushToast]);

  const addDemoProducts = useCallback(() => {
    if (!DEVELOPMENT_DEMO_MODE) return { inserted: 0, skipped: DEMO_PRODUCTS.length };
    const insertedProducts = DEMO_PRODUCTS.filter((seed) => !products.some((product) =>
      product.id === seed.id || (product.dataOrigin === "demo" && (product.demoKey ?? product.id) === (seed.demoKey ?? seed.id))
    ));
    const skipped = DEMO_PRODUCTS.length - insertedProducts.length;
    if (insertedProducts.length) setProducts((prev) => [...prev, ...insertedProducts]);
    return { inserted: insertedProducts.length, skipped };
  }, [products]);

  const clearDemoProducts = useCallback(() => {
    if (!DEVELOPMENT_DEMO_MODE) return { removed: 0 };
    const demoIds = new Set(products.filter((product) => product.dataOrigin === "demo").map((product) => product.id));
    if (demoIds.size) {
      setProducts((prev) => prev.filter((product) => !demoIds.has(product.id)));
      setCart((prev) => prev.filter((item) => !demoIds.has(item.productId)));
      setWishlist((prev) => prev.filter((id) => !demoIds.has(id)));
      setViewedIds((prev) => prev.filter((id) => !demoIds.has(id)));
      setCompareIds((prev) => prev.filter((id) => !demoIds.has(id)));
      if (selectedProductId && demoIds.has(selectedProductId)) setSelectedProductId(null);
      if (quickViewProductId && demoIds.has(quickViewProductId)) setQuickViewProductId(null);
    }
    return { removed: demoIds.size };
  }, [products, selectedProductId, quickViewProductId]);

  const openProduct = useCallback((productId: string) => {
    setSelectedProductId(productId);
  }, []);

  const closeProduct = useCallback(() => {
    setSelectedProductId(null);
  }, []);

  const value: StoreContextValue = {
    isHydrated: hydrated,
    categories: CATEGORIES,
    stores: DEVELOPMENT_DEMO_MODE ? DEMO_STORES : [],
    products: products.filter((product) => !product.archived && product.published),
    allProducts: products,
    filteredProducts,
    reviews,
    orders,
    activeTab,
    setActiveTab,
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    selectedStore,
    setSelectedStore,
    onlyFeatured,
    setOnlyFeatured,
    onlyInStock,
    setOnlyInStock,
    sortBy,
    setSortBy,
    resetFilters,
    browseStore,
    cart,
    promoCode,
    cartSummary,
    addToCart,
    updateCartQty,
    removeFromCart,
    moveCartToWishlist,
    clearCart,
    applyPromoCode,
    removePromoCode,
    buyNow,
    wishlist,
    viewedIds,
    toggleWishlist,
    isWishlisted,
    recordProductView,
    clearSavedLikesAndViews,
    compareIds,
    toggleCompare,
    isCompared,
    removeFromCompare,
    clearCompare,
    compareOpen,
    setCompareOpen,
    quickViewProductId,
    quickViewColorIndex,
    openQuickView,
    closeQuickView,
    placeOrder,
    updateOrderStatus,
    cancelOrder,
    reorderOrder,
    addReview,
    restockProduct,
    addProduct,
    updateProduct,
    archiveProduct,
    setProductPublished,
    addDemoProducts,
    clearDemoProducts,
    selectedProductId,
    openProduct,
    closeProduct,
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    checkoutOpen,
    setCheckoutOpen,
    welcomeOpen,
    setWelcomeOpen: handleSetWelcomeOpen,
    user,
    resetLocalProfile,
    chooseRole,
    theme,
    resolvedTheme,
    setThemeChoice,
    toggleTheme,
    toasts,
    pushToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
