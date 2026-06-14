import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from './firebase';

import { Product, Order, Employee, ShiftLog, AdminSettings, ClientProfile, Receipt } from '../types';

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'basket-famille',
    nameEn: 'Family Harvest Basket 2026',
    nameFr: 'Panier famille 2026',
    descriptionEn: 'Ideal format for families of 4 to 6 people. Savor 15 weeks of carefully selected freshness. Local and seasonal products, chosen for their quality and taste.',
    descriptionFr: "Format idéal pour les familles de 4 à 6 personnes. Savourez 15 semaines de fraîcheur soigneusement sélectionnée. Des produits locaux et de saison, choisis pour leur qualité et leur goût.",
    category: 'Local Product',
    price: 399.00,
    unitEn: 'season subscription',
    unitFr: 'abonnement saison',
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600',
    rating: 5.0,
    featured: true,
    costPrice: 240.00,
    priceHistory: [
      { date: '2026-05-10', costPrice: 235.00, retailPrice: 389.00, source: 'Réajustement initial' },
      { date: '2026-06-01', costPrice: 240.00, retailPrice: 399.00, source: 'Mise à jour saisonnière' }
    ]
  },
  {
    id: 'basket-solo',
    nameEn: 'Solo Harvest Basket 2026',
    nameFr: 'Panier solo 2026',
    descriptionEn: 'Perfect amount for 1 to 2 people. Savor 15 weeks of carefully selected freshness. Local and seasonal products, chosen for their quality and taste.',
    descriptionFr: "Quantité parfaite pour 1 à 2 personnes. Savourez 15 semaines de fraîcheur soigneusement sélectionnée. Des produits locaux et de saison, choisis pour leur qualité et leur goût.",
    category: 'Local Product',
    price: 225.00,
    unitEn: 'season subscription',
    unitFr: 'abonnement saison',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=600',
    rating: 4.9,
    featured: true,
    costPrice: 135.00,
    priceHistory: [
      { date: '2026-05-10', costPrice: 130.00, retailPrice: 215.00, source: 'Réajustement initial' },
      { date: '2026-06-01', costPrice: 135.00, retailPrice: 225.00, source: 'Mise à jour saisonnière' }
    ]
  },
  {
    id: '1',
    nameEn: 'Wild Abitibi Blueberries',
    nameFr: 'Bleuets Sauvages de l\'Abitibi',
    descriptionEn: 'Fresh organic wild blueberries hand-picked in the Abitibi forest. Supercharged with antioxidants and pure sweetness.',
    descriptionFr: 'Bleuets sauvages biologiques frais cueillis à la main dans les forêts de l\'Abitibi. Riches en antioxydants et d\'une douceur pure.',
    category: 'Fruit',
    price: 6.99,
    unitEn: '300g basket',
    unitFr: 'panier de 300g',
    stock: 45,
    imageUrl: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?auto=format&fit=crop&q=80&w=600',
    rating: 4.9,
    featured: true,
    costPrice: 4.50,
    priceHistory: [
      { date: '2026-05-15', costPrice: 4.00, retailPrice: 5.99, quantityAdded: 10, source: 'Reçu #REC-2026-000' },
      { date: '2026-06-01', costPrice: 4.50, retailPrice: 6.99, quantityAdded: 15, source: 'Reçu #REC-2026-001' }
    ]
  },
  {
    id: '2',
    nameEn: 'Local Greenhouse Strawberries',
    nameFr: 'Fraises de Serre locales',
    descriptionEn: 'Exquisitely sweet, bright red local greenhouse strawberries. Tastes like pure summer sunshine.',
    descriptionFr: 'Fraises de serre locales d\'un rouge éclatant et d\'une douceur exquise. Le goût du soleil d\'été en plein Abitibi.',
    category: 'Fruit',
    price: 5.49,
    unitEn: 'lb',
    unitFr: 'lb',
    stock: 28,
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&q=80&w=600',
    rating: 4.8,
    featured: true,
    costPrice: 3.20,
    priceHistory: [
      { date: '2026-05-20', costPrice: 3.00, retailPrice: 4.99, quantityAdded: 20, source: 'Reçu #REC-2026-000' },
      { date: '2026-06-08', costPrice: 3.20, retailPrice: 5.49, quantityAdded: 25, source: 'Reçu #REC-2026-002' }
    ]
  },
  {
    id: '3',
    nameEn: 'Artisanal Maple Syrup',
    nameFr: 'Sirop d\'Érable Artisanal',
    descriptionEn: 'Gold-grade Quebec maple syrup with a deep, refined woody finish. Harvested from ancient sugar maple stands.',
    descriptionFr: 'Sirop d\'érable québécois de catégorie dorée, offrant un goût boisé riche et raffiné. Récolté à l\'ancienne.',
    category: 'Local Product',
    price: 12.99,
    unitEn: '500ml tin',
    unitFr: 'canne de 500ml',
    stock: 18,
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=600',
    rating: 5.0,
    featured: true
  },
  {
    id: '4',
    nameEn: 'Crisp Green Asparagus',
    nameFr: 'Asperges Vertes Bio',
    descriptionEn: 'Crisp, slender organic green asparagus stalks harvested daily at local family cooperative. Sweet and tender.',
    descriptionFr: 'Asperges vertes biologiques croquantes et tendres, récoltées chaque jour par notre coopérative familiale régionale.',
    category: 'Vegetable',
    price: 4.29,
    unitEn: 'bunch',
    unitFr: 'botte',
    stock: 35,
    imageUrl: 'https://images.unsplash.com/photo-1515471209610-dae1c92d51f9?auto=format&fit=crop&q=80&w=600',
    rating: 4.6,
    featured: false
  },
  {
    id: '5',
    nameEn: 'Local Honeycrisp Apples',
    nameFr: 'Pommes Honeycrisp locales',
    descriptionEn: 'Snappy, hyper-juicy fresh apples. Balanced sweet-tart flavor with unmatched crunch.',
    descriptionFr: 'Pommes locales fraîches du verger, croquantes et très juteuses, au goût acidulé parfaitement équilibré.',
    category: 'Fruit',
    price: 2.99,
    unitEn: 'lb',
    unitFr: 'lb',
    stock: 60,
    imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=600',
    rating: 4.7,
    featured: false
  },
  {
    id: '6',
    nameEn: 'Rainbow Harvest Carrots',
    nameFr: 'Carottes Arc-en-Ciel',
    descriptionEn: 'Heirloom carrots grown in rich soil, featuring purple, yellow, and red shades. Very sweet flavor.',
    descriptionFr: 'Carottes patrimoniales cultivées en sol riche, arborant des teintes violettes, dorées et écarlates. Goût divin.',
    category: 'Vegetable',
    price: 3.89,
    unitEn: '2lb bag',
    unitFr: 'sac de 2lb',
    stock: 40,
    imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&q=80&w=600',
    rating: 4.5,
    featured: false
  },
  {
    id: '7',
    nameEn: 'Évain Wildflower Honey',
    nameFr: 'Miel Sauvage d\'Évain',
    descriptionEn: 'Raw, unpasteurized honey harvested by Évain organic craft apiaries. Hints of fireweed and clover.',
    descriptionFr: 'Miel brut et non pasteurisé récolté avec soin par les ruchers artisanaux d\'Évain. Goût de trèfle sauvage.',
    category: 'Local Product',
    price: 11.50,
    unitEn: '375g jar',
    unitFr: 'pot de 375g',
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600',
    rating: 4.9,
    featured: true
  },
  {
    id: '8',
    nameEn: 'Macamic Purple Garlic',
    nameFr: 'Ail de Semence Macamic',
    descriptionEn: 'Intense local garlic with beautiful purple striping. Exceptional aromatic flavor profile and high oil content.',
    descriptionFr: 'Ail local intense arborant de magnifiques rayures violettes. Profil aromatique d\'exception riche en huiles.',
    category: 'Herbs',
    price: 1.50,
    unitEn: 'bulb',
    unitFr: 'bulbe',
    stock: 80,
    imageUrl: 'https://images.unsplash.com/photo-1560717789-0ac7c58ac90a?auto=format&fit=crop&q=80&w=600',
    rating: 4.8,
    featured: false
  },
  {
    id: '9',
    nameEn: 'Fresh Garden Herbs Bouquet',
    nameFr: 'Bouquet Garni Frais',
    descriptionEn: 'Assorted gathering of fresh cut rosemary, thyme, sweet basil, and flat-leaf parsley.',
    descriptionFr: 'Assortiment d\'herbes fraîches coupées : persil plat, basilic doux, thym du jardin et romarin aromatique.',
    category: 'Herbs',
    price: 3.00,
    unitEn: 'pack',
    unitFr: 'paquet',
    stock: 50,
    imageUrl: 'https://images.unsplash.com/photo-1541256996761-85df2eff3139?auto=format&fit=crop&q=80&w=600',
    rating: 4.4,
    featured: false
  },
  {
    id: '10',
    nameEn: 'Birch Bark Chaga Mushroom',
    nameFr: 'Chaga Pur de Bouleau',
    descriptionEn: 'Sustainably wild-foraged herbal chaga chunks from local birch woodlands, perfect for antioxidant wellness tea.',
    descriptionFr: 'Morceaux de chaga forestier sauvage récoltés de manière durable sur nos bouleaux locaux. Idéal pour une tisane tonique.',
    category: 'Local Product',
    price: 16.90,
    unitEn: '150g bag',
    unitFr: 'sac de 150g',
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1563201515-998f454477ee?auto=format&fit=crop&q=80&w=600',
    rating: 4.9,
    featured: false
  }
];

