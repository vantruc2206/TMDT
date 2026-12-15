import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartModal } from './components/CartModal';
import { CheckoutModal } from './components/CheckoutModal';
import { PaymentSimModal } from './components/PaymentSimModal';
import { AuthModal } from './components/AuthModal';
import { MyOrdersModal } from './components/MyOrdersModal';
import { UserProfileModal } from './components/UserProfileModal';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { Product, Category, CartItem, Order, Payment, api } from './services/api';

export function App() {
  // Navigation View State
  const [currentView, setCurrentView] = useState<'home' | 'catalog' | 'product_detail'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Data States
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [paymentSimData, setPaymentSimData] = useState<{ order: Order; payment: Payment } | null>(null);
  const [codSuccessOrder, setCodSuccessOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast((prev) => (prev?.message === message ? null : prev)), 3500);
  };

  // Load initial data from backend API & handle URL Routing
  useEffect(() => {
    // 1. Categories
    api.getCategories().then(setCategories).catch(console.error);

    // 2. Products & Routing /product/:id
    api.getProducts().then((prods) => {
      setProducts(prods);
      const path = window.location.pathname;
      const match = path.match(/\/product\/(\d+)/);
      if (match) {
        const prodId = parseInt(match[1]);
        const found = prods.find((p) => p.id === prodId);
        if (found) {
          setSelectedProduct(found);
          setCurrentView('product_detail');
        }
      }
    }).catch(console.error);

    // 3. User & Cart
    if (api.getToken()) {
      api.getCurrentUser().then(setCurrentUser).catch(() => api.clearToken());
    }
    api.getCart().then((c) => setCartItems(c.items || [])).catch(console.error);
  }, []);

  const handleSearchFromNavbar = (query: string) => {
    setSearchQuery(query);
    setCurrentView('catalog');
    window.history.pushState({}, '', '/catalog');
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product_detail');
    window.history.pushState({}, '', `/product/${product.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = async (
    sku: string,
    quantity: number,
    meta?: { product_name?: string; price?: number; image_url?: string; max_stock?: number },
    openCheckout = false
  ) => {
    try {
      const updatedCart = await api.addToCart(sku, quantity, undefined, meta);
      setCartItems(updatedCart.items || []);
      if (openCheckout) {
        if (!api.getToken()) {
          setIsAuthOpen(true);
        } else {
          setIsCheckoutOpen(true);
        }
      } else {
        setIsCartOpen(true);
      }
    } catch (err: any) {
      showToast(err?.message || 'Không thể thêm vào giỏ hàng.', 'error');
    }
  };

  const handleQuickAddToCart = (product: Product) => {
    const inStockVariant = product.variants?.find((v) => (v.stock_quantity ?? 1) > 0) || product.variants?.[0];
    if (inStockVariant) {
      if (inStockVariant.stock_quantity !== undefined && inStockVariant.stock_quantity <= 0) {
        showToast('Sản phẩm hiện đã hết hàng.', 'error');
        return;
      }
      handleAddToCart(inStockVariant.sku, 1, {
        product_name: product.name,
        price: inStockVariant.price ?? product.base_price,
        image_url: inStockVariant.image_url || product.images?.[0]?.image_url,
        max_stock: inStockVariant.stock_quantity,
      });
    } else {
      handleSelectProduct(product);
    }
  };

  const handleUpdateQuantity = async (sku: string, quantity: number) => {
    try {
      const updatedCart = await api.updateCartItemQuantity(sku, quantity);
      setCartItems(updatedCart.items || []);
    } catch (err: any) {
      showToast(err?.message || 'Không thể cập nhật số lượng.', 'error');
    }
  };

  const handleRemoveCartItem = async (sku: string) => {
    try {
      const updatedCart = await api.removeFromCart(sku);
      setCartItems(updatedCart.items || []);
    } catch (err) {
      console.error('Lỗi xóa giỏ hàng:', err);
    }
  };

  const handleOrderCreated = (order: Order, payment: Payment | null) => {
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setCartItems([]);
    if (!payment || payment === null) {
      // COD: không cần thanh toán điện tử, mở thẳng "Đơn hàng của tôi"
      setCodSuccessOrder(order);
      setIsMyOrdersOpen(true);
    } else {
      setPaymentSimData({ order, payment });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f7f7] font-sans selection:bg-[#111111] selection:text-white">
      {/* LocknLock Style Header Navbar */}
      <Navbar
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSearch={handleSearchFromNavbar}
        onNavigateHome={() => setCurrentView('home')}
        onNavigateCatalog={() => setCurrentView('catalog')}
        currentUser={currentUser}
        onLogout={() => {
          api.clearToken();
          setCurrentUser(null);
          setCartItems([]);
          localStorage.removeItem('demo_cart');
        }}
        categories={categories}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
        onOpenProfile={() => setIsUserProfileOpen(true)}
      />

      {/* Main View Container */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            onSelectProduct={handleSelectProduct}
            onQuickAddToCart={handleQuickAddToCart}
            onNavigateCatalog={() => setCurrentView('catalog')}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogPage
            categories={categories}
            onSelectProduct={handleSelectProduct}
            onQuickAddToCart={handleQuickAddToCart}
            initialSearch={searchQuery}
          />
        )}

        {currentView === 'product_detail' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onBack={() => setCurrentView('catalog')}
            onAddToCart={handleAddToCart}
          />
        )}
      </main>

      {/* Corporate Footer */}
      <Footer onOpenChat={() => setIsChatOpen(true)} />

      {/* Slide-over & Dialog Modals */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onUpdateQuantity={handleUpdateQuantity}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          if (!api.getToken()) {
            setIsAuthOpen(true);
          } else {
            setIsCheckoutOpen(true);
          }
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onOrderCreated={handleOrderCreated}
      />

      {paymentSimData && (
        <PaymentSimModal
          isOpen={!!paymentSimData}
          onClose={() => setPaymentSimData(null)}
          order={paymentSimData.order}
          payment={paymentSimData.payment}
          onPaymentComplete={() => {
            setPaymentSimData(null);
            setIsMyOrdersOpen(true);
          }}
        />
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialTab={authInitialTab}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          api.syncLocalCartToServer().then((c) => setCartItems(c.items || [])).catch(console.error);
        }}
      />

      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
        onSelectOrderForPayment={async (order) => {
          try {
            const payment = await api.createPayment(order.id, (order as any).payment_method || 'vietqr', order.total_amount);
            setPaymentSimData({ order, payment });
          } catch (err: any) {
            showToast(err?.message || 'Không thể khởi tạo thanh toán cho đơn hàng này.', 'error');
          }
        }}
      />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[60] px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold flex items-center gap-2.5 animate-fade-in ${
            toast.type === 'error'
              ? 'bg-[#e52e2e] text-white border-red-400'
              : toast.type === 'success'
                ? 'bg-[#111111] text-white border-emerald-500'
                : 'bg-[#111111] text-white border-white/15'
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="opacity-75 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      <UserProfileModal
        isOpen={isUserProfileOpen}
        onClose={() => setIsUserProfileOpen(false)}
        currentUser={currentUser}
        onUpdateUser={setCurrentUser}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
      />
      {/* Live Chat Widget */}
      <ChatWidget
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
      />
    </div>
  );
}

export default App;
