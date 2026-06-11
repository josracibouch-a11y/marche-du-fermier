import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, ClientProfile, Order } from '../types';
import { getDB, saveProducts, saveOrders, saveClient } from '../utils/db';
import { 
  Search, Plus, Minus, Trash2, ShoppingCart, 
  Sparkles, Star, ArrowRight, X, Compass, Tag, ShoppingBag, Award
} from 'lucide-react';
import { translations } from '../utils/translations';

interface ShopProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  client: ClientProfile;
  setClient: React.Dispatch<React.SetStateAction<ClientProfile>>;
  onOrderSuccess: (order: Order) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  discountMultiplier: number;
  language: 'fr' | 'en';
}

export default function Shop({
  products,
  setProducts,
  client,
  setClient,
  onOrderSuccess,
  cartOpen,
  setCartOpen,
  cart,
  setCart,
  discountMultiplier,
  language
}: ShopProps) {
  const t = translations[language];
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Checkout particulars
  const [clientName, setClientName] = useState(client.name || 'Joseph Bouchard');
  const [clientEmail, setClientEmail] = useState(client.email || 'joseph.r.bouchard@jrbinvestmentgroup.com');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  
  // Loyalty redemption state
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const [redeemedPoints, setRedeemedPoints] = useState(0); // in steps of 100 points

  const categories = ['All', 'Fruit', 'Vegetable', 'Local Product', 'Herbs'];

  // Category Translation Helper
  const getCategoryName = (cat: string) => {
    if (language === 'fr') {
      switch (cat) {
        case 'All': return 'Tous';
        case 'Fruit': return 'Fruits';
        case 'Vegetable': return 'Légumes';
        case 'Local Product': return 'Produits Locaux';
        case 'Herbs': return 'Herbes fines';
        default: return cat;
      }
    } else {
      switch (cat) {
        case 'All': return 'All';
        case 'Fruit': return 'Fruits';
        case 'Vegetable': return 'Vegetables';
        case 'Local Product': return 'Local Products';
        case 'Herbs': return 'Herbs';
        default: return cat;
      }
    }
  };

  // Calculate cart counts
  const subtotalBeforeRedemption = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * discountMultiplier * item.quantity), 0);
  }, [cart, discountMultiplier]);

  // Max points they can redeem based on subtotal (100 pts = $1, up to nearest $1 below subtotal)
  const maxPossiblePointsToRedeem = useMemo(() => {
    const costDollars = Math.floor(subtotalBeforeRedemption);
    const costInPoints = costDollars * 105; // 100 points per dollar
    return Math.min(Math.floor(client.loyaltyPoints / 100) * 100, costInPoints);
  }, [client.loyaltyPoints, subtotalBeforeRedemption]);

  // Adjust redeemed points limit
  React.useEffect(() => {
    if (redeemedPoints > maxPossiblePointsToRedeem) {
      setRedeemedPoints(maxPossiblePointsToRedeem);
    }
  }, [maxPossiblePointsToRedeem, redeemedPoints]);

  const pointsDiscount = useMemo(() => {
    return useLoyaltyPoints ? redeemedPoints / 100 : 0;
  }, [useLoyaltyPoints, redeemedPoints]);

  const ordertotal = useMemo(() => {
    return Math.max(0, subtotalBeforeRedemption - pointsDiscount);
  }, [subtotalBeforeRedemption, pointsDiscount]);

  const pointsToEarn = useMemo(() => {
    return Math.floor(ordertotal * 10); // 10 points per dollar
  }, [ordertotal]);

  // Filtering & Sorting Logic
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const name = language === 'fr' ? p.nameFr : p.nameEn;
      const desc = language === 'fr' ? p.descriptionFr : p.descriptionEn;
      const matchSearch = name.toLowerCase().includes(search.toLowerCase()) || 
                          desc.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'stock') return b.stock - a.stock;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); // featured by default
    });
  }, [products, search, selectedCategory, sortBy, language]);

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: nextQty } : item);
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = Math.min(Math.max(1, qty), product.stock);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  // Checkout handling
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // Verify stock availability once more
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.product.id === product.id);
      if (cartItem) {
        if (product.stock < cartItem.quantity) {
          const name = language === 'fr' ? product.nameFr : product.nameEn;
          alert(language === 'fr' ? `Désolé, stock insuffisant pour ${name}!` : `Sorry, insufficient stock for ${name}!`);
          throw new Error('Stock conflict');
        }
        return {
          ...product,
          stock: product.stock - cartItem.quantity
        };
      }
      return product;
    });

    const isEN = language === 'en';

    // Create Order Object
    const newOrder: Order = {
      id: `MARCHE-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString(isEN ? 'en-CA' : 'fr-CA', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
      items: cart.map(item => ({
        productId: item.product.id,
        productName: language === 'fr' ? item.product.nameFr : item.product.nameEn,
        quantity: item.quantity,
        price: item.product.price * discountMultiplier
      })),
      total: Number(ordertotal.toFixed(2)),
      status: 'pending',
      clientName: clientName,
      clientEmail: clientEmail
    };

    // Calculate Client Loyalty Points Change
    let finalPoints = client.loyaltyPoints;
    if (useLoyaltyPoints) {
      finalPoints -= redeemedPoints;
    }
    finalPoints += pointsToEarn;

    const updatedClient: ClientProfile = {
      ...client,
      name: clientName,
      email: clientEmail,
      loyaltyPoints: finalPoints,
      orders: [newOrder, ...(client.orders || [])]
    };

    // Commit changes
    setProducts(updatedProducts);
    saveProducts(updatedProducts);
    
    setClient(updatedClient);
    saveClient(updatedClient);

    const db = getDB();
    const updatedOrders = [newOrder, ...db.orders];
    saveOrders(updatedOrders);

    // Call success handler
    onOrderSuccess(newOrder);

    // Clear cart & state
    setCart([]);
    setUseLoyaltyPoints(false);
    setRedeemedPoints(0);
    setCartOpen(false);
    setDeliveryNotes('');

    alert(isEN 
      ? `Success! Your order ${newOrder.id} has been submitted for pickup.`
      : `Succès! Votre commande ${newOrder.id} a été transmise à notre équipe pour cueillette.`
    );
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Fruit': return 'bg-rose-50 text-rose-700 border-rose-200/50';
      case 'Vegetable': return 'bg-emerald-50 text-emerald-700 border-emerald-200/50';
      case 'Local Product': return 'bg-amber-50 text-amber-700 border-amber-200/50';
      case 'Herbs': return 'bg-teal-50 text-teal-700 border-teal-200/50';
      default: return 'bg-stone-50 text-stone-700 border-stone-200/50';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Search and Filters Layout */}
      <div className="mb-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-stone-900">
              {t.seasonalHarvest}
            </h3>
            <p className="text-stone-500 text-sm">{t.seasonalSuccessInfo}</p>
          </div>

          {/* Search bar inside neat wrapper */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px] md:w-80">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                id="shop-search-input"
                type="text"
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200/80 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-700/20 text-sm placeholder-stone-400 transition-all font-medium"
              />
            </div>
            
            <div className="flex items-center gap-1 bg-white border border-stone-200/80 rounded-xl p-1">
              <select
                id="shop-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-semibold text-stone-600 px-3 py-1.5 focus:outline-none cursor-pointer"
              >
                <option value="featured">{t.sortFeatured}</option>
                <option value="price-asc">{t.sortPriceAsc}</option>
                <option value="price-desc">{t.sortPriceDesc}</option>
                <option value="rating">{t.sortRating}</option>
                <option value="stock">{t.sortStock}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all border whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-brand-green-700 text-white border-brand-green-700 shadow-sm shadow-brand-green-700/10'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-950'
              }`}
            >
              {getCategoryName(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Products */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-stone-50 border border-dashed border-stone-300/60 rounded-3xl">
          <Compass className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h4 className="font-display font-bold text-lg text-stone-900">{t.noProductFound}</h4>
          <p className="text-stone-500 text-sm mt-1">{t.adjustSearch || 'Try adjusting your search filters.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => {
            const isDiscounted = discountMultiplier < 1.0;
            const currentPrice = product.price * discountMultiplier;
            const hasStock = product.stock > 0;
            const name = language === 'fr' ? product.nameFr : product.nameEn;
            const desc = language === 'fr' ? product.descriptionFr : product.descriptionEn;
            const unit = language === 'fr' ? product.unitFr : product.unitEn;

            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-2xl border border-stone-200/70 p-4 hover:shadow-lg hover:shadow-stone-200/30 transition-all duration-300 flex flex-col justify-between group relative"
              >
                {/* Admin discount Badge */}
                {isDiscounted && (
                  <div className="absolute top-2 left-2 z-10">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-black tracking-wider uppercase flex items-center gap-1 shadow-sm">
                      <Tag className="w-3 h-3" />
                      <span>-{Math.round((1 - discountMultiplier) * 100)}%</span>
                    </span>
                  </div>
                )}

                {/* Main Fruit Real Image */}
                <div 
                  onClick={() => setSelectedProduct(product)}
                  className="aspect-square w-full rounded-xl mb-4 cursor-pointer relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-300 bg-stone-100 border border-stone-200/40 shadow-sm"
                >
                  <img 
                    src={product.imageUrl} 
                    alt={name} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                    loading="lazy"
                  />
                  {/* Quick view indicator */}
                  <div className="absolute inset-0 bg-stone-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-4 py-2 rounded-xl bg-white text-stone-900 font-semibold text-xs shadow-md tracking-wide">
                      {t.quickView}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getCategoryColor(product.category)}`}>
                        {getCategoryName(product.category)}
                      </span>
                      <div className="flex items-center text-xs text-amber-500 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-0.5" />
                        <span>{product.rating}</span>
                      </div>
                    </div>

                    <h4 
                      onClick={() => setSelectedProduct(product)}
                      className="font-display font-bold text-stone-950 text-base hover:text-brand-green-700 transition-colors cursor-pointer truncate"
                    >
                      {name}
                    </h4>
                    <p className="text-[13px] text-stone-500 line-clamp-2 mt-1 mb-3">
                      {desc}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1.5 mb-3">
                      <span className="font-mono text-lg font-bold text-stone-900">
                        ${currentPrice.toFixed(2)}
                      </span>
                      {isDiscounted && (
                        <span className="font-mono text-xs text-stone-400 line-through">
                          ${product.price.toFixed(2)}
                        </span>
                      )}
                      <span className="text-stone-400 text-xs">/ {unit}</span>
                    </div>

                    {/* Stock tracker */}
                    <div className="flex items-center justify-between text-xs text-stone-500 mb-4 font-medium">
                      <span>{t.availableLabel}</span>
                      {hasStock ? (
                        <span className="font-mono text-stone-800 font-bold">{product.stock} {unit}</span>
                      ) : (
                        <span className="text-rose-500 font-black">{t.outOfStock}</span>
                      )}
                    </div>

                    {/* Add to basket */}
                    <button
                      id={`add-to-cart-btn-${product.id}`}
                      disabled={!hasStock}
                      onClick={() => addToCart(product, 1)}
                      className={`w-full py-2.5 rounded-xl font-medium text-xs tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 ${
                        hasStock 
                          ? 'bg-stone-900 text-white hover:bg-brand-green-700 shadow-sm active:scale-95 cursor-pointer' 
                          : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.addToCartBtn}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Dynamic Slide-out Sidebar Cart */}
      <AnimatePresence>
        {cartOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-stone-50 shadow-2xl z-50 flex flex-col justify-between border-l border-stone-200"
            >
              {/* Cart Header */}
              <div className="p-5 bg-white border-b border-stone-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5 text-brand-green-700" />
                  <h4 className="font-display font-bold text-lg text-stone-900">{t.yourCart}</h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-stone-100 font-mono text-xs text-stone-600 font-bold">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                </div>
                <button
                  id="close-cart-btn"
                  onClick={() => setCartOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-900 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cart Items Area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-20 flex flex-col items-center">
                    <ShoppingBag className="w-12 h-12 text-stone-300 mb-3" />
                    <h5 className="font-display font-semibold text-stone-800">{t.emptyCartTitle}</h5>
                    <p className="text-xs text-stone-400 mt-1 max-w-[240px]">{t.emptyCartDesc}</p>
                  </div>
                ) : (
                  cart.map(item => {
                    const name = language === 'fr' ? item.product.nameFr : item.product.nameEn;
                    const unit = language === 'fr' ? item.product.unitFr : item.product.unitEn;
                    return (
                      <div key={item.product.id} className="p-3.5 bg-white rounded-xl border border-stone-200/60 flex gap-3 shadow-inner">
                        <img 
                          src={item.product.imageUrl}
                          alt={name}
                          className="w-12 h-12 rounded-lg object-cover bg-stone-150 border border-stone-200/40"
                        />
                        
                        <div className="flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-1">
                            <h5 className="font-display font-bold text-[14px] text-stone-900 leading-tight">
                              {name}
                            </h5>
                            <button
                              onClick={() => removeFromCart(item.product.id)}
                              className="p-1 rounded text-stone-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          
                          <p className="text-xs text-stone-400 font-mono">
                            ${(item.product.price * discountMultiplier).toFixed(2)} / {unit}
                          </p>

                          <div className="flex items-center justify-between pt-1">
                            {/* Quantity selector */}
                            <div className="flex items-center border border-stone-200/80 rounded-lg p-0.5 bg-stone-50">
                              <button
                                onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                                className="p-1 rounded-md text-stone-500 hover:bg-white transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-xs font-bold text-stone-800 px-2 min-w-6 text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                                className="p-1 rounded-md text-stone-500 hover:bg-white transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-bold text-stone-900">
                              ${((item.product.price * discountMultiplier) * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Cooperative Loyalty program integration */}
              {cart.length > 0 && (
                <div className="p-4 bg-brand-green-50 border-t border-brand-green-100 flex flex-col space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-brand-green-800 font-semibold">
                      <Award className="w-4 h-4 text-brand-green-600" />
                      {t.loyaltyClubHeader} ({client.name || 'Joseph Bouchard'})
                    </span>
                    <span className="font-mono text-brand-green-900 font-black">
                      {client.loyaltyPoints} {t.pointsAvailable}
                    </span>
                  </div>

                  {client.loyaltyPoints >= 100 && maxPossiblePointsToRedeem >= 100 ? (
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                        <input
                          id="cart-loyalty-pts-checkbox"
                          type="checkbox"
                          checked={useLoyaltyPoints}
                          onChange={(e) => setUseLoyaltyPoints(e.target.checked)}
                          className="rounded border-stone-300 text-brand-green-600 focus:ring-brand-green-500"
                        />
                        <span>{t.usePointsCheckbox}</span>
                      </label>

                      {useLoyaltyPoints && (
                        <div className="space-y-1 bg-white p-2.5 rounded-lg border border-brand-green-200">
                          <div className="flex items-center justify-between text-[11px] text-stone-500">
                            <span>{t.pointsToRedeem}:</span>
                            <span className="font-mono font-bold text-stone-800">{redeemedPoints} pts</span>
                          </div>
                          
                          <input
                            id="cart-loyalty-slider"
                            type="range"
                            min="100"
                            max={maxPossiblePointsToRedeem}
                            step="100"
                            value={redeemedPoints < 100 ? 100 : redeemedPoints}
                            onChange={(e) => setRedeemedPoints(Number(e.target.value))}
                            className="w-full accent-brand-green-600 h-1 bg-stone-100 rounded-lg cursor-pointer"
                          />
                          
                          <div className="flex justify-between items-center text-[11px] font-bold text-brand-green-700 pt-1">
                            <span>{t.savingsAssured}:</span>
                            <span>-${(redeemedPoints/100).toFixed(2)} CAD</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[10px] text-stone-400 italic leading-relaxed">
                      {t.earnMoreAlert}
                    </p>
                  )}
                </div>
              )}

              {/* Checkout Form & Pricing Summary */}
              {cart.length > 0 && (
                <form onSubmit={handleCheckout} className="p-5 bg-white border-t border-stone-200 space-y-4">
                  {/* Quick Form fields */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-stone-400 mb-1">{t.completeName}</label>
                      <input
                        id="checkout-name-input"
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-stone-200/80 rounded-lg text-xs font-medium focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-stone-400 mb-1">{t.emailPlaceholder}</label>
                      <input
                        id="checkout-email-input"
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-stone-200/80 rounded-lg text-xs font-medium focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider font-bold text-stone-400 mb-1">{t.pickupNotes}</label>
                    <input
                      id="checkout-notes-input"
                      type="text"
                      placeholder={language === 'fr' ? "Ex: cueillette à 14h, fraises mûres s.v.p..." : "Ex: pickup at 2pm, fresh strawberries please..."}
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-stone-200/80 rounded-lg text-xs placeholder-stone-400 focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                    />
                  </div>

                  {/* Calculations breakdown */}
                  <div className="space-y-1.5 pt-2 border-t border-stone-100 text-xs text-stone-600">
                    <div className="flex justify-between text-stone-500">
                      <span>{t.subtotal}</span>
                      <span className="font-mono">${subtotalBeforeRedemption.toFixed(2)}</span>
                    </div>

                    {useLoyaltyPoints && redeemedPoints > 0 && (
                      <div className="flex justify-between text-brand-green-700 font-semibold bg-brand-green-50 px-2 py-0.5 rounded">
                        <span>{t.pointsToRedeem} ({redeemedPoints} pts):</span>
                        <span className="font-mono">-${pointsDiscount.toFixed(2)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-stone-500">
                      <span>{language === 'fr' ? 'Taxes :' : 'Taxes:'}</span>
                      <span className="text-[10px] italic">{t.taxExempt}</span>
                    </div>

                    <div className="flex justify-between text-sm font-bold text-stone-900 border-t border-stone-100 pt-2">
                      <span>{t.totalPrice}</span>
                      <span className="font-mono text-base text-brand-green-700">${ordertotal.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-600 bg-amber-50 rounded-lg px-2 py-1.5 border border-amber-100 mt-2">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      <span>{t.pointsToEarn.replace('{pts}', pointsToEarn.toString())}</span>
                    </div>
                  </div>

                  <button
                    id="checkout-submit-btn"
                    type="submit"
                    className="w-full py-3 rounded-xl bg-brand-green-700 hover:bg-brand-green-600 font-semibold text-xs tracking-wider uppercase text-white shadow-md shadow-brand-green-700/15 hover:shadow-brand-green-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{t.checkoutBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Dynamic Product Detail Overlay Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-xl bg-white rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col border border-stone-200"
            >
              
              {/* Image banner backdrop */}
              <div className="h-48 relative flex items-center justify-center overflow-hidden bg-stone-100">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-white/70 hover:bg-white text-stone-800 transition-colors shadow-sm cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <img 
                  src={selectedProduct.imageUrl} 
                  alt={language === 'fr' ? selectedProduct.nameFr : selectedProduct.nameEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                <span className="absolute bottom-3 left-4 px-3 py-1 bg-white/80 backdrop-blur-sm rounded-lg font-mono text-xs font-semibold text-stone-800 border border-white/45 shadow-sm">
                  {getCategoryName(selectedProduct.category)}
                </span>
              </div>

              {/* Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-6 overflow-y-auto">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-display font-extrabold text-2xl text-stone-900 leading-tight">
                      {language === 'fr' ? selectedProduct.nameFr : selectedProduct.nameEn}
                    </h3>
                    <span className="font-mono text-xl font-bold text-brand-green-700 shrink-0 ml-3">
                      ${(selectedProduct.price * discountMultiplier).toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1 text-xs font-semibold text-amber-500">
                    <Star className="w-4 h-4 fill-amber-500 mr-0.5" />
                    <span>{t.approvalRating.replace('{rating}', selectedProduct.rating.toString())}</span>
                  </div>

                  <p className="text-stone-600 text-sm leading-relaxed">
                    {language === 'fr' ? selectedProduct.descriptionFr : selectedProduct.descriptionEn}
                  </p>

                  <div className="border-t border-stone-100 pt-4 grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
                      <p className="text-stone-400 font-bold uppercase tracking-wider text-[9px] mb-0.5">{t.formatFormat}</p>
                      <p className="font-semibold text-stone-800">{language === 'fr' ? selectedProduct.unitFr : selectedProduct.unitEn}</p>
                    </div>
                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
                      <p className="text-stone-400 font-bold uppercase tracking-wider text-[9px] mb-0.5">{t.coopStock}</p>
                      <p className="font-mono font-bold text-stone-800">
                        {selectedProduct.stock > 0 
                          ? `${selectedProduct.stock} ${language === 'fr' ? selectedProduct.unitFr : selectedProduct.unitEn}` 
                          : t.outOfStock
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-stone-100">
                  <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
                    <span>{t.weeklyWeekly}</span>
                    <span>{t.pointsEarnedDollar}</span>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        addToCart(selectedProduct, 1);
                        setSelectedProduct(null);
                      }}
                      className="flex-1 py-3.5 bg-brand-green-700 hover:bg-brand-green-600 text-white font-semibold text-xs tracking-wider uppercase rounded-xl shadow-lg shadow-brand-green-700/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{t.addToCartBtn}</span>
                    </button>
                    
                    <button
                      onClick={() => setSelectedProduct(null)}
                      className="px-5 py-3.5 border border-stone-200 hover:bg-stone-50 text-stone-700 font-semibold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      {t.backBtn}
                    </button>
                  </div>
                </div>

              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
