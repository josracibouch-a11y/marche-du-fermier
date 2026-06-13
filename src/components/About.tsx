import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Instagram, Facebook, Heart, MapPin, 
  Map, MessageSquareQuote, ExternalLink, ChevronLeft, ChevronRight
} from 'lucide-react';
import { translations } from '../utils/translations';

interface AboutProps {
  language: 'fr' | 'en';
}

export default function About({ language }: AboutProps) {
  const t = translations[language];

  const historySlides = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1595856467232-a5dc1120f5c1?auto=format&fit=crop&q=80&w=1200",
      titleFr: "Nos Débuts en 1968",
      titleEn: "Our Beginnings in 1968",
      textFr: "Tout a commencé avec une petite charrette en bois et une passion pour les légumes cultivés avec amour. Un véritable engagement envers notre communauté.",
      textEn: "It all started with a small wooden cart and a passion for lovingly grown vegetables. A true commitment to our community."
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1200",
      titleFr: "L'expansion de 1991",
      titleEn: "The 1991 Expansion",
      textFr: "Notre premier étalage permanent au coin de la rue. Un lieu de rencontre pour toute la communauté où les histoires se partageaient autour des paniers frais.",
      textEn: "Our first permanent stand on the corner. A meeting place for the whole community where stories were shared around fresh baskets."
    },
    {
      id: 3,
      image: "https://images.unsplash.com/photo-1592419044706-39796d40f98c?auto=format&fit=crop&q=80&w=1200",
      titleFr: "La Coopérative Aujourd'hui",
      titleEn: "The Cooperative Today",
      textFr: "Une coopérative florissante qui soutient plus de 15 producteurs locaux en Abitibi, tout en préservant l'authenticité de nos produits du terroir.",
      textEn: "A thriving cooperative supporting more than 15 local growers in Abitibi, while preserving the authenticity of our local products."
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance slideshow
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % historySlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [historySlides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % historySlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + historySlides.length) % historySlides.length);
  
  const socialPlates = [
    {
      platform: 'Instagram',
      handle: '@marche_du_fermier',
      followers: language === 'fr' ? '8.4K abonnés' : '8.4K followers',
      desc: language === 'fr' 
        ? 'Reels quotidiens de la cueillette des bleuets sauvages au lever du soleil et coulisses de nos maraîchers d\'Abitibi.'
        : 'Daily reels of wild blueberry harvest at sunrise and behind-the-scenes with our Abitibi farm growers.',
      color: 'from-purple-600 via-pink-600 to-amber-500',
      icon: <Instagram className="w-5 h-5 text-white" />
    },
    {
      platform: 'Facebook',
      handle: 'Marché du Fermier Rouyn',
      followers: language === 'fr' ? '12.8K membres' : '12.8K members',
      desc: language === 'fr'
        ? 'Annonces d\'arrivages hebdomadaires d\'asperges bio, événements coopératifs locaux et recettes collectives d\'antan.'
        : 'Weekly arrival postings of organic veggies, local community cooperative events, and ancient heritage recipes.',
      color: 'from-blue-600 to-indigo-800',
      icon: <Facebook className="w-5 h-5 text-white" />
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* 1. Narrative Section - Heritage Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-brand-green-100 text-brand-green-700 text-[11px] font-bold rounded-full uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 text-brand-green-600" />
            <span>Marché du Fermier depuis 1968 !</span>
          </div>

          <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-stone-950 tracking-tight leading-tight">
            {language === 'fr' ? "Fraîcheur locale & paniers de saison de chez nous" : "Local freshness & seasonal baskets from our fields"}
          </h3>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            {t.aboutDesc1}
          </p>

          <p className="text-stone-600 text-sm leading-relaxed font-light">
            {t.aboutDesc2}
          </p>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100/60 text-xs text-amber-900 flex gap-2.5 items-start">
            <MessageSquareQuote className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="font-semibold leading-relaxed">"{t.aboutQuote}"</p>
              <p className="text-[10px] text-amber-700 mt-1 uppercase font-bold">— {t.aboutFounder}</p>
            </div>
          </div>
        </div>

        {/* Location Map visual sidebar */}
        <div className="lg:col-span-5 relative">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm shadow-stone-100 space-y-6">
            <div className="h-44 w-full rounded-2xl overflow-hidden relative shadow-inner">
              <iframe 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                scrolling="no" 
                marginHeight={0} 
                marginWidth={0} 
                src="https://maps.google.com/maps?q=167%20Rue%20Gamble%20Ouest,%20Rouyn-Noranda%20QC%20J9X%202S8&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="absolute inset-0"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div className="space-y-1 border-r border-stone-100 pr-2">
                <span className="text-stone-400 block text-[9px] uppercase font-bold">{t.standLabel}</span>
                <span className="text-stone-850 leading-relaxed">167, Rue Gamble Ouest,<br />Rouyn-Noranda QC J9X 2S8</span>
              </div>
              <div className="space-y-1 pl-2">
                <span className="text-stone-400 block text-[9px] uppercase font-bold">{t.hoursLabel}</span>
                <span className="text-stone-850 leading-relaxed">819 763-1382<br /><span className="text-[11px] font-mono text-brand-green-700">Marchedufermier@hotmail.com</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Cinematic History Slideshow */}
      <div className="relative w-full h-[500px] md:h-[600px] rounded-3xl overflow-hidden group shadow-2xl">
        <AnimatePresence initial={false}>
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
          >
            {/* Background Image */}
            <img 
              src={historySlides[currentSlide].image} 
              alt="History"
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Cinematic Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-900/40 to-transparent"></div>
            
            {/* Text Content */}
            <div className="absolute inset-x-0 bottom-0 p-8 sm:p-12 md:p-16 flex flex-col items-center text-center">
              <motion.h4 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="font-display font-extrabold text-3xl sm:text-5xl text-white mb-4 tracking-tight drop-shadow-md"
              >
                {language === 'fr' ? historySlides[currentSlide].titleFr : historySlides[currentSlide].titleEn}
              </motion.h4>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="text-stone-200 text-sm sm:text-lg max-w-2xl leading-relaxed drop-shadow"
              >
                {language === 'fr' ? historySlides[currentSlide].textFr : historySlides[currentSlide].textEn}
              </motion.p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        <button 
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
          {historySlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                currentSlide === idx ? 'bg-brand-green-500 w-8' : 'bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 3. Social Media Links */}
      <div className="space-y-6 pt-8 border-t border-stone-200">
        <div>
          <h4 className="font-display font-extrabold text-2xl tracking-tight text-stone-900">
            {t.socialTitle}
          </h4>
          <p className="text-stone-500 text-xs">{t.socialSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {socialPlates.map((soc, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -3 }}
              className="bg-white rounded-2xl border border-stone-200/80 p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition-all group"
            >
              <div className="space-y-3">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${soc.color} flex items-center justify-center shadow`}>
                  {soc.icon}
                </div>
                
                <div>
                  <h5 className="font-display font-bold text-stone-950 text-base">{soc.platform}</h5>
                  <p className="font-mono text-[11px] font-bold text-brand-green-700">{soc.handle}</p>
                </div>

                <p className="text-stone-500 text-xs leading-relaxed">{soc.desc}</p>
              </div>

              <div className="flex items-center justify-between border-t border-stone-100 pt-3 text-[10px] font-bold text-stone-400 group-hover:text-stone-950 transition-colors">
                <span>{soc.followers}</span>
                <span className="flex items-center gap-1">
                  {t.socialVisit}
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