const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'EMP001', name: 'Clara Moreau', role: 'Manager', pin: '1234', activeShiftId: null },
  { id: 'EMP002', name: 'Mathieu Cloutier', role: 'Sales', pin: '5678', activeShiftId: null },
  { id: 'EMP003', name: 'Sophie Lavoie', role: 'Stocking', pin: '9012', activeShiftId: null }
];

const INITIAL_SETTINGS: AdminSettings = {
  featuredMessage: 'Bienvenue au Marché! Fraîchement récolté, délicieusement moderne, fièrement enraciné à Rouyn-Noranda.',
  storeStatus: 'Open',
  discountMultiplier: 1.0
};

const INITIAL_CLIENT_PROFILE: ClientProfile = {
  id: 'CLI100',
  name: 'Joseph Bouchard',
  firstName: 'Joseph',
  lastName: 'Bouchard',
  address: '167 Rue Gamble Ouest, Rouyn-Noranda QC J9X 2S8',
  accountType: 'Business',
  email: 'joseph.r.bouchard@jrbinvestmentgroup.com',
  phone: '819-555-0192',
  pin: '2468',
  loyaltyPoints: 340,
  orders: [],
  isTracked: false
};

// Returns all registered client profiles in localStorage
export const getClients = (): ClientProfile[] => {
  if (typeof window === 'undefined') return [INITIAL_CLIENT_PROFILE];
  const stored = localStorage.getItem('marche_clients');
  if (!stored) {
    localStorage.setItem('marche_clients', JSON.stringify([INITIAL_CLIENT_PROFILE]));
    return [INITIAL_CLIENT_PROFILE];
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return [INITIAL_CLIENT_PROFILE];
  }
};

