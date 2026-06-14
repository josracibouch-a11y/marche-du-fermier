import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order, Employee, ShiftLog, AdminSettings, ClientProfile, CartItem, Recipe } from './types';
import { getDB, fetchFromFirebase } from './utils/db';

// Individual layouts
import Header from './components/Header';
import Hero from './components/Hero';
import Shop from './components/Shop';
import Portal from './components/Portal';
import ClientPortal from './components/ClientPortal';
import EmployeePortal from './components/EmployeePortal';
import SusiePortal from './components/SusiePortal';
import PortalSelector from './components/PortalSelector';
import About from './components/About';
import Footer from './components/Footer';
import POS from './components/POS';
import Recipes from './components/Recipes';
import Calendar from './components/Calendar';

export default function App() {
  const [activeTab, setActiveTab] = useState<'shop' | 'about' | 'portal' | 'recipes' | 'calendar'>('shop');
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [isSusieLoggedIn, setIsSusieLoggedIn] = useState(false);
  
  // URL route tracking for isolated POS screen
  const [currentPath, setCurrentPath] = useState(
    typeof window !== 'undefined' 
      ? window.location.pathname + window.location.hash + window.location.search 
      : '/'
  );

  // Firebase Live Sync Initialization
  useEffect(() => {
    fetchFromFirebase();
  }, []);


  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname + window.location.hash + window.location.search);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    
    // Periodically poll changes (e.g. address bar type-ins or route pushes)
    const interval = setInterval(handleLocationChange, 400);

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      clearInterval(interval);
    };
  }, []);

  const isPOS = currentPath.toLowerCase().includes('pos');

  // Local synchronized DB states
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<ShiftLog[]>([]);
  const [settings, setSettings] = useState<AdminSettings>({
    featuredMessage: '',
    storeStatus: 'Open',
    discountMultiplier: 1.0
  });
  const [client, setClient] = useState<ClientProfile>({
    id: '',
    name: '',
    email: '',
    phone: '',
    pin: '',
    loyaltyPoints: 0,
    orders: []
  });
  const [recipes, setRecipes] = useState<Recipe[]>([]);

  // Client shopping cart states
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Load database on mount
  useEffect(() => {
    const db = getDB();
    setProducts(db.products);
    setOrders(db.orders);
    setEmployees(db.employees);
    setShifts(db.shifts);
    setSettings(db.settings);
    setClient(db.client);
  }, []);

  // Sync back live logs if checkout orders change to reflect order tracking immediately
  const handleOrderSuccess = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
  };

  // Render completely isolated POS view in Secured Mode
  if (isPOS) {
    return <POS />;
  }

  return (
    <div id="marche-app" className="min-h-screen flex flex-col justify-between selection:bg-brand-green-100 selection:text-brand-green-900 bg-[#fbfbfa]">
      
      {/* Navigation Sticky Glass Header */}
      {!isSusieLoggedIn && (
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
          onCartToggle={() => setCartOpen(!cartOpen)}
          currentStoreStatus={settings.storeStatus}
          language={language}
          setLanguage={setLanguage}
        />
      )}

      {/* Main Content Layout */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: SHOP & SEASONS */}
          {!isSusieLoggedIn && activeTab === 'shop' && (
            <motion.div
              key="shop-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              {/* Modern cinematic slider hero */}
              <Hero 
                onExploreClick={() => {
                  const targetElement = document.getElementById('shop-search-input');
                  if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    targetElement.focus();
                  }
                }}
                featuredNotice={settings.featuredMessage}
                storeStatus={settings.storeStatus}
                language={language}
              />

              {/* Dynamic store components with cart panel */}
              <Shop
                products={products}
                setProducts={setProducts}
                client={client}
                setClient={setClient}
                onOrderSuccess={handleOrderSuccess}
                cartOpen={cartOpen}
                setCartOpen={setCartOpen}
                cart={cart}
                setCart={setCart}
                discountMultiplier={settings.discountMultiplier}
                language={language}
              />
            </motion.div>
          )}

          {/* TAB 2: HISTORY ABOUT */}
          {!isSusieLoggedIn && activeTab === 'about' && (
            <motion.div
              key="about-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <About language={language} />
            </motion.div>
          )}

          {/* TAB 3: TRIPLE PORTAL EXP */}
          {(isSusieLoggedIn || activeTab === 'portal') && (
            <motion.div
              key="portal-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
                            {currentPath.toLowerCase().includes('/client') ? (
                <ClientPortal
                  products={products}
                  setProducts={setProducts}
                  orders={orders}
                  setOrders={setOrders}
                  employees={employees}
                  setEmployees={setEmployees}
                  shifts={shifts}
                  setShifts={setShifts}
                  settings={settings}
                  setSettings={setSettings}
                  client={client}
                  setClient={setClient}
                  discountMultiplier={settings.discountMultiplier}
                  language={language}
                />
              ) : currentPath.toLowerCase().includes('/employee') ? (
                <EmployeePortal
                  products={products}
                  setProducts={setProducts}
                  orders={orders}
                  setOrders={setOrders}
                  employees={employees}
                  setEmployees={setEmployees}
                  shifts={shifts}
                  setShifts={setShifts}
                  settings={settings}
                  setSettings={setSettings}
                  client={client}
                  setClient={setClient}
                  discountMultiplier={settings.discountMultiplier}
                  language={language}
                />
              ) : currentPath.toLowerCase().includes('/susie') ? (
                <SusiePortal
                  products={products}
                  setProducts={setProducts}
                  orders={orders}
                  setOrders={setOrders}
                  employees={employees}
                  setEmployees={setEmployees}
                  shifts={shifts}
                  setShifts={setShifts}
                  settings={settings}
                  setSettings={setSettings}
                  client={client}
                  setClient={setClient}
                  discountMultiplier={settings.discountMultiplier}
                  language={language}
                />
              ) : (
                <PortalSelector
                  products={products}
                  setProducts={setProducts}
                  orders={orders}
                  setOrders={setOrders}
                  employees={employees}
                  setEmployees={setEmployees}
                  shifts={shifts}
                  setShifts={setShifts}
                  settings={settings}
                  setSettings={setSettings}
                  client={client}
                  setClient={setClient}
                  discountMultiplier={settings.discountMultiplier}
                  language={language}
                />
              )}
            </motion.div>
          )}

          {/* TAB 4: RECIPES */}
          {!isSusieLoggedIn && activeTab === 'recipes' && (
            <motion.div
              key="recipes-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <Recipes
                products={products}
                recipes={recipes}
                setRecipes={setRecipes}
                client={client}
                isClientLoggedIn={client.name !== ''}
                cart={cart}
                setCart={setCart}
                language={language}
              />
            </motion.div>
          )}

          {/* TAB 5: CALENDAR */}
          {!isSusieLoggedIn && activeTab === 'calendar' && (
            <motion.div
              key="calendar-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
            >
              <Calendar language={language} />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Elegant Quebec cooperative footer */}
      {!isSusieLoggedIn && (
        <Footer setActiveTab={setActiveTab} language={language} />
      )}
    </div>
  );
}
