import { motion } from 'motion/react';
import { Sparkles, MapPin, ArrowRight, ShieldCheck, Heart, Leaf } from 'lucide-react';
import { translations } from '../utils/translations';

interface HeroProps {
  onExploreClick: () => void;
  featuredNotice?: string;
  storeStatus: string;
  language: 'fr' | 'en';
}

export default function Hero({ onExploreClick, featuredNotice, storeStatus, language }: HeroProps) {
  const t = translations[language];

  return (
    <section className="relative overflow-hidden bg-stone-50 py-16 sm:py-24 border-b border-stone-200/40">
      
      {/* Background Decorative Ambient Blobs - Toned Down, Stable, Non-swirling */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] rounded-full bg-brand-green-100/10 blur-3xl -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] rounded-full bg-amber-100/10 blur-3xl translate-y-1/2 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Dynamic Admin Notification Banner */}
        {featuredNotice && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mb-8 flex justify-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm font-medium shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-ping" />
              <span className="font-mono text-[10px] tracking-wider uppercase font-bold text-amber-600">Info-Flash:</span>
              <span className="truncate max-w-[280px] sm:max-w-[450px]">{featuredNotice}</span>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Typography Column */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="space-y-4"
            >
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-brand-green-100/60 text-brand-green-700 text-xs font-semibold rounded-full uppercase tracking-wider">
                <Leaf className="w-3.5 h-3.5 text-brand-green-600" />
                <span>{t.agricultureBadge}</span>
              </div>
              
              <h2 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-stone-950 leading-[1.1] tracking-tight">
                {t.heroTitle} <br />
                <span className="text-brand-green-700 font-medium italic">{t.heroTitleItalic}</span>
              </h2>
              
              <p className="text-stone-600 text-lg sm:text-xl max-w-xl mx-auto lg:mx-0 font-light leading-relaxed">
                {t.heroDesc}
              </p>
            </motion.div>

            {/* Interactive Grid & Quick Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex flex-wrap justify-center lg:justify-start gap-4"
            >
              <button
                id="hero-explore-cta"
                onClick={onExploreClick}
                className="px-8 py-4 bg-brand-green-700 hover:bg-brand-green-600 text-white font-medium rounded-xl shadow-lg shadow-brand-green-700/10 hover:shadow-brand-green-600/20 transition-all duration-200 flex items-center space-x-2 group active:scale-[0.98]"
              >
                <span>{t.makeBasketBtn}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <div className="flex items-center space-x-1 px-4 py-3 bg-white border border-stone-200/60 rounded-xl text-stone-600 text-sm font-medium shadow-sm">
                <MapPin className="w-4 h-4 text-brand-green-600" />
                <span>{t.marketQC}</span>
              </div>
            </motion.div>

            {/* Quick trust metrics */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="grid grid-cols-3 gap-4 border-t border-stone-200 pt-8 max-w-lg mx-auto lg:mx-0"
            >
              <div>
                <p className="font-display font-bold text-2xl text-stone-900">100%</p>
                <p className="text-xs text-stone-500 font-medium">{t.trustLocal}</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-stone-900">0 km</p>
                <p className="text-xs text-stone-500 font-medium">{t.trustShort}</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl text-stone-900">10x</p>
                <p className="text-xs text-stone-500 font-medium">{t.trustLoyalty}</p>
              </div>
            </motion.div>

          </div>

          {/* Interactive Cinematic Graphic Column with REAL Pictures */}
          <div className="lg:col-span-5 relative">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative rounded-3xl p-6 bg-white border border-stone-200 shadow-xl shadow-stone-200/30 overflow-hidden group"
            >
              
              {/* Overlay Badge for store */}
              <div className="absolute top-4 right-4 z-20">
                <span className="px-3 py-1 rounded-full bg-brand-green-600 text-white text-xs font-bold tracking-wide uppercase">
                  {t.highQualityGrade}
                </span>
              </div>

              {/* Grid representation representing Apple/Google Minimalist Art Layout */}
              <div className="space-y-4 relative">
                {/* Visual Card 1: Wild Blueberries with REAL Unsplash Photo */}
                <div className="p-3 rounded-2xl bg-gradient-to-r from-stone-50 to-white border border-stone-150 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src="https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&q=80&w=200" 
                      alt="Abitibi Blueberries" 
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shadow-sm bg-stone-100"
                    />
                    <div>
                      <h4 className="font-display font-semibold text-stone-900 text-sm">
                        {language === 'fr' ? 'Bleuets de l\'Abitibi' : 'Wild Abitibi Blueberries'}
                      </h4>
                      <p className="text-[11px] text-brand-green-700 font-medium">
                        {language === 'fr' ? 'Antioxydants purs de la forêt' : 'Antioxidants straight from the woods'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-stone-600 font-mono bg-stone-100 px-2 py-1 rounded-lg">$6.99 CAD</span>
                </div>

                {/* Visual Card 2: Strawberries with REAL Unsplash Photo */}
                <div className="p-3 rounded-2xl bg-gradient-to-r from-stone-50 to-white border border-stone-150 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src="https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=200" 
                      alt="Organic Greenhouse Strawberries" 
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shadow-sm bg-stone-100"
                    />
                    <div>
                      <h4 className="font-display font-semibold text-stone-900 text-sm">
                        {language === 'fr' ? 'Fraises de Serre locales' : 'Greenhouse Strawberries'}
                      </h4>
                      <p className="text-[11px] text-brand-green-700 font-medium">
                        {language === 'fr' ? 'Sucrées, cueillies à maturité' : 'Sweet, picked at peak maturity'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-stone-600 font-mono bg-stone-100 px-2 py-1 rounded-lg">$5.49/lb</span>
                </div>

                {/* Visual Card 3: Maple Syrup with REAL Unsplash Photo */}
                <div className="p-3 rounded-2xl bg-gradient-to-r from-stone-50 to-white border border-stone-150 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img 
                      src="https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=200" 
                      alt="Artisanal Maple Syrup" 
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover shadow-sm bg-stone-100"
                    />
                    <div>
                      <h4 className="font-display font-semibold text-stone-900 text-sm">
                        {language === 'fr' ? 'Sirop d\'Érable Artisanal' : 'Artisanal Maple Syrup'}
                      </h4>
                      <p className="text-[11px] text-brand-green-700 font-medium">
                        {language === 'fr' ? 'Boite d\'antan, saveur boisé royal' : 'Traditional can, rich maple flavor'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-stone-600 font-mono bg-stone-100 px-2 py-1 rounded-lg">$12.99/tin</span>
                </div>
              </div>

              {/* Minimal decoration: French farmer touch */}
              <div className="mt-6 flex items-center justify-between border-t border-stone-200/60 pt-4 text-xs text-stone-500 font-medium">
                <span className="flex items-center gap-1.5 text-stone-700">
                  <ShieldCheck className="w-4 h-4 text-brand-green-600" />
                  {t.cultivatedWithRespect}
                </span>
                <span>{t.cooperativeLocation}</span>
              </div>
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
}