// Saves all registered client profiles
export const saveClients = (clients: ClientProfile[]) => {
    syncToFirebase('clients', clients);
  if (typeof window !== 'undefined') {
    localStorage.setItem('marche_clients', JSON.stringify(clients));
  }
};

const INITIAL_RECEIPTS: Receipt[] = [
  {
    id: 'REC-2026-001',
    date: '2026-06-01',
    fileName: 'facture_recouvrement_bleuets.png',
    vendor: 'Coopérative de Bleuets Abitibi',
    items: [
      {
        id: 'ri-1',
        name: 'Bleuets Sauvages de l\'Abitibi',
        quantity: 12,
        costPrice: 4.50,
        unit: 'panier de 300g',
        matchedProductId: '1'
      }
    ],
    totalCost: 54.00,
    status: 'approved',
    notes: 'Arrivage du début de saison. Fruits bien fermes.'
  },
  {
    id: 'REC-2026-002',
    date: '2026-06-08',
    fileName: 'facture_serres_eden.pdf',
    vendor: "Maraîchers d'Éden de Rouyn",
    items: [
      {
        id: 'ri-2',
        name: 'Fraises de Serre locales',
        quantity: 25,
        costPrice: 3.20,
        unit: 'lb',
        matchedProductId: '2'
      },
      {
        id: 'ri-3',
        name: 'Asperges Vertes Bio',
        quantity: 20,
        costPrice: 2.15,
        unit: 'botte',
        matchedProductId: '4'
      }
    ],
    totalCost: 123.00,
    status: 'approved',
    notes: 'Livraison de mi-semaine.'
  }
];

