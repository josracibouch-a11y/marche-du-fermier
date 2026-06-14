import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Recipe, ClientProfile, CartItem } from '../types';
import { saveRecipes } from '../utils/db';
import { 
  Heart, Clock, User, X, Plus, Sparkles, 
  ShoppingBag, Eye, Search, Utensils, Users, Check
} from 'lucide-react';

interface RecipesProps {
  products: Product[];
  recipes: Recipe[];
  setRecipes: React.Dispatch<React.SetStateAction<Recipe[]>>;
  client: ClientProfile;
  isClientLoggedIn: boolean;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  language: 'fr' | 'en';
}

export default function Recipes({
  products,
  recipes,
  setRecipes,
  client,
  isClientLoggedIn,
  cart,
  setCart,
  language
}: RecipesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  // Form states
  const [shareTitle, setShareTitle] = useState('');
  const [shareAuthor, setShareAuthor] = useState('');
  const [shareCategory, setShareCategory] = useState('Dessert');
  const [sharePrepTime, setSharePrepTime] = useState('20');
  const [shareCookTime, setShareCookTime] = useState('30');
  const [shareServings, setShareServings] = useState('4');
  const [shareIngredientsList, setShareIngredientsList] = useState([{ name: '', amount: '', unit: '' }]);
  const [shareInstructions, setShareInstructions] = useState('');
  const [shareCookingInstructions, setShareCookingInstructions] = useState('');
  const [shareImageInput, setShareImageInput] = useState('');
  const [shareLinkedProductIds, setShareLinkedProductIds] = useState<string[]>([]);

  // Automatically pre-fill author name if user is logged in
  useEffect(() => {
    if (isClientLoggedIn && client.name) {
      setShareAuthor(client.name);
    } else {
      setShareAuthor('');
    }
  }, [isClientLoggedIn, client]);

  // Categories helper
  const categories = ['All', 'Dessert', 'Déjeuner', 'Salade', 'Repas'];

  const getCategoryLabel = (cat: string) => {
    if (language === 'fr') {
      switch (cat) {
        case 'All': return 'Tous';
        case 'Dessert': return 'Desserts';
        case 'Déjeuner': return 'Déjeuners';
        case 'Salade': return 'Salades';
        case 'Repas': return 'Plats Principaux';
        default: return cat;
      }
    } else {
      switch (cat) {
        case 'All': return 'All';
        case 'Dessert': return 'Desserts';
        case 'Déjeuner': return 'Breakfast';
        case 'Salade': return 'Salads';
        case 'Repas': return 'Main Meals';
        default: return cat;
      }
    }
  };

  // Filter recipes based on category and search query
  const filteredRecipes = useMemo(() => {
    return recipes.filter(rec => {
      const matchesCategory = selectedCategory === 'All' || rec.category === selectedCategory;
      const matchesSearch = rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            rec.ingredients.some(ing => ing.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [recipes, selectedCategory, searchQuery]);

  // Handle Likes
  const handleLike = (recipeId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal from opening
    const updated = recipes.map(r => {
      if (r.id === recipeId) {
        return { ...r, likes: r.likes + 1 };
      }
      return r;
    });
    setRecipes(updated);
    saveRecipes(updated);
  };

  // Add linked product to cart
  const handleAddToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    
    const name = language === 'fr' ? product.nameFr : product.nameEn;
    alert(language === 'fr' 
      ? `🛒 ${name} ajouté au panier !` 
      : `🛒 ${name} added to cart!`);
  };

  // Submit shared recipe
  const handleShareSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareTitle || !shareAuthor || shareIngredientsList.length === 0 || shareIngredientsList[0].name === '' || !shareInstructions) {
      alert(language === 'fr' ? "Veuillez remplir tous les champs requis." : "Please fill in all required fields.");
      return;
    }

    const ingList = shareIngredientsList
      .filter(i => i.name.trim() !== '')
      .map(i => `${i.amount} ${i.unit} ${i.name}`.trim());
      
    const instList = shareInstructions.split('\n').map(i => i.trim()).filter(Boolean);
    const cookList = shareCookingInstructions.split('\n').map(i => i.trim()).filter(Boolean);
    const combinedInstructions = [...instList, ...cookList];

    // Pick default image based on category if no image provided
    let image = shareImageInput.trim() || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=600';
    if (!shareImageInput.trim()) {
      if (shareCategory === 'Dessert') {
        image = 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&q=80&w=600';
      } else if (shareCategory === 'Déjeuner') {
        image = 'https://images.unsplash.com/photo-1496042300028-e8f1707d4b1a?auto=format&fit=crop&q=80&w=600';
      } else if (shareCategory === 'Salade') {
        image = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=600';
      } else if (shareCategory === 'Repas') {
        image = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600';
      }
    }

    const newRecipe: Recipe = {
      id: `rec-${Math.floor(1000 + Math.random() * 9000)}`,
      title: shareTitle,
      author: shareAuthor,
      category: shareCategory,
      prepTime: Number(sharePrepTime) || 15,
      cookTime: Number(shareCookTime) || 20,
      servings: Number(shareServings) || 4,
      ingredients: ingList,
      instructions: combinedInstructions,
      linkedProductIds: shareLinkedProductIds,
      likes: 0,
      imageUrl: image,
      createdAt: new Date().toISOString().split('T')[0]
    };

    const updated = [...recipes, newRecipe];
    setRecipes(updated);
    saveRecipes(updated);

    // Reset Form
    setShareTitle('');
    if (!isClientLoggedIn) setShareAuthor('');
    setShareIngredientsList([{ name: '', amount: '', unit: '' }]);
    setShareInstructions('');
    setShareCookingInstructions('');
    setShareImageInput('');
    setShareLinkedProductIds([]);
    setShowShareModal(false);

    alert(language === 'fr' 
      ? "Merci! Votre recette a été partagée avec la communauté du Marché !" 
      : "Thank you! Your recipe has been shared with the Market community!");
  };

  const toggleLinkedProduct = (productId: string) => {
    setShareLinkedProductIds(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-sans">
      
      {/* Dynamic Header */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-800 to-brand-green-900 text-white p-8 sm:p-12 shadow-md">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-12 translate-x-12" />
        <div className="max-w-xl space-y-4 relative">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider">
            <Utensils className="w-3.5 h-3.5" />
            {language === 'fr' ? "Cuisine du Kiosque" : "Stand Kitchen"}
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-tight">
            {language === 'fr' ? "L'Allée des Recettes" : "The Recipe Aisle"}
          </h2>
          <p className="text-sm text-emerald-100/90 leading-relaxed font-light">
            {language === 'fr' 
              ? "Découvrez des plats savoureux concoctés avec nos fruits, légumes et produits de terroir locaux. Partagez votre passion avec la communauté !" 
              : "Discover tasty dishes crafted using our fresh local fruits, vegetables, and specialty products. Share your passion with the community!"}
          </p>
        </div>
      </div>

      {/* Controls & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200 shadow-sm">
        
        {/* Search */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder={language === 'fr' ? "Rechercher par recette ou ingrédient..." : "Search by recipe or ingredient..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl bg-stone-50 text-xs focus:ring-1 focus:ring-brand-green-700 focus:outline-none focus:bg-white transition-all text-stone-800 placeholder-stone-400 font-medium"
          />
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowShareModal(true)}
            className="px-4 py-2 bg-stone-950 hover:bg-brand-green-700 text-white font-semibold text-[11px] uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'fr' ? "Partager une recette" : "Share a Recipe"}</span>
          </button>
        </div>
      </div>

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="text-center py-20 bg-stone-50 border border-dashed border-stone-200 rounded-3xl">
          <Utensils className="w-10 h-10 text-stone-300 mx-auto mb-2" />
          <p className="text-stone-500 text-sm font-medium">
            {language === 'fr' ? "Aucune recette trouvée" : "No recipes found"}
          </p>
          <p className="text-stone-400 text-xs mt-0.5">
            {language === 'fr' ? "Modifiez votre recherche ou soyez le premier à en ajouter !" : "Try adjusting your filters or be the first to share one!"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map(recipe => (
            <div
              key={recipe.id}
              onClick={() => setSelectedRecipe(recipe)}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                {/* Photo container */}
                <div className="relative h-48 overflow-hidden bg-stone-100">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[10px] font-bold text-brand-green-800 uppercase border border-stone-100 shadow-sm">
                    {recipe.category}
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 space-y-2">
                  <h4 className="font-display font-bold text-base text-stone-900 group-hover:text-brand-green-700 transition-colors leading-snug">
                    {recipe.title}
                  </h4>
                  <p className="text-[11px] text-stone-400 font-medium">
                    {language === 'fr' ? `Cuisinée par : ${recipe.author}` : `By: ${recipe.author}`}
                  </p>
                </div>
              </div>

              {/* Bottom stats bar */}
              <div className="px-5 py-4 border-t border-stone-100 flex items-center justify-between text-xs bg-stone-50/50">
                <div className="flex items-center gap-3 text-stone-500 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>{recipe.prepTime + recipe.cookTime} min</span>
                  </span>
                  {recipe.linkedProductIds.length > 0 && (
                    <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold text-[10px]">
                      <Sparkles className="w-3 h-3" />
                      <span>{language === 'fr' ? "Ingrédients dispo" : "Fresh ingredients"}</span>
                    </span>
                  )}
                </div>

                <button
                  onClick={(e) => handleLike(recipe.id, e)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg transition-colors cursor-pointer border border-rose-100/60"
                >
                  <Heart className="w-3.5 h-3.5 fill-rose-600" />
                  <span>{recipe.likes}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Recipe Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecipe(null)}
              className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-6 relative border border-stone-200 shadow-2xl z-10 font-sans"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedRecipe(null)}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-700 transition-all cursor-pointer border border-stone-200/50"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Recipe Cover Image */}
              <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-stone-100">
                <img
                  src={selectedRecipe.imageUrl}
                  alt={selectedRecipe.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/10 to-transparent flex items-end p-6">
                  <div className="text-white space-y-2">
                    <span className="px-2 py-0.5 bg-brand-green-600 rounded text-[10px] font-extrabold uppercase tracking-widest">
                      {selectedRecipe.category}
                    </span>
                    <h3 className="font-display font-extrabold text-2xl tracking-tight leading-tight sm:text-3xl">
                      {selectedRecipe.title}
                    </h3>
                    <p className="text-xs text-stone-200 font-medium">
                      {language === 'fr' ? `Proposée par : ${selectedRecipe.author}` : `Shared by: ${selectedRecipe.author}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Recipe Cooking Information */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-stone-50 rounded-2xl border border-stone-200/60 text-center text-xs font-semibold text-stone-600">
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase font-bold text-stone-400">{language === 'fr' ? 'Préparation' : 'Prep Time'}</span>
                  <span className="font-mono text-sm text-stone-900 font-black">{selectedRecipe.prepTime} min</span>
                </div>
                <div className="space-y-1 border-x border-stone-200">
                  <span className="block text-[10px] uppercase font-bold text-stone-400">{language === 'fr' ? 'Cuisson' : 'Cook Time'}</span>
                  <span className="font-mono text-sm text-stone-900 font-black">{selectedRecipe.cookTime} min</span>
                </div>
                <div className="space-y-1">
                  <span className="block text-[10px] uppercase font-bold text-stone-400">Portions</span>
                  <span className="font-mono text-sm text-stone-900 font-black">{selectedRecipe.servings} {language === 'fr' ? 'pers.' : 'serv.'}</span>
                </div>
              </div>

              {/* Ingredients & Instructions Split columns */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-stone-700">
                
                {/* Ingredients Column */}
                <div className="md:col-span-5 space-y-4">
                  <h4 className="font-display font-extrabold text-stone-900 text-sm sm:text-base border-b border-stone-100 pb-1.5 flex items-center gap-1.5">
                    <Utensils className="w-4 h-4 text-brand-green-700" />
                    <span>Ingrédients</span>
                  </h4>
                  <ul className="space-y-2 text-xs leading-relaxed">
                    {selectedRecipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-green-600 mt-1.5 shrink-0" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instructions Column */}
                <div className="md:col-span-7 space-y-4">
                  <h4 className="font-display font-extrabold text-stone-900 text-sm sm:text-base border-b border-stone-100 pb-1.5 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-brand-green-700" />
                    <span>Préparation</span>
                  </h4>
                  <ol className="space-y-4 text-xs leading-relaxed">
                    {selectedRecipe.instructions.map((step, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-stone-100 font-mono font-black text-[10px] text-stone-700 shrink-0 border border-stone-200">
                          {idx + 1}
                        </span>
                        <p className="mt-0.5">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>

              </div>

              {/* PROMOTIONAL LINK: Ingredients Available at the Stand */}
              {selectedRecipe.linkedProductIds && selectedRecipe.linkedProductIds.length > 0 && (
                <div className="bg-brand-green-50/50 border border-brand-green-150/70 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4.5 h-4.5 text-brand-green-700" />
                    <h5 className="font-display font-extrabold text-xs sm:text-sm text-stone-900">
                      {language === 'fr' 
                        ? "Ingrédients frais disponibles à notre kiosque de Rouyn-Noranda" 
                        : "Fresh ingredients available at our Rouyn-Noranda stand"}
                    </h5>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedRecipe.linkedProductIds.map(prodId => {
                      const prod = products.find(p => p.id === prodId);
                      if (!prod) return null;
                      
                      const pName = language === 'fr' ? prod.nameFr : prod.nameEn;
                      const pUnit = language === 'fr' ? prod.unitFr : prod.unitEn;
                      
                      return (
                        <div key={prod.id} className="bg-white border border-stone-200/80 rounded-xl p-3 flex justify-between items-center gap-3 shadow-inner hover:shadow transition-shadow">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={prod.imageUrl}
                              alt={pName}
                              className="w-10 h-10 object-cover rounded-lg bg-stone-50 border border-stone-100 shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-[11px] text-stone-900 leading-tight">
                                {pName}
                              </p>
                              <p className="text-[10px] text-stone-400">
                                <span className="font-mono font-bold text-brand-green-700">${prod.price.toFixed(2)}</span> / {pUnit}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleAddToCart(prod)}
                            disabled={prod.stock === 0}
                            className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase transition-all flex items-center gap-1 cursor-pointer ${
                              prod.stock === 0
                                ? 'bg-stone-150 text-stone-400 cursor-not-allowed border border-stone-200'
                                : 'bg-brand-green-700 hover:bg-brand-green-600 text-white shadow-sm hover:shadow'
                            }`}
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>{prod.stock === 0 ? (language === 'fr' ? 'Épuisé' : 'Sold Out') : (language === 'fr' ? 'Acheter' : 'Buy')}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Share Recipe modal overlay */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
              className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 max-h-[85vh] overflow-y-auto space-y-6 relative border border-stone-200 shadow-2xl z-10 font-sans"
            >
              <button
                onClick={() => setShowShareModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-700 transition-all cursor-pointer border border-stone-200/50"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="border-b border-stone-100 pb-3">
                <h3 className="font-display font-extrabold text-xl text-stone-900 leading-tight">
                  {language === 'fr' ? "Partager une récolte de recette" : "Share a Recipe"}
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  {language === 'fr' 
                    ? "Soumettez votre recette de saison et liez-la à nos récoltes fraîches !" 
                    : "Submit your seasonal recipe and link it directly to our stand's fresh products!"}
                </p>
              </div>

              <form onSubmit={handleShareSubmit} className="space-y-4 text-xs">
                
                {/* Recipe Title & Author */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      {language === 'fr' ? "Nom de la recette *" : "Recipe Title *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Tarte aux bleuets de mamie"
                      value={shareTitle}
                      onChange={(e) => setShareTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      {language === 'fr' ? "Cuisinier auteur *" : "Your Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder=""
                      value={shareAuthor}
                      onChange={(e) => setShareAuthor(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    {language === 'fr' ? "Photo de la recette (URL - Optionnel)" : "Recipe Photo (URL - Optional)"}
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={shareImageInput}
                    onChange={(e) => setShareImageInput(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                  />
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Catégorie</label>
                    <select
                      value={shareCategory}
                      onChange={(e) => setShareCategory(e.target.value)}
                      className="w-full px-2 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                    >
                      <option value="Dessert">Dessert</option>
                      <option value="Déjeuner">Déjeuner</option>
                      <option value="Salade">Salade</option>
                      <option value="Repas">Plat</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      {language === 'fr' ? "Prép (min) *" : "Prep (min) *"}
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={sharePrepTime}
                      onChange={(e) => setSharePrepTime(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      {language === 'fr' ? "Cuisson (min) *" : "Cook (min) *"}
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={shareCookTime}
                      onChange={(e) => setShareCookTime(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Portions *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={shareServings}
                      onChange={(e) => setShareServings(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                    />
                  </div>
                </div>

                {/* Dynamic Ingredients List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                      {language === 'fr' ? "Ingrédients *" : "Ingredients *"}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShareIngredientsList([...shareIngredientsList, { name: '', amount: '', unit: '' }])}
                      className="text-[10px] font-bold text-brand-green-700 hover:text-brand-green-800 uppercase flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> {language === 'fr' ? 'Ajouter' : 'Add'}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {shareIngredientsList.map((ing, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          placeholder={language === 'fr' ? "Ingrédient (ex: Farine)" : "Ingredient (ex: Flour)"}
                          value={ing.name}
                          required
                          onChange={(e) => {
                            const newList = [...shareIngredientsList];
                            newList[idx].name = e.target.value;
                            setShareIngredientsList(newList);
                          }}
                          className="flex-grow px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-850 focus:outline-none focus:ring-1 focus:ring-brand-green-700 font-sans"
                        />
                        <input
                          type="text"
                          placeholder={language === 'fr' ? "Qté (ex: 2)" : "Qty (ex: 2)"}
                          value={ing.amount}
                          onChange={(e) => {
                            const newList = [...shareIngredientsList];
                            newList[idx].amount = e.target.value;
                            setShareIngredientsList(newList);
                          }}
                          className="w-24 px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-850 focus:outline-none focus:ring-1 focus:ring-brand-green-700 font-sans"
                        />
                        <input
                          type="text"
                          placeholder={language === 'fr' ? "Unité (ex: tasses)" : "Unit (ex: cups)"}
                          value={ing.unit}
                          onChange={(e) => {
                            const newList = [...shareIngredientsList];
                            newList[idx].unit = e.target.value;
                            setShareIngredientsList(newList);
                          }}
                          className="w-28 px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-850 focus:outline-none focus:ring-1 focus:ring-brand-green-700 font-sans"
                        />
                        {shareIngredientsList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newList = shareIngredientsList.filter((_, i) => i !== idx);
                              setShareIngredientsList(newList);
                            }}
                            className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Instructions Textarea */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    {language === 'fr' ? "Instructions de préparation *" : "Preparation Instructions *"}
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder={
                      language === 'fr'
                        ? "Ex:\nLaver les fruits fraîches.\nMélanger le tout avec du sucre."
                        : "Ex:\nWash the fresh berries.\nMix together with sugar."
                    }
                    value={shareInstructions}
                    onChange={(e) => setShareInstructions(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-850 focus:outline-none focus:ring-1 focus:ring-brand-green-700 font-sans"
                  />
                </div>

                {/* How to Cook Textarea */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    {language === 'fr' ? "Méthode de Cuisson (How to Cook) *" : "How to Cook *"}
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder={
                      language === 'fr'
                        ? "Ex:\nCuire au four pendant 20 minutes à 350°F."
                        : "Ex:\nBake in oven for 20 minutes at 350°F."
                    }
                    value={shareCookingInstructions}
                    onChange={(e) => setShareCookingInstructions(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-850 focus:outline-none focus:ring-1 focus:ring-brand-green-700 font-sans"
                  />
                </div>

                {/* Linked products checkboxes list */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">
                    {language === 'fr' ? "Lier avec des produits vendus au Marché (Facultatif)" : "Link with products sold at the Market (Optional)"}
                  </label>
                  <div className="border border-stone-200 rounded-2xl p-3 max-h-32 overflow-y-auto space-y-1.5 bg-stone-50/50">
                    {products.map(prod => {
                      const name = language === 'fr' ? prod.nameFr : prod.nameEn;
                      return (
                        <label key={prod.id} className="flex items-center gap-2 text-[11px] font-medium text-stone-700 cursor-pointer hover:text-stone-900">
                          <input
                            type="checkbox"
                            checked={shareLinkedProductIds.includes(prod.id)}
                            onChange={() => toggleLinkedProduct(prod.id)}
                            className="rounded border-stone-300 text-brand-green-600 focus:ring-brand-green-500"
                          />
                          <span>{name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-stone-950 hover:bg-brand-green-700 text-white font-extrabold uppercase rounded-xl transition-all cursor-pointer shadow hover:shadow-md"
                >
                  {language === 'fr' ? "Publier ma recette" : "Publish Recipe"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
