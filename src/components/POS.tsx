import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingCart, User, Plus, Minus, Trash2, Search, CreditCard, Coins, 
  DollarSign, Printer, RefreshCw, FileText, Check, Lock, Unlock, Wifi, 
  Database, Award, X, Sparkles, Sliders, Smartphone, AlertCircle, ShoppingBag
} from 'lucide-react';
import { Product, Order, Employee, ClientProfile } from '../types';
import { getDB, saveProducts, saveOrders, saveClient, getClients, saveClients } from '../utils/db';

export default function POS() {
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  
  // Database state inside POS
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [clients, setClients] = useState<ClientProfile[]>([]);
  
  // Active POS Session states
  const [activeEmployee, setActiveEmployee] = useState<Employee | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Cart & checkout
  const [posCart, setPosCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [selectedClient, setSelectedClient] = useState<ClientProfile | null>(null);
  const [discountRate, setDiscountRate] = useState<number>(0); // 0, 0.10, 0.20
  
  // Checkout flow states
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'points' | null>(null);
  const [numpadValue, setNumpadValue] = useState<string>('');
  
  // Change calculation
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [changeDue, setChangeDue] = useState<number>(0);
  
  // Print queue & Receipt simulation
  const [printerName, setPrinterName] = useState<string>('Epson TM-T88VI (USB)');
  const [paperWidth, setPaperWidth] = useState<string>('80mm');
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [printSuccessMsg, setPrintSuccessMsg] = useState<string | null>(null);
  const [recentReceipt, setRecentReceipt] = useState<any | null>(null);
  
  // RJ12 cash drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [drawerMsg, setDrawerMsg] = useState<string | null>(null);
  
  // Scanner trigger alert
  const [scannerStatus, setScannerStatus] = useState<boolean>(true);
  const [scannerBeep, setScannerBeep] = useState<boolean>(false);
  
  // Fast Lookup for custom clients
  const [clientSearchQuery, setClientSearchQuery] = useState<string>('');
  const [showClientLookupModal, setShowClientLookupModal] = useState<boolean>(false);
  const [newClientName, setNewClientName] = useState<string>('');
  const [newClientPhone, setNewClientPhone] = useState<string>('');
  const [newClientEmail, setNewClientEmail] = useState<string>('');

  // Auto-load raw database on mount & support live storage synch
  useEffect(() => {
    const loadFullDataset = () => {
      const db = getDB();
      setProducts(db.products);
      setEmployees(db.employees);
      setClients(getClients());
    };

    loadFullDataset();
    
    // Default logged in clerk
    const db = getDB();
    const defaultClerk = db.employees[0] || null;
    setActiveEmployee(defaultClerk);

    // Cross-tab real-time storage sync
    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key === 'marche_products' || 
        e.key === 'marche_employees' || 
        e.key === 'marche_clients'
      ) {
        loadFullDataset();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const totalCalculations = () => {
    const subtotal = posCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const discountAmount = subtotal * discountRate;
    const discountedSubtotal = subtotal - discountAmount;
    
    // Quebec combined taxes: TPS (5%) and TVQ (9.975%) -> approx 14.975%
    const taxRate = 0.14975;
    const taxes = discountedSubtotal * taxRate;
    const finalTotal = discountedSubtotal + taxes;
    
    // Loyalty points earned: 1 point for every $1 spent (rounded)
    const pointsToEarn = Math.round(discountedSubtotal);
    
    return {
      subtotal,
      discountAmount,
      discountedSubtotal,
      taxes,
      finalTotal,
      pointsToEarn
    };
  };

  const calcs = totalCalculations();

  // Numpad events for Cash Cashier Input
  const handleNumpadPress = (val: string) => {
    if (val === 'C') {
      setNumpadValue('');
    } else if (val === '.') {
      if (!numpadValue.includes('.')) {
        setNumpadValue(prev => (prev === '' ? '0.' : prev + '.'));
      }
    } else {
      setNumpadValue(prev => prev + val);
    }
  };

  useEffect(() => {
    if (numpadValue) {
      const given = parseFloat(numpadValue);
      if (!isNaN(given)) {
        setCashGiven(given);
        const change = given - calcs.finalTotal;
        setChangeDue(change > 0 ? change : 0);
      }
    } else {
      setCashGiven(0);
      setChangeDue(0);
    }
  }, [numpadValue, calcs.finalTotal]);

  // Clerk PIN Lock screen logic
  const handleVerifyClerk = () => {
    const target = employees.find(e => e.pin === pinInput);
    if (target) {
      setActiveEmployee(target);
      setPinInput('');
      setPinError(null);
    } else {
      setPinError(language === 'fr' ? 'NIP incorrect. Réessayez.' : 'Invalid PIN. Try again.');
      setPinInput('');
    }
  };

  // Fast add to cart
  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    
    // Trigger virtual visual barcode scanner beep
    setScannerBeep(true);
    setTimeout(() => setScannerBeep(false), 200);

    setPosCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  // Adjust quantities
  const adjustQty = (productId: string, amount: number) => {
    setPosCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const freshQty = item.quantity + amount;
          if (freshQty <= 0) return null;
          if (freshQty > item.product.stock) return item;
          return { ...item, quantity: freshQty };
        }
        return item;
      }).filter(Boolean) as { product: Product; quantity: number }[];
    });
  };

  // Remove single line
  const removeLine = (productId: string) => {
    setPosCart(prev => prev.filter(item => item.product.id !== productId));
  };

  // Create an on-the-spot new member
  const handleCreateClient = () => {
    if (!newClientName) return;
    const newId = `CLI${Math.floor(100 + Math.random() * 900)}`;
    const fresh: ClientProfile = {
      id: newId,
      name: newClientName,
      email: newClientEmail || `${newClientName.toLowerCase().replace(/\s+/g, '')}@coop.ca`,
      phone: newClientPhone || '819-555-0100',
      pin: Math.floor(1000 + Math.random() * 9000).toString(),
      loyaltyPoints: 50, // Welcome points
      orders: []
    };
    
    const nextList = [...clients, fresh];
    setClients(nextList);
    saveClients(nextList);
    setSelectedClient(fresh);
    
    // Reset modal
    setNewClientName('');
    setNewClientPhone('');
    setNewClientEmail('');
    setShowClientLookupModal(false);
  };

  // Core Settlement / Submit transaction
  const handleFinalizeSale = () => {
    if (posCart.length === 0) return;
    
    // Decrement inventory stock
    const db = getDB();
    const updatedProducts = db.products.map(p => {
      const purchased = posCart.find(item => item.product.id === p.id);
      if (purchased) {
        return { ...p, stock: Math.max(0, p.stock - purchased.quantity) };
      }
      return p;
    });
    
    setProducts(updatedProducts);
    saveProducts(updatedProducts);

    // Update attached customer points
    if (selectedClient) {
      const nextPoints = paymentMethod === 'points'
        ? Math.max(0, selectedClient.loyaltyPoints - Math.round(calcs.finalTotal * 10)) // redemptions
        : selectedClient.loyaltyPoints + calcs.pointsToEarn;
        
      const refreshedClientObj = {
        ...selectedClient,
        loyaltyPoints: nextPoints
      };
      
      const refreshedList = clients.map(c => c.id === selectedClient.id ? refreshedClientObj : c);
      setClients(refreshedList);
      saveClients(refreshedList);
      saveClient(refreshedClientObj);
      setSelectedClient(refreshedClientObj);
    }

    // Build custom POS order model
    const newOrder: Order = {
      id: `POS-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toISOString(),
      items: posCart.map(item => ({
        productId: item.product.id,
        productName: language === 'fr' ? item.product.nameFr : item.product.nameEn,
        quantity: item.quantity,
        price: item.product.price
      })),
      total: parseFloat(calcs.finalTotal.toFixed(2)),
      status: 'completed',
      clientName: selectedClient ? selectedClient.name : 'Vente Caisse Anonyme',
      clientEmail: selectedClient ? selectedClient.email : 'caisse@marchedususie.com'
    };

    const nextOrders = [newOrder, ...db.orders];
    saveOrders(nextOrders);

    // Construct receipt dataset to print
    setRecentReceipt({
      orderId: newOrder.id,
      clerkName: activeEmployee?.name || 'Caisse Principale',
      items: [...posCart],
      summary: calcs,
      paymentMethod,
      cashGiven: paymentMethod === 'cash' ? cashGiven : calcs.finalTotal,
      changeDue: paymentMethod === 'cash' ? changeDue : 0,
      client: selectedClient
    });

    // Auto trigger hardware simulations
    setIsPrinting(true);
    setPrintSuccessMsg(null);
    setIsDrawerOpen(true);
    setDrawerMsg(language === 'fr' ? "✓ Impulsion RJ12 transmise ! Tiroir à monnaie ouvert." : "✓ Drawer popped!");

    setTimeout(() => {
      setIsPrinting(false);
      setPrintSuccessMsg(
        language === 'fr'
          ? `✓ Reçu ${newOrder.id} émis avec succès sur ${printerName}`
          : `✓ Slip ${newOrder.id} output forwarded successfully`
      );
    }, 1500);

    // Clear cart and pay state
    setPosCart([]);
    setPaymentMethod(null);
    setNumpadValue('');
    setDiscountRate(0);
  };

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'Tous' || p.category === selectedCategory;
    const matchesQuery = searchQuery === '' || 
      p.nameFr.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.id.includes(searchQuery);
    return matchesCategory && matchesQuery;
  });

  return (
    <div id="pos-fullscreen-app" className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans select-none overflow-hidden relative">
      
      {/* VIRTUAL BARCODE SCANNER BEEP SOUND SIMULATION OVERLAY */}
      <AnimatePresence>
        {scannerBeep && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 0.3 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-emerald-500 z-50 pointer-events-none flex items-center justify-center"
          >
            <div className="bg-stone-950/90 text-emerald-400 px-6 py-3 rounded-full text-xs uppercase font-black tracking-widest border border-emerald-500 shadow-xl">
              BEEP! SCANNER 1D/2D OK
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECURE TERMINAL HEADER BAR */}
      <header className="bg-stone-900 border-b border-stone-800 px-6 py-4 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-display font-black text-lg">
            S
          </div>
          <div>
            <h1 className="font-display font-extrabolt text-sm tracking-wide text-white flex items-center gap-1.5 uppercase font-black">
              <span>SUSIE TERMINAL ACTIVE COOP</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </h1>
            <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">
              {language === 'fr' ? 'Isolateur de Caisse Certifié ✔' : 'Tactile Safe Mode Register ✔'}
            </p>
          </div>
        </div>

        {/* Informative instructions indicating no back-button. Complete manual address bar manipulation required */}
        <div className="hidden lg:flex items-center gap-4 bg-stone-850/80 px-4 py-2 border border-stone-800 rounded-2xl max-w-md">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <p className="text-[11px] text-stone-300 leading-normal">
            {language === 'fr' 
              ? "Caisse isolée. Pour retourner au site web principal de la coop, effacez manuellement '/pos' en haut de l'adresse URL."
              : "Isolated client. To return to the main co-op site, manually clear '/pos' in your address bar."}
          </p>
        </div>

        {/* Options to lock clerk role, view language, scanner status */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLanguage(prev => prev === 'fr' ? 'en' : 'fr')}
            className="px-3 py-1.5 bg-stone-800 text-stone-300 rounded-lg text-xs font-bold font-mono hover:bg-stone-700 uppercase"
          >
            {language === 'fr' ? 'English (EN)' : 'Français (FR)'}
          </button>
          
          <div className="flex items-center gap-1.5 text-xs text-stone-400 bg-stone-950 px-3 py-1.5 rounded-lg border border-stone-850">
            <Wifi className="w-3.5 h-3.5 text-emerald-500" />
            <span className="font-mono text-[10px]">9600 BAUD</span>
          </div>

          {activeEmployee ? (
            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="block text-xs font-black text-white">{activeEmployee.name}</span>
                <span className="block text-[9px] text-amber-500 font-bold uppercase">{activeEmployee.role}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveEmployee(null)}
                className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-red-950 text-stone-400 hover:text-red-400 flex items-center justify-center transition-all cursor-pointer"
                title="S'enregistrer / Lock Operator"
              >
                <Lock className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span className="text-xs text-red-400 font-extrabold uppercase animate-pulse">NO SYSTEM OP</span>
          )}
        </div>
      </header>

      {/* MAIN LAYOUT SPLITTER */}
      {activeEmployee === null ? (
        
        /* PIN COOP OPERATOR LOCK SCREEN */
        <div className="flex-1 flex flex-col items-center justify-center bg-stone-950 z-10 font-mono">
          <div className="w-full max-w-sm bg-stone-900 border border-stone-800 p-8 rounded-3xl space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl"></div>
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-white font-extrabold text-sm uppercase tracking-widest">{language === 'fr' ? 'VERROUILLAGE SÉCURISÉ' : 'SECURE TERMINAL'}</h2>
              <p className="text-[11px] text-stone-400">{language === 'fr' ? 'Saisissez votre NIP coopératif d\'employé de caisse' : 'Please authenticate cashier pin to unlock terminal'}</p>
            </div>

            <div className="space-y-4">
              <div className="bg-stone-950 border border-stone-800 rounded-2xl p-4 text-center tracking-[1.5em] text-2xl font-black text-amber-400 min-h-[60px]">
                {pinInput.split('').map(() => '●').join('') || <span className="text-stone-750 text-xs tracking-normal font-sans uppercase font-bold">{language === 'fr' ? 'Saisir NIP...' : 'Saisir NIP...'}</span>}
              </div>

              {pinError && (
                <p className="text-center text-xs text-red-500 font-bold">{pinError}</p>
              )}

              {/* Security numpad */}
              <div className="grid grid-cols-3 gap-2.5">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (pinInput.length < 4) setPinInput(prev => prev + num);
                    }}
                    className="h-14 bg-stone-800 hover:bg-stone-700 active:bg-stone-650 rounded-xl font-bold text-lg text-white transition-all cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
                
                <button
                  type="button"
                  onClick={() => setPinInput('')}
                  className="h-14 bg-stone-850 hover:bg-stone-800 rounded-xl font-bold text-xs text-stone-400 transition-all cursor-pointer"
                >
                  CLEAR
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    if (pinInput.length < 4) setPinInput(prev => prev + '0');
                  }}
                  className="h-14 bg-stone-800 hover:bg-stone-700 rounded-xl font-bold text-lg text-white transition-all cursor-pointer"
                >
                  0
                </button>

                <button
                  key="enter-pin"
                  type="button"
                  onClick={handleVerifyClerk}
                  className="h-14 bg-amber-500 hover:bg-amber-600 text-stone-950 font-black rounded-xl text-xs transition-all flex items-center justify-center cursor-pointer"
                >
                  ENTER
                </button>
              </div>

              <div className="pt-2 text-center">
                <p className="text-[10px] text-stone-650 uppercase font-black tracking-wider">MARCHÉ DE SUSIE • ROUYN-NORANDA</p>
              </div>
            </div>
          </div>
        </div>

      ) : (

        /* ACTIVE TERMINAL MAIN SPLIT INTERFACE */
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* LEFT: SELECTION GRID (PRODUCT BOOK) */}
          <div className="flex-1 flex flex-col p-6 space-y-5 overflow-y-auto border-r border-stone-900">
            
            {/* SEARCH AND BARCODE SCANNER EMULATOR BAR */}
            <div className="bg-stone-900 border border-stone-800 p-4 rounded-2xl flex flex-col md:flex-row items-center gap-4">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-500" />
                <input
                  type="text"
                  placeholder={language === 'fr' 
                    ? "Scanner un code ou saisir un produit coopératif..." 
                    : "Simulate barcode scan or enter search query..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-850 rounded-xl text-xs text-white pl-10 pr-4 py-3 outline-none focus:border-amber-500 font-sans"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Fast Categories filter pill list */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none">
                {(() => {
                  // Get unique categories from currently loaded products
                  const uniqueCategories: string[] = Array.from(new Set(products.map(p => p.category as string).filter(Boolean)));
                  
                  // Keep a base set of standard French/English matched crop categories, then append any custom ones
                  const baseCategories = ['Fruit', 'Vegetable', 'Local Product', 'Herbs'];
                  const categories = ['Tous', ...baseCategories, ...uniqueCategories.filter(cat => !baseCategories.includes(cat))];

                  return categories.map((cat) => {
                    let labelFR = cat;
                    let labelEN = cat;
                    if (cat === 'Tous') {
                      labelFR = 'Tout';
                      labelEN = 'All';
                    } else if (cat === 'Fruit') {
                      labelFR = 'Fruits';
                      labelEN = 'Fruits';
                    } else if (cat === 'Vegetable') {
                      labelFR = 'Légumes';
                      labelEN = 'Vegetables';
                    } else if (cat === 'Local Product') {
                      labelFR = 'Terroir';
                      labelEN = 'Local';
                    } else if (cat === 'Herbs') {
                      labelFR = 'Fines Herbes';
                      labelEN = 'Herbs';
                    }

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-amber-500 text-stone-950 shadow'
                            : 'bg-stone-950 text-stone-400 hover:text-white border border-stone-850'
                        }`}
                      >
                        {language === 'fr' ? labelFR : labelEN}
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            {/* PRODUCT TILES GRID */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-4 max-h-[550px] scrollbar-none">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => {
                  const inCartCount = posCart.find(item => item.product.id === p.id)?.quantity || 0;
                  const isOutOfStock = p.stock <= 0;
                  
                  return (
                    <div
                      key={p.id}
                      onClick={() => !isOutOfStock && addToCart(p)}
                      className={`relative rounded-2xl border p-4 flex flex-col justify-between transition-all duration-150 cursor-pointer ${
                        isOutOfStock 
                          ? 'bg-stone-900/40 border-stone-900 opacity-40 cursor-not-allowed'
                          : inCartCount > 0
                            ? 'bg-stone-900 border-amber-500/80 shadow'
                            : 'bg-stone-900/60 border-stone-800 hover:border-stone-700 hover:bg-stone-900'
                      }`}
                    >
                      {/* Product Stock indicators */}
                      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                        {p.stock <= 5 && p.stock > 0 && (
                          <span className="bg-red-950 text-red-400 font-bold text-[8px] uppercase px-1.5 py-0.5 rounded-full border border-red-900 animate-pulse">
                            LOW
                          </span>
                        )}
                        <span className="text-[9px] text-stone-500 font-bold">
                          {p.stock} Qty
                        </span>
                      </div>

                      {/* Small image inside tile */}
                      <div className="w-12 h-12 rounded-xl overflow-hidden mb-3.5 bg-stone-950 border border-stone-800">
                        <img 
                          src={p.imageUrl} 
                          alt={p.nameFr} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-sans font-extrabold text-xs text-white line-clamp-1">
                          {language === 'fr' ? p.nameFr : p.nameEn}
                        </h4>
                        <p className="text-[10px] text-stone-400 capitalize">
                          {p.category === 'Local Product' ? 'Terroir' : p.category}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <span className="text-sm font-mono font-bold text-amber-400">${p.price.toFixed(2)}</span>
                        <span className="text-[10px] text-stone-500 italic max-w-[60px] truncate">
                          /{language === 'fr' ? p.unitFr : p.unitEn}
                        </span>
                      </div>

                      {/* Attached cart count batch */}
                      {inCartCount > 0 && (
                        <div className="absolute -left-1 -top-1 w-6 h-6 bg-amber-500 text-stone-950 text-xs font-black rounded-lg flex items-center justify-center animate-bounce shadow">
                          {inCartCount}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full py-16 text-center text-stone-500 font-mono text-xs">
                  {language === 'fr' ? 'AUCUN PRODUIT TROUVÉ' : 'NO PRODUCTS MATCH FILTER'}
                </div>
              )}
            </div>

            {/* QUICK PRE-SET COOP BARCODE SHORTCUTS SHEET */}
            <div className="bg-stone-900 p-4 border border-stone-850 rounded-2xl space-y-3">
              <h5 className="text-[11px] font-black uppercase text-amber-500 tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                <span>{language === 'fr' ? 'Barcodes Virtuels : Sélection Rapide de Paniers Récolte' : 'Quick Basket Virtual Code List'}</span>
              </h5>
              <div className="flex flex-wrap gap-2.5">
                {products.filter(p => p.id.includes('basket')).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addToCart(p)}
                    className="bg-stone-950 hover:bg-stone-850 border border-stone-800 text-stone-300 hover:text-white px-3.5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>{language === 'fr' ? p.nameFr : p.nameEn} - ${p.price}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT: TACTILE TICKET CHECKOUT DRAWER */}
          <div className="w-full lg:w-[460px] bg-stone-900 border-l border-stone-850 flex flex-col justify-between overflow-y-auto">
            
            {/* Selected Client segment */}
            <div className="p-4 border-b border-stone-850 bg-stone-950/60 sticky top-0 z-10 flex items-center justify-between">
              {selectedClient ? (
                <div className="flex items-center gap-3 w-full justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-900/40 text-emerald-400 flex items-center justify-center font-bold text-sm">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-white">{selectedClient.name}</h5>
                      <span className="text-[10px] text-stone-400 flex items-center gap-1">
                        <Award className="w-3 h-3 text-amber-500" />
                        <span>{selectedClient.loyaltyPoints} {language === 'fr' ? 'Points Coop' : 'Co-op Points'}</span>
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedClient(null)}
                    className="text-[11px] text-stone-500 hover:text-red-400 font-extrabold uppercase uppercase cursor-pointer"
                  >
                    REFUSER
                  </button>
                </div>
              ) : (
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs text-stone-400 font-bold">{language === 'fr' ? 'Client Anonyme lié' : 'No Loyalty Profile Linked'}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setClientSearchQuery('');
                      setShowClientLookupModal(true);
                    }}
                    className="bg-stone-800 hover:bg-stone-750 text-white font-black text-[10px] uppercase tracking-wider px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3 h-3 text-amber-500" />
                    <span>{language === 'fr' ? 'Lier Membre Coop' : 'Link Co-op Member'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* LIVE CART BOX LIST */}
            <div className="flex-1 p-4 overflow-y-auto max-h-[250px] space-y-2.5 scrollbar-none bg-stone-950/30">
              {posCart.length > 0 ? (
                posCart.map((item) => (
                  <div 
                    key={item.product.id}
                    className="bg-stone-900 border border-stone-850 p-3 rounded-xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <h5 className="font-extrabold text-white truncate text-[12px]">{language === 'fr' ? item.product.nameFr : item.product.nameEn}</h5>
                      <span className="text-[10px] text-stone-500 font-mono">${item.product.price.toFixed(2)} /unit</span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-stone-950 border border-stone-850 px-2 py-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => adjustQty(item.product.id, -1)}
                        className="text-stone-400 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-amber-400 font-mono min-w-4 text-center text-[11px]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustQty(item.product.id, 1)}
                        className="text-stone-400 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[70px]">
                      <span className="font-mono text-sm font-bold text-white block">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeLine(item.product.id)}
                      className="text-stone-650 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="h-44 flex flex-col items-center justify-center text-center text-stone-600 font-mono space-y-2">
                  <ShoppingCart className="w-8 h-8 text-stone-700 animate-pulse" />
                  <p className="text-[11px] uppercase tracking-wider">{language === 'fr' ? 'Caisse Enregistreuse Vide' : 'Register Cart is Empty'}</p>
                </div>
              )}
            </div>

            {/* DISCOUNTS & SYSTEM VALUE COUPLERS */}
            <div className="p-4 border-t border-b border-stone-850 bg-stone-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                  {language === 'fr' ? 'Calculateurs de Rabais en Caisse' : 'Cash Register Campaign Rabais'}
                </span>
                {discountRate > 0 && (
                  <span className="text-[10px] bg-red-950 text-red-400 font-black uppercase px-2 py-0.5 rounded-full border border-red-900">
                    -{discountRate * 100}% Applied
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 0, label: '0%' },
                  { value: 0.10, label: '10%' },
                  { value: 0.20, label: '20%' }
                ].map((disc) => (
                  <button
                    key={disc.label}
                    type="button"
                    onClick={() => setDiscountRate(disc.value)}
                    className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      discountRate === disc.value 
                        ? 'bg-amber-500 hover:bg-amber-600 text-stone-900 shadow'
                        : 'bg-stone-800 hover:bg-stone-750 text-stone-300'
                    }`}
                  >
                    {disc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* AMUNDSEN TOTAL SUMMARY METRICS */}
            <div className="p-4 bg-stone-950 space-y-2 font-mono text-xs">
              <div className="flex justify-between text-stone-400">
                <span>{language === 'fr' ? 'Sous-total caisse :' : 'Subtotal :'}</span>
                <span>${calcs.subtotal.toFixed(2)}</span>
              </div>
              {calcs.discountAmount > 0 && (
                <div className="flex justify-between text-red-400">
                  <span>{language === 'fr' ? 'Rabais déduit :' : 'Discount minus :'}</span>
                  <span>-${calcs.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-400">
                <span>{language === 'fr' ? 'Taxes TPS/TVQ combinées (14.975%)' : 'Combined Taxes (14.975%)'}</span>
                <span>${calcs.taxes.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-amber-500 font-bold border-t border-stone-850 pt-2 text-sm">
                <span>{language === 'fr' ? 'MONTANT À COMBINER :' : 'GRAND TOTAL :'}</span>
                <span className="text-xl font-bold">${calcs.finalTotal.toFixed(2)}</span>
              </div>
              {selectedClient && (
                <div className="bg-emerald-950/40 border border-emerald-900 text-emerald-400 font-sans p-2.5 rounded-xl text-[11px] leading-normal mt-2">
                  ✨ {language === 'fr' ? `Gains fidélité : +${calcs.pointsToEarn} Points` : `Earning: +${calcs.pointsToEarn} Loyalty Points`}
                </div>
              )}
            </div>

            {/* INTERACTIVE PAY METHOD SELECTION BUTTONS */}
            <div className="p-4 border-t border-stone-850 space-y-4 bg-stone-900">
              
              <div className="space-y-2">
                <span className="block text-[10px] font-black uppercase text-stone-500 tracking-wider">
                  {language === 'fr' ? 'Sélection du Mode de Règlement' : 'Final Payment Settlement'}
                </span>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('cash');
                      setNumpadValue('');
                    }}
                    className={`py-3.5 rounded-xl text-xs font-black uppercase tracking-wider flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === 'cash' 
                        ? 'bg-amber-500 text-stone-950 shadow'
                        : 'bg-stone-800 hover:bg-stone-750 text-stone-300'
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    <span>{language === 'fr' ? 'Cash' : 'Cash'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('card');
                      setNumpadValue(calcs.finalTotal.toFixed(2));
                    }}
                    className={`py-3.5 rounded-xl text-xs font-black uppercase tracking-wider flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === 'card' 
                        ? 'bg-amber-500 text-stone-950 shadow'
                        : 'bg-stone-800 hover:bg-stone-750 text-stone-300'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>{language === 'fr' ? 'Carte' : 'POS Card'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!selectedClient || selectedClient.loyaltyPoints < Math.round(calcs.finalTotal * 10)}
                    onClick={() => {
                      setPaymentMethod('points');
                      setNumpadValue(calcs.finalTotal.toFixed(2));
                    }}
                    className={`py-3.5 rounded-xl text-xs font-black uppercase tracking-wider flex flex-col items-center justify-center gap-1.5 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${
                      paymentMethod === 'points' 
                        ? 'bg-amber-500 text-stone-950 shadow'
                        : 'bg-stone-800 hover:bg-stone-750 text-stone-300'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    <span>{language === 'fr' ? 'Points' : 'Points'}</span>
                  </button>
                </div>
              </div>

              {/* CASH TERMINAL CALCULATOR INTERACTIVE BLOCK */}
              {paymentMethod === 'cash' && (
                <div className="bg-stone-950 border border-stone-800 p-4 rounded-2xl space-y-4 animate-fade-in font-mono">
                  
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="block text-[10px] text-stone-500 font-bold uppercase">{language === 'fr' ? 'Espèces reçues :' : 'Cash tendered :'}</span>
                      <span className="text-lg font-bold text-white">${cashGiven.toFixed(2)}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-stone-500 font-bold uppercase">{language === 'fr' ? 'Monnaie à rendre :' : 'Change back :'}</span>
                      <span className="text-lg font-bold text-emerald-400 font-bold">${changeDue.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2">
                    
                    {/* Left 9 Buttons layout */}
                    <div className="col-span-8 grid grid-cols-3 gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, '.', 'C'].map((sym) => (
                        <button
                          key={sym.toString()}
                          type="button"
                          onClick={() => handleNumpadPress(sym.toString())}
                          className="h-10 bg-stone-900 border border-stone-850 hover:bg-stone-800 text-white rounded-lg font-bold text-sm cursor-pointer"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>

                    {/* Right Shortcut Cash keys */}
                    <div className="col-span-4 flex flex-col gap-1.5">
                      {[
                        { val: calcs.finalTotal, label: 'Exact' },
                        { val: 10, label: '$10.00' },
                        { val: 20, label: '$20.00' },
                        { val: 50, label: '$50.00' }
                      ].map((quick) => (
                        <button
                          key={quick.label}
                          type="button"
                          onClick={() => {
                            setNumpadValue(quick.val.toFixed(2));
                          }}
                          className="h-7 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded text-[10px] font-black uppercase cursor-pointer"
                        >
                          {quick.label}
                        </button>
                      ))}
                    </div>

                  </div>
                </div>
              )}

              {/* DYNAMIC ACTION TRIGGER AND RESET */}
              <div className="space-y-2">
                <button
                  type="button"
                  id="finalize-sale-trigger"
                  onClick={handleFinalizeSale}
                  disabled={posCart.length === 0 || !paymentMethod || (paymentMethod === 'cash' && cashGiven < calcs.finalTotal)}
                  className={`w-full py-4 rounded-xl text-xs tracking-wider transition-all shadow-md font-black uppercase flex items-center justify-center gap-2 cursor-pointer ${
                    posCart.length > 0 && paymentMethod && (paymentMethod !== 'cash' || cashGiven >= calcs.finalTotal)
                      ? 'bg-amber-500 hover:bg-amber-600 text-stone-950 font-black'
                      : 'bg-stone-800 text-stone-500 opacity-60 cursor-not-allowed font-medium'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'fr' ? 'Enregistrer & Conclure la Vente' : 'Submit Settlement Checkout'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPosCart([]);
                    setSelectedClient(null);
                    setPaymentMethod(null);
                    setNumpadValue('');
                  }}
                  disabled={posCart.length === 0}
                  className="w-full py-2 bg-stone-800/80 hover:bg-red-950 text-stone-400 hover:text-red-400 text-[10px] uppercase font-black tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{language === 'fr' ? 'Abandonner le Panier' : 'Void Current Ticket'}</span>
                </button>
              </div>

            </div>

            {/* EPSON PHYSICAL THERMAL RECEIPT EMULATOR WIDGET POPPER */}
            {recentReceipt && (
              <div className="p-4 border-t border-stone-850 bg-stone-950 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-stone-500 uppercase">{language === 'fr' ? 'Impression en direct via driver' : 'Spooler hardware output'}</span>
                  <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    ONLINE
                  </span>
                </div>

                <div 
                  className="bg-white p-5 text-stone-850 font-mono text-[10px] leading-relaxed select-text shadow-inner w-full max-w-sm mx-auto"
                  style={{
                    borderTop: '4px dotted #ccc',
                    borderBottom: '4px dotted #ccc',
                  }}
                >
                  <div className="text-center space-y-1">
                    <h6 className="font-extrabold text-stone-950 tracking-wider">*** {language === 'fr' ? 'MARCHÉ DE SUSIE COOP' : "SUSIE'S COOP"} ***</h6>
                    <p className="text-[8px]">Rouyn-Noranda, Québec, J9X 5C3</p>
                    <p className="text-[8px]">Tél : (819) 555-0192</p>
                    <p className="text-[8px] text-stone-400">Date: {new Date().toLocaleDateString('fr-CA')} - Operator: {recentReceipt.clerkName}</p>
                  </div>

                  <div className="mt-3 border-t border-b border-dashed border-stone-300 py-1.5 space-y-1">
                    {recentReceipt.items.map((it: any) => (
                      <div key={it.product.id} className="flex justify-between">
                        <span>{it.quantity}x {language === 'fr' ? it.product.nameFr : it.product.nameEn}</span>
                        <span>${(it.product.price * it.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 text-right space-y-0.5 border-b border-dashed border-stone-300 pb-1.5">
                    <div className="flex justify-between">
                      <span>{language === 'fr' ? 'Sous-total :' : 'Subtotal :'}</span>
                      <span>${recentReceipt.summary.subtotal.toFixed(2)}</span>
                    </div>
                    {recentReceipt.summary.discountAmount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>{language === 'fr' ? 'Rabais :' : 'Discount minus :'}</span>
                        <span>-${recentReceipt.summary.discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>TPS + TVQ (14.975%) :</span>
                      <span>${recentReceipt.summary.taxes.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-stone-950 text-xs pt-1 border-t border-dotted border-stone-300">
                      <span>TOTAL FACTURÉ :</span>
                      <span>${recentReceipt.summary.finalTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[9px]">
                      <span>{language === 'fr' ? 'Règlement :' : 'Payment :'}</span>
                      <span className="uppercase font-bold">{recentReceipt.paymentMethod}</span>
                    </div>
                    {recentReceipt.paymentMethod === 'cash' && (
                      <>
                        <div className="flex justify-between text-[9px]">
                          <span>{language === 'fr' ? 'Espèces remises :' : 'Cash tendered :'}</span>
                          <span>${recentReceipt.cashGiven.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-[9px] text-emerald-700 font-bold">
                          <span>{language === 'fr' ? 'Monnaie rendue :' : 'Change due :'}</span>
                          <span>${recentReceipt.changeDue.toFixed(2)}</span>
                        </div>
                      </>
                    )}
                    {recentReceipt.client && (
                      <div className="text-[8px] bg-stone-50 border border-stone-150 p-1.5 rounded text-stone-600 space-y-0.5 mt-1">
                        <p className="font-bold text-stone-750">Membre : {recentReceipt.client.name}</p>
                        <p>Nouveau solde : {recentReceipt.client.loyaltyPoints} Points</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 text-center space-y-1">
                    <div className="select-none tracking-widest text-[8px] font-bold">
                      *POS-{recentReceipt.orderId}*
                    </div>
                    <p className="text-[8px] uppercase">{language === 'fr' ? 'Merci de soutenir le Marché local !' : 'Thank you for your business!'}</p>
                  </div>
                </div>

                {printSuccessMsg && (
                  <p className="text-center text-[10px] text-emerald-400 font-mono font-bold leading-normal">
                    {printSuccessMsg}
                  </p>
                )}
              </div>
            )}

            {/* PHYSICAL RJ12 CASH DRAWER BOX POPPER */}
            {isDrawerOpen && (
              <div className="p-4 border-t border-stone-850 bg-stone-900 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-amber-500">{language === 'fr' ? 'Port RJ12 : Tiroir Ouvert !' : 'RJ12 port: Drawer sprung!'}</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
                </div>
                
                {drawerMsg && (
                  <p className="text-[10px] text-stone-300 font-mono leading-normal">
                    {drawerMsg}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsDrawerOpen(false);
                    setDrawerMsg(null);
                  }}
                  className="w-full py-1.5 bg-stone-950 text-stone-400 hover:text-white rounded text-[9px] font-black uppercase tracking-wider"
                >
                  {language === 'fr' ? 'Refermer Physiquement le Tiroir Caisse' : 'Push Cash Drawer Back and Secure'}
                </button>
              </div>
            )}

          </div>

          {/* LOYALTY CLIENT LINKER DIALOG SHEET */}
          <AnimatePresence>
            {showClientLookupModal && (
              <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-stone-900 border border-stone-800 rounded-3xl p-6 w-full max-w-lg space-y-6 relative"
                >
                  <button
                    type="button"
                    onClick={() => setShowClientLookupModal(false)}
                    className="absolute right-4 top-4 text-stone-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="space-y-1">
                    <h4 className="font-display font-extrabold text-lg text-white">
                      {language === 'fr' ? 'Liaison de Client Fidélité' : 'Link Customer Account'}
                    </h4>
                    <p className="text-xs text-stone-400">
                      {language === 'fr' 
                        ? 'Recherchez un membre existant ou créez instantanément un nouveau profil pour accumuler des Points.'
                        : 'Search existing database profiles or create an on-the-spot profile to receive points.'}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Search member */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase text-stone-400 tracking-wider">
                        {language === 'fr' ? 'Rechercher par nom ou téléphone :' : 'Find by name or phone number :'}
                      </label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                        <input
                          type="text"
                          placeholder="Ex: Joseph Bouchard, 819-555..."
                          value={clientSearchQuery}
                          onChange={(e) => setClientSearchQuery(e.target.value)}
                          className="w-full bg-stone-950 border border-stone-850 rounded-xl text-xs text-white pl-9 pr-4 py-2.5 outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {/* Filtered list of registered clients */}
                    <div className="bg-stone-950 rounded-xl max-h-36 overflow-y-auto border border-stone-850 p-2 space-y-1 scrollbar-none">
                      {clients.filter(c => 
                        c.name.toLowerCase().includes(clientSearchQuery.toLowerCase()) || 
                        c.phone.includes(clientSearchQuery)
                      ).map(c => (
                        <div 
                          key={c.id} 
                          onClick={() => {
                            setSelectedClient(c);
                            setShowClientLookupModal(false);
                          }}
                          className="flex items-center justify-between p-2 hover:bg-stone-900 rounded-lg cursor-pointer text-xs transition-all"
                        >
                          <div>
                            <span className="font-bold text-white block">{c.name}</span>
                            <span className="text-[10px] text-stone-500 font-mono">{c.phone}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded text-[10px] border border-amber-500/20">
                              {c.loyaltyPoints} PTS
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Quick creation of a client details if not found */}
                    <div className="border-t border-stone-800 pt-4 space-y-3">
                      <h5 className="text-[10px] font-black uppercase text-amber-500 tracking-wider">{language === 'fr' ? 'Créer Instantanément un Nouveau Profil' : 'Create New Member Profile'}</h5>
                      
                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <input
                            type="text"
                            placeholder={language === 'fr' ? 'Nom complet' : 'Full Name'}
                            value={newClientName}
                            onChange={(e) => setNewClientName(e.target.value)}
                            className="w-full bg-stone-950 border border-stone-850 rounded-lg text-xs text-white px-3 py-2 outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <input
                            type="text"
                            placeholder={language === 'fr' ? 'Téléphone' : 'Phone'}
                            value={newClientPhone}
                            onChange={(e) => setNewClientPhone(e.target.value)}
                            className="w-full bg-stone-950 border border-stone-850 rounded-lg text-xs text-white px-3 py-2 outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <input
                          type="email"
                          placeholder={language === 'fr' ? 'Courriel (optionnel)' : 'Email (optional)'}
                          value={newClientEmail}
                          onChange={(e) => setNewClientEmail(e.target.value)}
                          className="w-full bg-stone-950 border border-stone-850 rounded-lg text-xs text-white px-3 py-2 outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleCreateClient}
                        disabled={!newClientName}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-stone-950 font-black tracking-wider text-[11px] uppercase rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{language === 'fr' ? 'Enregistrer & Sélectionner' : 'Add to Database & Link'}</span>
                      </button>
                    </div>

                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>
      )}

      {/* SECURE SUB-FOOTER META DATA */}
      <footer className="bg-stone-950 border-t border-stone-900 px-6 py-3 flex items-center justify-between text-[10px] text-stone-600">
        <div>
          <span>MARCHÉ COOPERATIF DE ROUYN-NORANDA • CLIENT TACTILE TERMINAL v3.2</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{language === 'fr' ? 'Mode Caisse :' : 'Mode :'} <strong className="text-stone-400 font-mono font-bold">100% OFFLINE SECURE CACHE ACTIVE</strong></span>
          <span className="text-stone-400">STORE_STATUS: <strong className="text-emerald-500 uppercase font-black">OPEN</strong></span>
        </div>
      </footer>

    </div>
  );
}
