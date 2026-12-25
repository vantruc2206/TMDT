import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Home, Grid, ShoppingBag, Package, User as UserIcon } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { type PolicySection } from './pages/PolicyPage';
import { CartModal } from './components/CartModal';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { BambooLoader } from './components/BambooLoader';
import { consumeGoogleOAuthRedirect } from './utils/oauth';
import { Product, Category, CartItem, Order, Payment, Article, api } from './services/api';

// Code-split secondary pages & heavy modals to keep initial homepage bundle fast
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const PolicyPage = lazy(() => import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage })));
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage })));
const CheckoutModal = lazy(() => import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal })));
const PaymentSimModal = lazy(() => import('./components/PaymentSimModal').then((m) => ({ default: m.PaymentSimModal })));
const AuthModal = lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));
const MyOrdersModal = lazy(() => import('./components/MyOrdersModal').then((m) => ({ default: m.MyOrdersModal })));
const UserProfileModal = lazy(() => import('./components/UserProfileModal').then((m) => ({ default: m.UserProfileModal })));

export function App() {
  // Navigation View State
  const [currentView, setCurrentView] = useState<'home' | 'catalog' | 'product_detail' | 'policy' | 'article_detail'>('home');
  const [returnView, setReturnView] = useState<'home' | 'catalog' | 'product_detail' | 'article_detail'>('home');
  const [returnToCheckout, setReturnToCheckout] = useState(false);
  const [policySection, setPolicySection] = useState<PolicySection>('terms');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string>('');

  // Data States
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(undefined);

  // Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [unpaidOrdersCount, setUnpaidOrdersCount] = useState(0);
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [paymentSimData, setPaymentSimData] = useState<{ order: Order; payment: Payment } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // History & Mobile Swipe-Back Refs
  const productsRef = useRef<Product[]>([]);
  productsRef.current = products;
  const currentNavRef = useRef({
    view: currentView,
    productId: selectedProduct?.id,
    categoryId: selectedCategoryId,
    searchQuery,
  });
  currentNavRef.current = {
    view: currentView,
    productId: selectedProduct?.id,
    categoryId: selectedCategoryId,
    searchQuery,
  };
  const internalNavCountRef = useRef(0);
  const overlayHistoryPushedRef = useRef(false);
  const closingOverlayViaHistoryRef = useRef(false);

  const getUrlForView = (
    view: 'home' | 'catalog' | 'product_detail' | 'policy' | 'article_detail',
    productId?: number,
    articleSlug?: string
  ) => {
    if (view === 'catalog') return '/catalog';
    if (view === 'product_detail' && productId) return `/product/${productId}`;
    if (view === 'article_detail' && articleSlug) return `/cau-chuyen/${articleSlug}`;
    if (view === 'policy') return '/chinh-sach';
    return '/';
  };

  const navigateTo = (
    next: {
      view: 'home' | 'catalog' | 'product_detail' | 'policy' | 'article_detail';
      product?: Product | null;
      articleSlug?: string;
      categoryId?: number;
      searchQuery?: string;
      policySection?: PolicySection;
    },
    options?: { replace?: boolean; preserveScroll?: boolean }
  ) => {
    const prevState = window.history.state && !window.history.state.__overlay ? window.history.state : {};
    if (!options?.replace) {
      window.history.replaceState(
        {
          ...prevState,
          view: currentView,
          productId: selectedProduct?.id,
          articleSlug: selectedArticleSlug,
          categoryId: selectedCategoryId,
          searchQuery,
          policySection,
          scrollY: window.scrollY,
        },
        ''
      );
    }

    const nextProduct = next.product ?? (next.view === 'product_detail' ? selectedProduct : null);
    const nextArticleSlug = next.articleSlug ?? (next.view === 'article_detail' ? selectedArticleSlug : '');
    const nextCatId = next.categoryId;
    const nextQuery = next.searchQuery ?? '';
    const nextPolicy = next.policySection ?? policySection;

    setCurrentView(next.view);
    if (next.view === 'product_detail') {
      setSelectedProduct(nextProduct);
    }
    if (next.view === 'article_detail' && nextArticleSlug) {
      setSelectedArticleSlug(nextArticleSlug);
    }
    setSelectedCategoryId(nextCatId);
    setSearchQuery(nextQuery);
    if (next.policySection) {
      setPolicySection(next.policySection);
    }

    const targetUrl = getUrlForView(next.view, nextProduct?.id, nextArticleSlug);
    const historyPayload = {
      view: next.view,
      productId: nextProduct?.id,
      articleSlug: nextArticleSlug,
      categoryId: nextCatId,
      searchQuery: nextQuery,
      policySection: nextPolicy,
      scrollY: 0,
    };

    if (options?.replace) {
      window.history.replaceState(historyPayload, '', targetUrl);
    } else {
      window.history.pushState(historyPayload, '', targetUrl);
      internalNavCountRef.current += 1;
    }

    if (!options?.preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenPolicy = (section: PolicySection, fromCheckout = false) => {
    if (currentView !== 'policy') {
      setReturnView(currentView);
    }
    setReturnToCheckout(fromCheckout);
    navigateTo({ view: 'policy', policySection: section });
  };

  const handleBackNavigation = (fallbackView: 'home' | 'catalog' | 'product_detail' | 'article_detail' = 'home') => {
    if (internalNavCountRef.current > 0) {
      window.history.back();
    } else {
      navigateTo({ view: fallbackView }, { replace: true });
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast((prev) => (prev?.message === message ? null : prev)), 3500);
  };

  // Load initial data from backend API & handle URL Routing (with 1 auto-retry if backend was restarting)
  useEffect(() => {
    let cancelled = false;
    async function loadCatalog(attempt = 0) {
      try {
        const [cats, prods] = await Promise.all([api.getCategories(), api.getProducts()]);
        if (cancelled) return;
        setCategories(cats);
        setProducts(prods);
        setLoadingCatalog(false);
        const path = window.location.pathname;
        const match = path.match(/\/product\/(\d+)/);
        const articleMatch = path.match(/\/cau-chuyen\/([^/]+)/);
        if (match) {
          const prodId = parseInt(match[1]);
          const found = prods.find((p) => p.id === prodId);
          if (found) {
            setSelectedProduct(found);
            setCurrentView('product_detail');
            window.history.replaceState({ view: 'product_detail', productId: found.id, scrollY: 0 }, '', path);
          }
        } else if (articleMatch) {
          const slug = decodeURIComponent(articleMatch[1]);
          setSelectedArticleSlug(slug);
          setCurrentView('article_detail');
          window.history.replaceState({ view: 'article_detail', articleSlug: slug, scrollY: 0 }, '', path);
        } else if (path === '/catalog') {
          setCurrentView('catalog');
          window.history.replaceState({ view: 'catalog', scrollY: 0 }, '', '/catalog');
        } else if (path === '/policy' || path === '/chinh-sach' || path === '/privacy') {
          setPolicySection(path === '/privacy' ? 'privacy' : 'terms');
          setCurrentView('policy');
          window.history.replaceState({ view: 'policy', policySection: path === '/privacy' ? 'privacy' : 'terms', scrollY: 0 }, '', path);
        } else if (path === '/gioi-thieu' || path === '/about') {
          setCurrentView('home');
          window.history.replaceState({ view: 'home', scrollY: 0 }, '', path);
          setTimeout(() => {
            document.getElementById('village-story')?.scrollIntoView({ behavior: 'smooth' });
          }, 150);
        } else {
          window.history.replaceState({ view: 'home', scrollY: 0 }, '', '/');
        }
      } catch (err) {
        console.error(err);
        if (!cancelled && attempt < 2) {
          setTimeout(() => loadCatalog(attempt + 1), 1500);
        } else if (!cancelled) {
          setLoadingCatalog(false);
        }
      }
    }
    loadCatalog();

    // 3. User, Google OAuth redirect callback & Cart
    consumeGoogleOAuthRedirect().then(async (oauthUser) => {
      if (oauthUser) {
        try {
          await api.socialLogin(oauthUser.email, oauthUser.full_name, oauthUser.avatar_url, 'google');
          const me = await api.getCurrentUser();
          setCurrentUser(me);
          showToast(`Chào mừng ${me?.full_name || oauthUser.full_name} đăng nhập bằng Google!`);
          return;
        } catch (err) {
          console.error('Google redirect login failed:', err);
        }
      }
      if (api.getToken()) {
        api.getCurrentUser().then(setCurrentUser).catch(() => api.clearToken());
      }
    });
    api.getCart().then((c) => setCartItems(c.items || [])).catch(console.error);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setUnpaidOrdersCount(0);
      return;
    }
    api.getOrders().then((orders) => {
      const count = orders.filter((o: any) => {
        const isPending = o.status === 'pending' || o.status === 'pending_confirm';
        const isCod = (o.payment_method || '').toLowerCase() === 'cod';
        return (isPending && !isCod) || o.status === 'payment_failed';
      }).length;
      setUnpaidOrdersCount(count);
    }).catch(() => {});
  }, [currentUser, isMyOrdersOpen, paymentSimData]);

  // Keep one dummy history entry while any modal/drawer is open so mobile swipe-back closes it
  const hasOpenOverlay = Boolean(
    paymentSimData ||
      isCheckoutOpen ||
      isMyOrdersOpen ||
      isUserProfileOpen ||
      isAuthOpen ||
      isCartOpen ||
      isChatOpen
  );

  useEffect(() => {
    if (hasOpenOverlay && !overlayHistoryPushedRef.current) {
      window.history.pushState({ ...(window.history.state || {}), __overlay: true }, '');
      overlayHistoryPushedRef.current = true;
    } else if (!hasOpenOverlay && overlayHistoryPushedRef.current) {
      overlayHistoryPushedRef.current = false;
      closingOverlayViaHistoryRef.current = true;
      window.history.back();
    }
  }, [hasOpenOverlay]);

  // Listen to browser Back / mobile edge-swipe (`popstate`)
  const overlayStateRef = useRef({
    paymentSimData,
    isCheckoutOpen,
    isMyOrdersOpen,
    isUserProfileOpen,
    isAuthOpen,
    isCartOpen,
    isChatOpen,
  });
  overlayStateRef.current = {
    paymentSimData,
    isCheckoutOpen,
    isMyOrdersOpen,
    isUserProfileOpen,
    isAuthOpen,
    isCartOpen,
    isChatOpen,
  };

  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      if (closingOverlayViaHistoryRef.current) {
        closingOverlayViaHistoryRef.current = false;
        return;
      }

      const ov = overlayStateRef.current;
      const anyOpen = Boolean(
        ov.paymentSimData ||
          ov.isCheckoutOpen ||
          ov.isMyOrdersOpen ||
          ov.isUserProfileOpen ||
          ov.isAuthOpen ||
          ov.isCartOpen ||
          ov.isChatOpen
      );

      if (anyOpen) {
        // Close only the topmost open modal/drawer
        let remaining = false;
        if (ov.paymentSimData) {
          setPaymentSimData(null);
        } else if (ov.isAuthOpen) {
          setIsAuthOpen(false);
          remaining = Boolean(ov.isCheckoutOpen || ov.isCartOpen || ov.isChatOpen);
        } else if (ov.isCheckoutOpen) {
          setIsCheckoutOpen(false);
        } else if (ov.isMyOrdersOpen) {
          setIsMyOrdersOpen(false);
          remaining = Boolean(ov.isUserProfileOpen);
        } else if (ov.isUserProfileOpen) {
          setIsUserProfileOpen(false);
        } else if (ov.isCartOpen) {
          setIsCartOpen(false);
        } else if (ov.isChatOpen) {
          setIsChatOpen(false);
        }

        if (remaining) {
          window.history.pushState({ ...(window.history.state || {}), __overlay: true }, '');
          overlayHistoryPushedRef.current = true;
        } else {
          overlayHistoryPushedRef.current = false;
        }
        return;
      }

      const state = e.state as {
        view?: 'home' | 'catalog' | 'product_detail' | 'policy' | 'article_detail';
        productId?: number;
        articleSlug?: string;
        categoryId?: number;
        searchQuery?: string;
        policySection?: PolicySection;
        scrollY?: number;
      } | null;

      // If popping back to the exact same view (e.g. closing a mobile filter sheet), keep current state & scroll
      if (
        state &&
        state.view === currentNavRef.current.view &&
        state.productId === currentNavRef.current.productId &&
        state.categoryId === currentNavRef.current.categoryId &&
        (state.searchQuery || '') === (currentNavRef.current.searchQuery || '')
      ) {
        return;
      }

      if (internalNavCountRef.current > 0) {
        internalNavCountRef.current -= 1;
      }

      if (state && state.view) {
        setCurrentView(state.view);
        setSelectedCategoryId(state.categoryId);
        setSearchQuery(state.searchQuery || '');
        if (state.policySection) setPolicySection(state.policySection);
        if (state.view === 'product_detail' && state.productId) {
          const matched = productsRef.current.find((p) => p.id === state.productId);
          if (matched) setSelectedProduct(matched);
        }
        if (state.view === 'article_detail' && state.articleSlug) {
          setSelectedArticleSlug(state.articleSlug);
        }
        const targetScroll = state.scrollY ?? 0;
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetScroll, behavior: 'auto' });
        });
        return;
      }

      // Fallback: parse URL path if state is null
      const path = window.location.pathname;
      const prodMatch = path.match(/\/product\/(\d+)/);
      const artMatch = path.match(/\/cau-chuyen\/([^/]+)/);
      if (prodMatch) {
        const pid = parseInt(prodMatch[1]);
        const matched = productsRef.current.find((p) => p.id === pid);
        if (matched) {
          setSelectedProduct(matched);
          setCurrentView('product_detail');
          return;
        }
      }
      if (artMatch) {
        setSelectedArticleSlug(decodeURIComponent(artMatch[1]));
        setCurrentView('article_detail');
        return;
      }
      if (path === '/catalog') {
        setCurrentView('catalog');
      } else if (path === '/policy' || path === '/chinh-sach' || path === '/privacy') {
        setCurrentView('policy');
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSearchFromNavbar = (query: string) => {
    navigateTo({ view: 'catalog', searchQuery: query, categoryId: undefined });
  };

  const handleSelectCategory = (categoryId?: number) => {
    navigateTo({ view: 'catalog', categoryId, searchQuery: '' });
  };

  const handleSelectProduct = (product: Product) => {
    navigateTo({ view: 'product_detail', product });
  };

  const handleSelectArticle = (article: Article) => {
    navigateTo({ view: 'article_detail', articleSlug: article.slug });
  };

  const qtyTimersRef = useRef<Record<string, number>>({});
  const qtySeqRef = useRef<Record<string, number>>({});
  const lastAddRef = useRef<{ key: string; ts: number }>({ key: '', ts: 0 });

  const handleAddToCart = async (
    sku: string,
    quantity: number,
    meta?: { product_name?: string; price?: number; image_url?: string; max_stock?: number },
    openCheckout = false
  ) => {
    // Chống bấm nhầm 2-3 lần liên tiếp trong 500ms khi vội
    const now = Date.now();
    const tapKey = `${sku}:${openCheckout ? 'buy' : 'cart'}`;
    if (lastAddRef.current.key === tapKey && now - lastAddRef.current.ts < 500) {
      return;
    }
    lastAddRef.current = { key: tapKey, ts: now };

    // Optimistic UI: cập nhật ngay lập tức, không chờ round-trip DB
    const previousItems = cartItems;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.sku === sku);
      if (existing) {
        return prev.map((i) => (i.sku === sku ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [
        ...prev,
        {
          id: Date.now(),
          sku,
          quantity,
          product_name: meta?.product_name,
          price: meta?.price,
          image_url: meta?.image_url,
          variant: meta?.max_stock !== undefined ? { sku, stock_quantity: meta.max_stock } : undefined,
        } as CartItem,
      ];
    });

    if (openCheckout) {
      if (!currentUser && !api.getToken()) {
        setIsAuthOpen(true);
      } else {
        setIsCheckoutOpen(true);
      }
    } else {
      setIsCartOpen(true);
    }

    try {
      const updatedCart = await api.addToCart(sku, quantity, undefined, meta);
      setCartItems(updatedCart.items || []);
    } catch (err: any) {
      setCartItems(previousItems);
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

  const handleUpdateQuantity = (sku: string, quantity: number) => {
    const nextSeq = (qtySeqRef.current[sku] || 0) + 1;
    qtySeqRef.current[sku] = nextSeq;

    // 1. Cập nhật UI tức thì (0ms)
    setCartItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.sku !== sku);
      }
      return prev.map((item) => {
        if (item.sku !== sku) return item;
        const maxStock = item.variant?.stock_quantity;
        const clamped = maxStock !== undefined ? Math.min(quantity, maxStock) : quantity;
        return { ...item, quantity: clamped };
      });
    });

    // 2. Gom các lần bấm liên tiếp (debounce 300ms) rồi mới gọi API đồng bộ
    if (qtyTimersRef.current[sku]) {
      window.clearTimeout(qtyTimersRef.current[sku]);
    }
    qtyTimersRef.current[sku] = window.setTimeout(async () => {
      delete qtyTimersRef.current[sku];
      try {
        const updatedCart = await api.updateCartItemQuantity(sku, quantity);
        // Bỏ qua response cũ nếu người dùng đã bấm tiếp trong lúc chờ mạng
        if (qtySeqRef.current[sku] !== nextSeq) return;
        setCartItems(updatedCart.items || []);
      } catch (err: any) {
        if (qtySeqRef.current[sku] !== nextSeq) return;
        showToast(err?.message || 'Không thể cập nhật số lượng.', 'error');
        api.getCart().then((c) => setCartItems(c.items || [])).catch(console.error);
      }
    }, 300);
  };

  const handleRemoveCartItem = async (sku: string) => {
    if (qtyTimersRef.current[sku]) {
      window.clearTimeout(qtyTimersRef.current[sku]);
      delete qtyTimersRef.current[sku];
    }
    const previousItems = cartItems;
    setCartItems((prev) => prev.filter((item) => item.sku !== sku));
    try {
      const updatedCart = await api.removeFromCart(sku);
      setCartItems(updatedCart.items || []);
    } catch (err) {
      setCartItems(previousItems);
      console.error('Lỗi xóa giỏ hàng:', err);
    }
  };

  const handleOrderCreated = (order: Order, payment: Payment | null) => {
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setCartItems([]);
    if (!payment || payment === null) {
      // COD: không cần thanh toán điện tử, mở thẳng "Đơn hàng của tôi"
      setIsMyOrdersOpen(true);
    } else {
      setPaymentSimData({ order, payment });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#2A1D13] font-sans selection:bg-[#2C5E2E] selection:text-[#FAF8F4]">
      {/* LocknLock Style Header Navbar */}
      <Navbar
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        unpaidOrdersCount={unpaidOrdersCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSearch={handleSearchFromNavbar}
        onSelectCategory={handleSelectCategory}
        onNavigateHome={() => navigateTo({ view: 'home', searchQuery: '', categoryId: undefined })}
        onNavigateCatalog={() => navigateTo({ view: 'catalog', searchQuery: '', categoryId: undefined })}
        onOpenPolicy={() => handleOpenPolicy('terms')}
        activeView={currentView}
        activeQuery={searchQuery}
        activeCategoryId={selectedCategoryId}
        currentUser={currentUser}
        categories={categories}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
        onOpenProfile={() => setIsUserProfileOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Main View Container */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomePage
            products={products}
            categories={categories}
            isLoading={loadingCatalog}
            onSelectProduct={handleSelectProduct}
            onQuickAddToCart={handleQuickAddToCart}
            onNavigateCatalog={() => navigateTo({ view: 'catalog', searchQuery: '', categoryId: undefined })}
            onSelectCategory={handleSelectCategory}
            onSelectArticle={handleSelectArticle}
            onOpenChat={() => setIsChatOpen(true)}
          />
        )}

        {currentView !== 'home' && (
          <Suspense
            fallback={
              <div className="min-h-[50vh] flex items-center justify-center px-4 py-16">
                <BambooLoader size="lg" label="Đang tải trang..." />
              </div>
            }
          >
            {currentView === 'catalog' && (
              <CatalogPage
                categories={categories}
                onSelectProduct={handleSelectProduct}
                onQuickAddToCart={handleQuickAddToCart}
                initialSearch={searchQuery}
                initialCategoryId={selectedCategoryId}
              />
            )}

            {currentView === 'product_detail' && selectedProduct && (
              <ProductDetailPage
                product={selectedProduct}
                onBack={() => handleBackNavigation('catalog')}
                onAddToCart={handleAddToCart}
                onOpenChat={() => setIsChatOpen(true)}
              />
            )}

            {currentView === 'article_detail' && selectedArticleSlug && (
              <ArticleDetailPage
                slug={selectedArticleSlug}
                onBack={() => handleBackNavigation('home')}
                onSelectArticle={handleSelectArticle}
              />
            )}

            {currentView === 'policy' && (
              <PolicyPage
                initialSection={policySection}
                backLabel={returnToCheckout ? 'Quay lại trang thanh toán' : 'Quay lại cửa hàng Nếp Tre'}
                onBack={() => {
                  handleBackNavigation(returnView);
                  if (returnToCheckout) {
                    setReturnToCheckout(false);
                    setIsCheckoutOpen(true);
                  }
                }}
              />
            )}
          </Suspense>
        )}
      </main>

      {/* Corporate Footer */}
      <Footer onOpenChat={() => setIsChatOpen(true)} onOpenPolicy={handleOpenPolicy} />

      {/* Slide-over & Dialog Modals */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onUpdateQuantity={handleUpdateQuantity}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          if (!currentUser && !api.getToken()) {
            setIsAuthOpen(true);
          } else {
            setIsCheckoutOpen(true);
          }
        }}
      />

      <Suspense fallback={null}>
        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onOrderCreated={handleOrderCreated}
            onOpenPolicy={handleOpenPolicy}
          />
        )}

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
            onCancelPayment={() => {
              const cancelledOrderId = paymentSimData.order.id;
              setPaymentSimData(null);
              showToast(
                `Đã hủy thanh toán. Đơn hàng #${cancelledOrderId} vẫn được giữ ở trạng thái Chờ thanh toán.`,
                'info'
              );
            }}
          />
        )}

        {isAuthOpen && (
          <AuthModal
            isOpen={isAuthOpen}
            onClose={() => setIsAuthOpen(false)}
            initialTab="login"
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              api.syncLocalCartToServer().then((c) => setCartItems(c.items || [])).catch(console.error);
            }}
          />
        )}

        {isMyOrdersOpen && (
          <MyOrdersModal
            isOpen={isMyOrdersOpen}
            onClose={() => setIsMyOrdersOpen(false)}
            onSelectProduct={async (productId) => {
              setIsMyOrdersOpen(false);
              const found = products.find((p) => p.id === productId);
              if (found) {
                handleSelectProduct(found);
                return;
              }
              try {
                const list = await api.getProducts();
                const matched = list.find((p) => p.id === productId);
                if (matched) {
                  handleSelectProduct(matched);
                } else {
                  showToast('Không tìm thấy sản phẩm này.', 'error');
                }
              } catch {
                showToast('Không thể mở trang chi tiết sản phẩm lúc này.', 'error');
              }
            }}
            onSelectOrderForPayment={async (order) => {
              try {
                const payment = await api.createPayment(order.id, (order as any).payment_method || 'vietqr', order.total_amount);
                setPaymentSimData({ order, payment });
              } catch (err: any) {
                showToast(err?.message || 'Không thể khởi tạo thanh toán cho đơn hàng này.', 'error');
              }
            }}
          />
        )}
      </Suspense>

      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[60] px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold flex items-center gap-3 animate-scale-in max-w-sm ${
            toast.type === 'error'
              ? 'bg-[#991B1B] text-[#FAF8F4] border-red-400/50'
              : toast.type === 'success'
                ? 'bg-[#2C5E2E] text-[#FAF8F4] border-[#3E7A40]'
                : 'bg-[#2A1D13] text-[#FAF8F4] border-[#B68942]/40'
          }`}
        >
          <span className="leading-snug">{toast.message}</span>
          <button
            onClick={() => setToast(null)}
            className="opacity-75 hover:opacity-100 cursor-pointer shrink-0 p-0.5"
            aria-label="Đóng thông báo"
          >
            ✕
          </button>
        </div>
      )}

      {isUserProfileOpen && (
        <Suspense fallback={null}>
          <UserProfileModal
            isOpen={isUserProfileOpen}
            onClose={() => setIsUserProfileOpen(false)}
            currentUser={currentUser}
            onUpdateUser={setCurrentUser}
            onOpenMyOrders={() => setIsMyOrdersOpen(true)}
            onLogout={() => {
              api.clearToken();
              setCurrentUser(null);
              setCartItems([]);
              localStorage.removeItem('demo_cart');
            }}
          />
        </Suspense>
      )}
      {/* Live Chat Widget */}
      <ChatWidget
        isOpen={isChatOpen}
        onOpen={() => setIsChatOpen(true)}
        onClose={() => setIsChatOpen(false)}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={currentUser}
      />

      {/* Mobile Bottom Navigation Bar (App-style 5 tabs) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md border-t border-[#E2D7C5] px-1 py-1.5 grid grid-cols-5 items-center shadow-[0_-6px_24px_rgba(42,29,19,0.08)]">
        <button
          onClick={() => navigateTo({ view: 'home', searchQuery: '', categoryId: undefined })}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
            currentView === 'home' ? 'text-[#2C5E2E]' : 'text-[#5A4A3E]'
          }`}
        >
          {currentView === 'home' && <span className="absolute -top-1.5 w-6 h-0.5 rounded-full bg-[#2C5E2E]" />}
          <Home className="w-5 h-5" />
          <span>Trang chủ</span>
        </button>

        <button
          onClick={() => navigateTo({ view: 'catalog', searchQuery: '', categoryId: undefined })}
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold cursor-pointer transition-colors ${
            currentView === 'catalog' ? 'text-[#2C5E2E]' : 'text-[#5A4A3E]'
          }`}
        >
          {currentView === 'catalog' && <span className="absolute -top-1.5 w-6 h-0.5 rounded-full bg-[#2C5E2E]" />}
          <Grid className="w-5 h-5" />
          <span>Sản phẩm</span>
        </button>

        <button
          onClick={() => (currentUser ? setIsMyOrdersOpen(true) : setIsAuthOpen(true))}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold text-[#5A4A3E] cursor-pointer"
        >
          <div className="relative">
            <Package className="w-5 h-5" />
            {unpaidOrdersCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-bold px-1 rounded-full min-w-[15px] text-center leading-tight">
                {unpaidOrdersCount}
              </span>
            )}
          </div>
          <span>Đơn hàng</span>
        </button>

        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold text-[#5A4A3E] cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {cartItems.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#2C5E2E] text-white text-[9px] font-bold px-1 rounded-full min-w-[15px] text-center leading-tight">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
              </span>
            )}
          </div>
          <span>Giỏ hàng</span>
        </button>

        <button
          onClick={() => (currentUser ? setIsUserProfileOpen(true) : setIsAuthOpen(true))}
          className="flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold text-[#5A4A3E] cursor-pointer"
        >
          <UserIcon className={`w-5 h-5 ${currentUser ? 'text-[#2C5E2E]' : ''}`} />
          <span className="truncate max-w-[60px]">{currentUser ? 'Tôi' : 'Đăng nhập'}</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
