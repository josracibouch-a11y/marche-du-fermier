import React from 'react';
import { ShoppingBag, User, Sparkles, MapPin, Menu, X } from 'lucide-react';
import { translations } from '../utils/translations';
import Logo from './Logo';

interface HeaderProps {
  activeTab: 'shop' | 'about' | 'portal' | 'recipes' | 'calendar';
  setActiveTab: (tab: 'shop' | 'about' | 'portal' | 'recipes' | 'calendar') => void;
  cartCount: number;
  onCartToggle: () => void;
  currentStoreStatus: string;
  language: 'fr' | 'en';
  setLanguage: (lang: 'fr' | 'en') => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  cartCount,
  onCartToggle,
  currentStoreStatus,
  language,
  setLanguage
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const t = translations[language];

  return (
    <header className="sticky top-0 z-50 glass-header border-b border-stone-200/60 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand Identity */}
          <div className="flex items-center space-x-3.5 cursor-pointer select-none group" onClick={() => setActiveTab('recipes')}>
            <Logo size={46} className="text-stone-900 group-hover:scale-105 transition-transform duration-300" />
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight text-stone-900 flex items-center gap-1.5">
                {t.appName}
              </h1>
              <div className="flex items-center space-x-1.5 text-xs text-stone-500 font-medium">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span>{t.marketQC}</span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              id="nav-btn-shop"
              onClick={() => setActiveTab('shop')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === 'shop'
                  ? 'bg-brand-green-50 text-brand-green-700'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
              }`}
            >
              {t.shopTab}
            </button>
            <button
              id="nav-btn-about"
              onClick={() => setActiveTab('about')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === 'about'
                  ? 'bg-brand-green-50 text-brand-green-700'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
              }`}
            >
              {t.aboutTab}
            </button>
            <button
              id="nav-btn-recipes"
              onClick={() => setActiveTab('recipes')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === 'recipes'
                  ? 'bg-brand-green-50 text-brand-green-700'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
              }`}
            >
              {t.recipesTab}
            </button>
            <button
              id="nav-btn-calendar"
              onClick={() => setActiveTab('calendar')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                activeTab === 'calendar'
                  ? 'bg-brand-green-50 text-brand-green-700'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
              }`}
            >
              {t.calendarTab}
            </button>
            <button
              id="nav-btn-portal"
              onClick={() => setActiveTab('portal')}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === 'portal'
                  ? 'bg-brand-green-700 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
              }`}
            >
              <User className="w-4 h-4" />
              <span>{t.portalTab}</span>
            </button>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-4">
            
            {/* Elegant Language Selector */}
            <div className="flex border border-stone-200/80 rounded-xl overflow-hidden p-0.5 bg-stone-100/85">
              <button
                onClick={() => setLanguage('fr')}
                className={`px-2.5 py-1 text-[11px] font-bold uppercase transition-all rounded-lg ${
                  language === 'fr' 
                    ? 'bg-white text-stone-900 shadow-sm' 
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-[11px] font-bold uppercase transition-all rounded-lg ${
                  language === 'en' 
                    ? 'bg-white text-stone-900 shadow-sm' 
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                EN
              </button>
            </div>

            {/* Status Pill */}
            <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-brand-green-100/70 border border-brand-green-200/50 text-brand-green-700 text-xs font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-green-600 animate-pulse"></span>
              <span>{currentStoreStatus === 'Open' ? t.open : t.closed}</span>
            </div>

            {/* Cart Button */}
            <button
              id="cart-trigger-btn"
              onClick={onCartToggle}
              className="relative p-2.5 rounded-xl bg-stone-100/80 hover:bg-brand-green-50 text-stone-700 hover:text-brand-green-700 transition-all duration-200 group border border-stone-200/40"
              aria-label="Toggle Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-stone-50 animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              id="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden rounded-lg hover:bg-stone-100 text-stone-600 hover:text-stone-900 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-header border-b border-stone-200 animate-fade-in">
          <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
            <button
              onClick={() => {
                setActiveTab('shop');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 rounded-lg font-medium text-base text-stone-700 hover:bg-brand-green-50 hover:text-brand-green-700"
            >
              {t.shopTab}
            </button>
            <button
              onClick={() => {
                setActiveTab('about');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 rounded-lg font-medium text-base text-stone-700 hover:bg-brand-green-50 hover:text-brand-green-700"
            >
              {t.aboutTab}
            </button>
            <button
              onClick={() => {
                setActiveTab('recipes');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 rounded-lg font-medium text-base text-stone-700 hover:bg-brand-green-50 hover:text-brand-green-700"
            >
              {t.recipesTab}
            </button>
            <button
              onClick={() => {
                setActiveTab('calendar');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 rounded-lg font-medium text-base text-stone-700 hover:bg-brand-green-50 hover:text-brand-green-700"
            >
              {t.calendarTab}
            </button>
            <button
              onClick={() => {
                setActiveTab('portal');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 rounded-lg font-medium text-base text-stone-700 hover:bg-brand-green-50 hover:text-brand-green-700 flex items-center gap-2"
            >
              <User className="w-5 h-5 text-brand-green-600" />
              {t.portalTab}
            </button>
            
            <div className="px-4 py-2 border-t border-stone-200/60 mt-2 flex items-center justify-between text-xs text-stone-500">
              <span>{t.statusLabel}: <b className="text-brand-green-700">{currentStoreStatus === 'Open' ? t.open.toUpperCase() : t.closed.toUpperCase()}</b></span>
              <span>{t.marketQC}</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
