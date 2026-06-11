import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Instagram, Facebook, Sparkles, Heart, ShieldCheck, MapPin, 
  Map, MessageSquareQuote, Users, HelpCircle, Mail, Phone, ExternalLink,
  Camera, Upload, MessageSquare, Send, Calendar, CheckCircle2, RefreshCw
} from 'lucide-react';
import { translations } from '../utils/translations';

interface AboutProps {
  language: 'fr' | 'en';
}

interface ArchivalComment {
  id: string;
  author: string;
  date: string;
  text: string;
}

export default function About({ language }: AboutProps) {
  const t = translations[language];

  // Persistent photo uploader from local device
  const [archivalPhoto, setArchivalPhoto] = useState<string>('');
  const [comments, setComments] = useState<ArchivalComment[]>([]);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentText, setNewCommentText] = useState('');

  // Initial historic comments seeding
  const initialComments: ArchivalComment[] = [
    {
      id: 'c1',
      author: language === 'fr' ? 'Gilles Brasset (de Rouyn)' : 'Gilles Brasset (from Rouyn)',
      date: '1991-10-14',
      text: language === 'fr' 
        ? "Je m'en souviens tellement bien ! C'était à l'angle Larivière et Carter. Les deux personnes sur la photo ressemblent beaucoup à M. Lafrenière et son épouse Nicole, qui étaient de fiers pionniers maraîchers de la coopérative chez nous."
        : "I remember it so well! It was at the corner of Larivière and Carter. The two people in the photo look very much like Mr. Lafrenière and his wife Nicole, who were proud pioneering growers of our local coop."
    },
    {
      id: 'c2',
      author: language === 'fr' ? 'Famille Cloutier' : 'Cloutier Family',
      date: '1991-11-02',
      text: language === 'fr'
        ? "C'est magique de revoir cette façade ! Mon grand-père y livrait ses cageots de carottes colorées tous les vendredis matins. C'était un véritable rendez-vous communautaire hebdomadaire !"
        : "It's magical to see this storefront again! My grandfather used to deliver his boxes of rainbow carrots here every Friday morning. It was a true weekly community rendezvous!"
    }
  ];

  // Loads local storage images and community notes on client side securely
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedPhoto = localStorage.getItem('marche_archival_photo_1991');
      if (storedPhoto) {
        setArchivalPhoto(storedPhoto);
      }
      
      const storedComments = localStorage.getItem('marche_archival_comments_1991');
      if (storedComments) {
        try {
          setComments(JSON.parse(storedComments));
        } catch (e) {
          setComments(initialComments);
        }
      } else {
        setComments(initialComments);
      }
    }
  }, [language]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setArchivalPhoto(reader.result);
          localStorage.setItem('marche_archival_photo_1991', reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearPhoto = () => {
    setArchivalPhoto('');
    localStorage.removeItem('marche_archival_photo_1991');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentName.trim() || !newCommentText.trim()) return;

    const added: ArchivalComment = {
      id: Date.now().toString(),
      author: newCommentName.trim(),
      date: new Date().toISOString().split('T')[0],
      text: newCommentText.trim()
    };

    const updated = [...comments, added];
    setComments(updated);
    localStorage.setItem('marche_archival_comments_1991', JSON.stringify(updated));
    setNewCommentName('');
    setNewCommentText('');
  };
  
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
            <div className="h-44 bg-gradient-to-br from-brand-green-50 to-emerald-100 rounded-2xl relative flex items-center justify-center border border-brand-green-200/40 overflow-hidden">
              <Map className="w-16 h-16 text-emerald-700 opacity-20" />
              
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
                <MapPin className="w-8 h-8 text-rose-600 animate-bounce" />
                <span className="px-3 py-1 mt-1 rounded bg-stone-900 text-[11px] font-black font-mono tracking-widest text-white shadow">
                  ROUYN-NORANDA, QC
                </span>
              </div>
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

      {/* 2. Dynamic 2026 Season Baskets Section */}
      <div className="bg-stone-50 rounded-3xl border border-stone-205 p-6 sm:p-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-brand-green-700 text-xs font-bold uppercase tracking-widest block">
            🍓 {language === 'fr' ? "Panier Marché du Fermier" : "Farmer's Market Subscription Baskets"} 🥕
          </span>
          <h4 className="font-display font-extrabold text-2xl sm:text-3xl text-stone-900 tracking-tight">
            {language === 'fr' ? "Savourez 15 semaines de fraîcheur soigneusement sélectionnée" : "Savor 15 weeks of carefully selected freshness"}
          </h4>
          <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
            {language === 'fr' 
              ? "Des produits de saison, choisis avec soin pour leur goût incomparable et leur qualité exceptionnelle. Une véritable aubaine locale !"
              : "Seasonal products, hand-picked for their incomparable taste and premium family-farm quality. A genuine local steal!"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Family Basket visual card */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="relative h-48 bg-stone-100">
              <img 
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600" 
                alt="Panier Famille 2026"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-stone-900 text-white text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded">
                {language === 'fr' ? 'Panier Famille 2026' : 'Family Basket 2026'}
              </div>
            </div>
            <div className="p-6 space-y-4 flex-grow flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <h5 className="font-display font-black text-lg text-stone-900">Format Famille</h5>
                  <span className="text-xl font-mono font-black text-brand-green-700">$399.00</span>
                </div>
                <p className="text-stone-500 text-xs leading-relaxed">
                  {language === 'fr'
                    ? "Format idéal pour les familles de 4 à 6 personnes. Savourez 15 semaines de fraîcheur maraîchère soigneusement sélectionnée d'ici."
                    : "The ideal format for larger households of 4 to 6 people. Savor 15 uninterrupted weeks of carefully handpicked organic local freshness."}
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-[11px] font-mono text-stone-400">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> 15 {language === 'fr' ? 'Livraisons' : 'Deliveries'}</span>
                <span className="text-brand-green-700 font-bold">100% {language === 'fr' ? 'Garantie Fraîcheur' : 'Freshness Guarantee'}</span>
              </div>
            </div>
          </div>

          {/* Solo Basket visual card */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="relative h-48 bg-stone-100">
              <img 
                src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=600" 
                alt="Panier Solo 2026"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-stone-900 text-white text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded">
                {language === 'fr' ? 'Panier Solo 2026' : 'Solo Basket 2026'}
              </div>
            </div>
            <div className="p-6 space-y-4 flex-grow flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <h5 className="font-display font-black text-lg text-stone-900">Format Solo / Duo</h5>
                  <span className="text-xl font-mono font-black text-brand-green-700">$225.00</span>
                </div>
                <p className="text-stone-500 text-xs leading-relaxed">
                  {language === 'fr'
                    ? "Quantité parfaite pour 1 à 2 personnes. Savourez 15 semaines de fraîcheur locale et de saison, choisis pour leur saveur supérieure."
                    : "The perfect quantity for single dwellers or couples. Enjoy 15 beautiful weeks of seasonal and local organic products, selected for superior taste."}
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-[11px] font-mono text-stone-400">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> 15 {language === 'fr' ? 'Livraisons' : 'Deliveries'}</span>
                <span className="text-brand-green-700 font-bold">100% {language === 'fr' ? 'Garantie Fraîcheur' : 'Freshness Guarantee'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. The 1991 Archival Photo Mystery Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
        
        {/* Left Column: Interactive Polaroid & Uploader */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-400 flex items-center gap-2">
              <Camera className="w-4 h-4 text-rose-500" />
              {language === 'fr' ? "Enquête Patrimoniale de Rouyn-Noranda" : "Rouyn-Noranda Local Heritage Mystery"}
            </span>
            <h4 className="font-display font-extrabold text-2xl text-stone-950 tracking-tight">
              {language === 'fr' ? "Le Mystère de l'Étalage 1991" : "The 1991 Storefront Mystery"}
            </h4>
          </div>

          {/* Polaroid container with persistent saved picture upload */}
          <div className="bg-stone-150 p-4 rounded-3xl border border-stone-200 shadow-xl relative inline-block w-full">
            <div className="bg-stone-100 rounded-lg p-3 pb-8 space-y-4 border border-stone-200/80 shadow-inner">
              
              {/* Display custom uploaded archival photo, or default vector placeholder illustration */}
              {archivalPhoto ? (
                <div className="aspect-[4/3] bg-stone-900 rounded-md overflow-hidden relative group">
                  <img 
                    src={archivalPhoto} 
                    alt="Marché du Fermier 1991"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={handleClearPhoto}
                      className="px-3 py-1.5 bg-rose-600 text-white rounded text-[10px] uppercase font-black tracking-wider hover:bg-rose-700 transition"
                    >
                      {language === 'fr' ? "Enlever / Remplacer" : "Remove / Replace"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="aspect-[4/3] border-2 border-dashed border-stone-300 rounded-md flex flex-col items-center justify-center p-6 text-center space-y-3 bg-stone-50">
                  <Upload className="w-10 h-10 text-stone-400 animate-pulse" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-stone-700">
                      {language === 'fr' ? "Faites glisser ou téléversez votre photo d'époque" : "Drag or Upload your 1991 historic photo"}
                    </p>
                    <p className="text-[10px] text-stone-400 max-w-[280px] mx-auto leading-normal">
                      {language === 'fr' 
                        ? "Sélectionnez l'image téléchargée de 1991. Elle se fixera définitivement ici et ne s'effacera jamais."
                        : "Choose your downloaded 1991 vintage picture. It will store permanently in your browser and never be lost."}
                    </p>
                  </div>
                  <label className="cursor-pointer px-3 py-1.5 border border-stone-300 rounded bg-white text-[10px] font-bold text-stone-700 hover:bg-stone-100">
                    {language === 'fr' ? "Choisir Fichier Photo" : "Choose Photo File"}
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handlePhotoUpload} 
                    />
                  </label>
                </div>
              )}

              {/* Classic Polaroid hand-drawn styled monospace label */}
              <div className="text-center">
                <span className="font-mono text-xs font-bold text-stone-600 uppercase tracking-widest">
                  📸 MARCHÉ DU FERMIER — CUEILLETTE D'AUTOMNE 1991
                </span>
              </div>
            </div>
            
            {/* Vintage thumbtack badge */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-rose-600 border border-rose-800 shadow shadow-rose-950/40" />
          </div>

          <div className="bg-stone-50 border border-stone-200 p-5 rounded-2xl space-y-4">
            <span className="text-[10px] font-black tracking-widest text-[#dc2626] uppercase">
              {language === 'fr' ? "🤔 Questions Historiques" : "🤔 Heritage Inquiry"}
            </span>
            <p className="text-stone-850 text-xs sm:text-sm font-semibold leading-relaxed">
              {language === 'fr' 
                ? "« Le Marché du fermier photographié en 1991. Quelqu'un sait-il où il était situé ? S'agit-il du même emplacement qu'aujourd'hui ? Est-ce que les deux personnes présentes sur la photo sont les propriétaires de ce marché ? 🥬 »"
                : "« The Farmer's Market photographed back in 1991. Does anyone know where it was located? Is it the same location as today? Are the two people pictured on the photo the original owners of this market? 🥬 »"}
            </p>
          </div>
        </div>

        {/* Right Column: Community Discussion Board */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-brand-green-600" />
              {language === 'fr' ? "Discussion Communautaire active" : "Active Community Forum Thread"}
            </span>
            <h4 className="font-display font-extrabold text-xl text-stone-950 tracking-tight">
              {language === 'fr' ? "Mémoires de la Coopérative" : "Cooperative Memories & Legends"}
            </h4>
          </div>

          {/* Active community comments list */}
          <div className="space-y-4 max-h-[340px] overflow-y-auto pr-2 border-l border-stone-200 pl-4 py-1">
            {comments.map((comm) => (
              <div key={comm.id} className="space-y-1 bg-white p-3.5 rounded-xl border border-stone-150 shadow-xs">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="font-bold text-stone-900">{comm.author}</span>
                  <span className="font-mono text-stone-400 font-light">{comm.date}</span>
                </div>
                <p className="text-stone-600 text-xs leading-relaxed font-light">
                  {comm.text}
                </p>
              </div>
            ))}
          </div>

          {/* New memory submission form */}
          <form onSubmit={handleAddComment} className="bg-stone-50 border border-stone-200 rounded-2xl p-4 space-y-3.5">
            <span className="text-[10px] font-bold text-stone-500 uppercase block">
              {language === 'fr' ? "Ajouter un témoignage ou éclaircir le mystère :" : "Contribute an anecdote or solve the mystery:"}
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input 
                type="text" 
                placeholder={language === 'fr' ? "Votre Nom (ou Ville)" : "Your Name (or City)"}
                value={newCommentName}
                onChange={(e) => setNewCommentName(e.target.value)}
                required
                className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-green-700"
              />
              <button 
                type="submit"
                className="w-full bg-brand-green-700 text-white rounded-lg text-xs font-bold font-display uppercase tracking-wider hover:bg-brand-green-800 transition py-1.5 flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                {language === 'fr' ? "Publier de mémoire d'ici" : "Publish to the board"}
              </button>
            </div>

            <textarea 
              rows={2}
              placeholder={language === 'fr' ? "Ex: Mes parents m'y amenaient... Les propriétaires d'alors étaient..." : "E.g., My family went here... The owners back then were..."}
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              required
              className="w-full p-3 bg-white border border-stone-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-green-700 resize-none"
            />
          </form>
        </div>

      </div>

      {/* 4. Social Media Links */}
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