export const getReceipts = (): Receipt[] => {
  if (typeof window === 'undefined') return INITIAL_RECEIPTS;
  const stored = localStorage.getItem('marche_receipts');
  if (!stored) {
    localStorage.setItem('marche_receipts', JSON.stringify(INITIAL_RECEIPTS));
    return INITIAL_RECEIPTS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return INITIAL_RECEIPTS;
  }
};

export const saveReceipts = (receipts: Receipt[]) => {
    syncToFirebase('receipts', receipts);
  if (typeof window !== 'undefined') {
    localStorage.setItem('marche_receipts', JSON.stringify(receipts));
  }
};


export const syncToFirebase = async (collectionName: string, data: any) => {
  try {
    await setDoc(doc(db, 'marche-du-fermier-data', collectionName), { data });
    console.log('Successfully synced ' + collectionName + ' to Firebase!');
  } catch (error) {
    console.error('Failed to sync ' + collectionName + ' to Firebase:', error);
  }
};

export const fetchFromFirebase = async () => {
  const collections = ['products', 'orders', 'employees', 'shifts', 'settings', 'clients', 'receipts', 'expenses', 'vendors', 'app_secrets', 'recipes', 'cooperative_events', 'emails'];
  
  for (const coll of collections) {
    try {
      const snap = await getDoc(doc(db, 'marche-du-fermier-data', coll));
      if (snap.exists()) {
        const data = snap.data().data;
        const localKey = 'marche_' + coll;
        localStorage.setItem(localKey, typeof data === 'string' ? data : JSON.stringify(data));
      }
    } catch (e) {
      console.error('Failed fetching ' + coll + ' from Firebase:', e);
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new StorageEvent('storage', { key: 'marche_products' }));
  }
};

