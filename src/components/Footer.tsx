import { Heart } from 'lucide-react';
import { translations } from '../utils/translations';
import Logo from './Logo';

interface FooterProps {
  setActiveTab: (tab: 'shop' | 'about' | 'portal') => void;
  language: 'fr' | 'en';
}

export default function Footer({ setActiveTab, language }: FooterProps) {
  const t = translations[language];

  return (
    <footer className="bg-stone-900 text-stone-400 py-12 border-t border-stone-850 mt-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & Slogan Column */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setActiveTab('shop')}>
              <Logo size={40} className="text-white group-hover:scale-105 transition-transform duration-300" />
              <span className="font-display font-extrabold text-white text-base">
                {language === 'fr' ? 'Marché du Fermier' : "Farmer's Market"}
              </span>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed">
              {language === 'fr' 
                ? "Circuit court d'Abitibi. Fraîchement récolté, délicieusement moderne, fièrement enraciné à Rouyn-Noranda QC."
                : "Abitibi short supply chain. Freshly harvested, deliciously modern, proudly rooted in Rouyn-Noranda QC."
              }
            </p>
          </div>

          {/* Quick links column */}
          <div className="space-y-3.5">
            <h5 className="text-[10px] uppercase font-bold tracking-widest text-stone-500">Navigation</h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button 
                  onClick={() => setActiveTab('shop')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  {t.shopTab}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab('about')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  {t.aboutTab}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setActiveTab('portal')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  {t.portalTab}
                </button>
              </li>
            </ul>
          </div>

          {/* Local cooperation trust column */}
          <div className="space-y-3.5">
            <h5 className="text-[10px] uppercase font-bold tracking-widest text-stone-500">
              {language === 'fr' ? 'Engagement d’ici' : 'Our Local Promise'}
            </h5>
            <p className="text-xs text-stone-500 leading-relaxed">
              {language === 'fr'
                ? "Tous nos fruits, légumes de terre et petits pots artisanaux sont soumis à l’inspection locale d'Abitibi-Ouest. Un gage de fraîcheur absolue et de soutien de l’économie circulaire."
                : "All our local fruits, roots, and craft jars are subject to our strict local Quality Standard. A guarantee of supreme freshness and regional circular economy support."
              }
            </p>
          </div>

          {/* Community Help Column */}
          <div className="space-y-3.5">
            <h5 className="text-[10px] uppercase font-bold tracking-widest text-stone-500">
              {language === 'fr' ? 'Heures de Cueillette' : 'Pickup Hours'}
            </h5>
            <div className="space-y-1.5 text-xs text-stone-500 leading-relaxed">
              <p>{language === 'fr' ? 'Mardi à Vendredi :' : 'Tuesday to Friday:'} <b className="text-stone-300">8h00 — 18h30</b></p>
              <p>{language === 'fr' ? 'Samedi & Dimanche :' : 'Saturday & Sunday:'} <b className="text-stone-300">9h00 — 17h00</b></p>
              <p className="text-[11px] italic font-medium text-brand-green-500">
                {language === 'fr' ? 'Fermé le Lundi pour travail au champ' : 'Closed on Mondays for field work'}
              </p>
            </div>
          </div>

        </div>

        {/* Legal area */}
        <div className="border-t border-stone-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-600 gap-4">
          <p>
            {language === 'fr' 
              ? `© ${new Date().getFullYear()} Marché du Fermier (Rouyn-Noranda). Tous droits réservés.`
              : `© ${new Date().getFullYear()} Farmer's Market (Rouyn-Noranda). All rights reserved.`
            }
          </p>
          
          <div className="flex items-center space-x-4">
            <span className="hover:text-stone-400 cursor-pointer">
              {language === 'fr' ? 'Confidentialité' : 'Privacy Policy'}
            </span>
            <span>•</span>
            <span className="hover:text-stone-400 cursor-pointer">
              {language === 'fr' ? "Conditions d'étalage" : 'Display Terms'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              {language === 'fr' ? 'Fait avec' : 'Made with'} <Heart className="w-3 h-3 text-rose-600 fill-rose-600" /> {language === 'fr' ? 'au Québec' : 'in Quebec'}
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