export const getDB = () => {
  if (typeof window === 'undefined') {
    return {
      products: INITIAL_PRODUCTS,
      employees: INITIAL_EMPLOYEES,
      orders: [] as Order[],
      shifts: [] as ShiftLog[],
      settings: INITIAL_SETTINGS,
      client: INITIAL_CLIENT_PROFILE,
      receipts: INITIAL_RECEIPTS
    };
  }

  const productsStr = localStorage.getItem('marche_products');
  const employeesStr = localStorage.getItem('marche_employees');
  const ordersStr = localStorage.getItem('marche_orders');
  const shiftsStr = localStorage.getItem('marche_shifts');
  const settingsStr = localStorage.getItem('marche_settings');
  const clientStr = localStorage.getItem('marche_clients');
  const receiptsStr = localStorage.getItem('marche_receipts');
  
  // FORCE ENTERPRISE RESET
  localStorage.removeItem('marche_products');
  let products: Product[] = INITIAL_PRODUCTS;
  const employees: Employee[] = employeesStr ? JSON.parse(employeesStr) : INITIAL_EMPLOYEES;
  const orders: Order[] = ordersStr ? JSON.parse(ordersStr) : [];
  const shifts: ShiftLog[] = shiftsStr ? JSON.parse(shiftsStr) : [];
  const settings: AdminSettings = settingsStr ? JSON.parse(settingsStr) : INITIAL_SETTINGS;
  const receipts: Receipt[] = receiptsStr ? JSON.parse(receiptsStr) : INITIAL_RECEIPTS;
  
  // Make sure the registered clients array is initialized
  const allClients = getClients();

  let client: ClientProfile;
  if (clientStr) {
    try {
      client = JSON.parse(clientStr);
      // Ensure it exists in allClients, sync its newest state from allClients if present
      const newestVersion = allClients.find(c => c.id === client.id);
      if (newestVersion) {
        client = newestVersion;
      }
    } catch {
      client = allClients[0] || INITIAL_CLIENT_PROFILE;
    }
  } else {
    client = allClients[0] || INITIAL_CLIENT_PROFILE;
  }

  // Make sure existing storage is migrated to support bilingual properties & pinnable client profile:
  let migrated = false;
  products = products.map(p => {
    const original = INITIAL_PRODUCTS.find(orig => orig.id === p.id);
    if (original && (!p.imageUrl || !p.nameEn || !p.descriptionEn)) {
      migrated = true;
      return {
        ...p,
        nameEn: original.nameEn,
        nameFr: original.nameFr,
        descriptionEn: original.descriptionEn,
        descriptionFr: original.descriptionFr,
        unitEn: original.unitEn,
        unitFr: original.unitFr,
        imageUrl: original.imageUrl
      };
    }
    return p;
  });

  if (!client.pin) {
    client.pin = '2468';
    migrated = true;
  }

  allClients.forEach(c => {
    if (c.isTracked === undefined) c.isTracked = false;
    if (!c.accountType) {
      c.accountType = c.id === 'CLI100' ? 'Business' : 'Personal';
      const parts = (c.name || '').split(' ');
      c.firstName = parts[0] || '';
      c.lastName = parts.slice(1).join(' ') || '';
      c.address = c.id === 'CLI100' ? '167 Rue Gamble Ouest, Rouyn-Noranda QC J9X 2S8' : 'Non spécifié';
      migrated = true;
    }
  });

  if (client.isTracked === undefined) client.isTracked = false;
  if (!client.accountType) {
      client.accountType = client.id === 'CLI100' ? 'Business' : 'Personal';
      const parts = (client.name || '').split(' ');
      client.firstName = parts[0] || '';
      client.lastName = parts.slice(1).join(' ') || '';
      client.address = client.id === 'CLI100' ? '167 Rue Gamble Ouest, Rouyn-Noranda QC J9X 2S8' : 'Non spécifié';
      migrated = true;
  }

  // Ensure 2026 basket items are always registered
  const basketIds = ['basket-famille', 'basket-solo'];
  const hasBaskets = products.some(p => basketIds.includes(p.id));
  if (!hasBaskets) {
    const familyBasket = INITIAL_PRODUCTS.find(p => p.id === 'basket-famille');
    const soloBasket = INITIAL_PRODUCTS.find(p => p.id === 'basket-solo');
    if (familyBasket && soloBasket) {
      products = [familyBasket, soloBasket, ...products];
      migrated = true;
    }
  }

  if (migrated) {
    localStorage.setItem('marche_products', JSON.stringify(products));
    localStorage.setItem('marche_client', JSON.stringify(client));
    // sync in clients list as well
    const clientIdx = allClients.findIndex(c => c.id === client.id);
    if (clientIdx >= 0) {
      allClients[clientIdx] = client;
    } else {
      allClients.push(client);
    }
    saveClients(allClients);
  }

  // Save back to ensure baseline exists
  if (!productsStr) localStorage.setItem('marche_products', JSON.stringify(products));
  if (!employeesStr) localStorage.setItem('marche_employees', JSON.stringify(employees));
  if (!ordersStr) localStorage.setItem('marche_orders', JSON.stringify(orders));
  if (!shiftsStr) localStorage.setItem('marche_shifts', JSON.stringify(shifts));
  if (!settingsStr) localStorage.setItem('marche_settings', JSON.stringify(settings));
  if (!clientStr) localStorage.setItem('marche_client', JSON.stringify(client));
  if (!receiptsStr) localStorage.setItem('marche_receipts', JSON.stringify(receipts));

  return { products, employees, orders, shifts, settings, client, receipts };
};

export const saveProducts = (products: Product[]) => {
  localStorage.setItem('marche_products', JSON.stringify(products));
};

export const saveEmployees = (employees: Employee[]) => {
  localStorage.setItem('marche_employees', JSON.stringify(employees));
};

export const saveOrders = (orders: Order[]) => {
  localStorage.setItem('marche_orders', JSON.stringify(orders));
};

export const saveShifts = (shifts: ShiftLog[]) => {
  localStorage.setItem('marche_shifts', JSON.stringify(shifts));
};

export const saveSettings = (settings: AdminSettings) => {
  localStorage.setItem('marche_settings', JSON.stringify(settings));
};

export const saveClient = (client: ClientProfile) => {
  localStorage.setItem('marche_client', JSON.stringify(client));
  if (typeof window !== 'undefined') {
    const allClients = getClients();
    const idx = allClients.findIndex(c => c.id === client.id);
    if (idx >= 0) {
      allClients[idx] = client;
    } else {
      allClients.push(client);
    }
    saveClients(allClients);
  }
};

export const resetToDefaults = () => {
  localStorage.clear();
  window.location.reload();
};
export const saveRecipes = (r: any[]) => localStorage.setItem('marche_recipes', JSON.stringify(r));
