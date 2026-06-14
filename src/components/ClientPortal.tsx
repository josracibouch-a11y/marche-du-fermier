import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order, Employee, ShiftLog, AdminSettings, ClientProfile } from '../types';
import { getDB, saveProducts, saveOrders, saveEmployees, saveShifts, saveSettings, saveClient, getClients, saveClients, getReceipts, saveReceipts } from '../utils/db';
import { translations } from '../utils/translations';
import Logo from './Logo';
import { 
  Lock, User, Briefcase, Settings, Clock, CheckSquare, Plus, Trash2, 
  ChevronRight, ArrowRight, RefreshCw, KeyRound, DollarSign, Award, 
  MapPin, ClipboardList, Send, ShoppingBag, Eye, Star, LogOut, CheckSquare2,
  Upload, Link, Users, ShieldCheck, Download, Smartphone, Monitor, Database,
  Printer, FileSpreadsheet, Cpu, ToggleLeft, ToggleRight,
  Receipt, TrendingUp, Sliders, Calendar, AlertCircle, Check
} from 'lucide-react';

interface PortalProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  shifts: ShiftLog[];
  setShifts: React.Dispatch<React.SetStateAction<ShiftLog[]>>;
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
  client: ClientProfile;
  setClient: React.Dispatch<React.SetStateAction<ClientProfile>>;
  discountMultiplier: number;
  language: 'fr' | 'en';
  onAdminLoginChange?: (loggedIn: boolean) => void;
}

export default function ClientPortal({
  products,
  setProducts,
  orders,
  setOrders,
  employees,
  setEmployees,
  shifts,
  setShifts,
  settings,
  setSettings,
  client,
  setClient,
  discountMultiplier,
  language,
  onAdminLoginChange
}: PortalProps) {
  
  const t = translations[language];

  // High-level navigation: 'none' (selection), 'client', 'employee', 'admin'
  const [activePortal, setActivePortal] = useState<'client'>('client');
  
  // LOGIN STUFF
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPriceInput, setAdminPriceInput] = useState<Record<string, string>>({});
  const [adminStockInput, setAdminStockInput] = useState<Record<string, string>>({});

  // Susie Active Tab State
  const [susieActiveTab, setSusieActiveTab] = useState<'controls' | 'orders' | 'inventory' | 'clients' | 'staff' | 'downloads' | 'pricing'>('controls');

  // POS & Hardware Integration States
  const [selectedPrinter, setSelectedPrinter] = useState<string>('EPSON-TM-T88VI-01');
  const [paperWidth, setPaperWidth] = useState<string>('80mm');
  const [printerStatus, setPrinterStatus] = useState<'online' | 'offline' | 'printing'>('online');
  const [printerSuccessMsg, setPrinterSuccessMsg] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [drawerMsg, setDrawerMsg] = useState<string | null>(null);

  // Sync Susie's login state back to App.tsx so it hides headers/footers
  useEffect(() => {
    if (onAdminLoginChange) {
      onAdminLoginChange(isAdminAuthenticated && activePortal === 'admin');
    }
  }, [isAdminAuthenticated, activePortal, onAdminLoginChange]);

  // Employee Login State
  const [selectedStaff, setSelectedStaff] = useState<Employee | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState(false);
  const [employeeTimeElapsed, setEmployeeTimeElapsed] = useState('');
  const [staffChecklist, setStaffChecklist] = useState<string[]>([
    'Préparer les commandes client en attente',
    'Laver et désinfecter les cageots de bois',
    'Vérifier la température de l\'étal à bleuets',
    'Trier les pommes Honeycrisp déclassées pour compost'
  ]);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [staffNoticeText, setStaffNoticeText] = useState('');
  const [staffNotices, setStaffNotices] = useState<{name: string, text: string, time: string}[]>([
    { name: 'Émilie Roy', text: 'Arrivage de sirop d\'érable à placer près de la caisse.', time: '10:15' }
  ]);

  // Client State
  const [clientRegEmail, setClientRegEmail] = useState('');
  const [clientRegName, setClientRegName] = useState('');
  const [isClientLoggedIn, setIsClientLoggedIn] = useState(false); // default is false, require pincode
  const [enteredClientPin, setEnteredClientPin] = useState('');

  // Multi-user & registration states
  const [clientList, setClientList] = useState<ClientProfile[]>([]);
  const [selectedProfileForLogin, setSelectedProfileForLogin] = useState<ClientProfile | null>(null);
  const [clientTab, setClientTab] = useState<'signin' | 'register'>('signin');
  
  // Registration Form hooks
  const [newClientName, setNewClientName] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientPin, setNewClientPin] = useState('');

  // New Employee registration states
  const [showAddEmpForm, setShowAddEmpForm] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpRole, setNewEmpRole] = useState<'Sales' | 'Stocking' | 'Manager'>('Sales');
  const [newEmpPin, setNewEmpPin] = useState('');

  // Load clients list on mount and when changes occur
  useEffect(() => {
    const list = getClients();
    setClientList(list);
    // Auto-select first client as active default for verification
    if (list.length > 0 && !selectedProfileForLogin) {
      setSelectedProfileForLogin(list[0]);
    }
  }, [isClientLoggedIn]);

  const refreshClientsList = () => {
    const fresh = getClients();
    setClientList(fresh);
    return fresh;
  };

  // Product addition state (Admin Dashboard CRUD)
  const [newProductName, setNewProductName] = useState('');
  const [newProductCategory, setNewProductCategory] = useState<string>('Fruit');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductUnit, setNewProductUnit] = useState('lb');
  const [newProductStock, setNewProductStock] = useState('25');
  const [newProductDesc, setNewProductDesc] = useState('');

  // Receipts & Pricing States
  const [receiptList, setReceiptList] = useState<any[]>([]);
  const [pricingSubTab, setPricingSubTab] = useState<'vault' | 'scanner' | 'margin_dashboard'>('vault');
  const [isScanning, setIsScanning] = useState(false);
  const [scanFilename, setScanFilename] = useState('');
  const [parsedReceipt, setParsedReceipt] = useState<any | null>(null);
  const [selectedSample, setSelectedSample] = useState<number | null>(null);
  const [markupSlider, setMarkupSlider] = useState<number>(35); // target gross margin %
  const [dragOver, setDragOver] = useState(false);
  const [manualCostInput, setManualCostInput] = useState<Record<string, string>>({});
  const [manualRetailInput, setManualRetailInput] = useState<Record<string, string>>({});
  const [editingPricingId, setEditingPricingId] = useState<string | null>(null);
  const [alertBanner, setAlertBanner] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Initialize receipt list on mount
  useEffect(() => {
    const { receipts } = getDB();
    setReceiptList(receipts || []);
  }, []);

  const simulatedInvoices = [
    {
      vendor: "Coopérative Maraîchère d'Abitibi",
      date: new Date().toISOString().split('T')[0],
      fileName: "coop_abitibi_facture_99a.png",
      text: `FACTURE #99A-2026\nCOOPÉRATIVE MARAÎCHÈRE D'ABITIBI\nDate: 2026-06-11\nClient: Le Marché de Susie\n---------------------------------------\n12 PANIERS x Bleuets Sauvages de l'Abitibi @ 4.55 CAD / panier\n15 BOTTES x Asperges Vertes Bio @ 2.10 CAD / botte\n---------------------------------------\nTOTAL FACTURÉ: 86.10 CAD\nNote: Arrivage extra-frais cueilli le matin même. Qualité A++`,
      items: [
        { name: "Bleuets Sauvages de l'Abitibi", quantity: 12, costPrice: 4.55, unit: "panier de 300g" },
        { name: "Asperges Vertes Bio", quantity: 15, costPrice: 2.10, unit: "botte" }
      ],
      totalCost: 86.10,
      notes: "Arrivage de bleuets frais et d'asperges cueillis le jour même. Qualité d'exception."
    },
    {
      vendor: "Serres l'Éden de Rouyn",
      date: new Date().toISOString().split('T')[0],
      fileName: "eden_facture_642_fraises.pdf",
      text: `INVOICE #642-EDEN\nLES SERRES L'ÉDEN DE ROUYN\nRoute d'Evain, Rouyn-Noranda\nDate: 2026-06-12\n---------------------------------------\n30 LBS x Fraises de Serre locales @ 3.15 CAD / lb\n---------------------------------------\nNET TO PAY: 94.50 CAD\nNote: Lot de saison exceptionnel. Très sucré.`,
      items: [
        { name: "Fraises de Serre locales", quantity: 30, costPrice: 3.15, unit: "lb" }
      ],
      totalCost: 94.50,
      notes: "Fraises récoltées sous serre à Évain."
    },
    {
      vendor: "Érablière & Rucher Maska",
      date: new Date().toISOString().split('T')[0],
      fileName: "facture_maska_miel.png",
      text: `REÇU DE COMMANDE - RUCHER MASKA\nLéry, Québec\nDate d'envoi: 2026-06-13\n---------------------------------------\n10 CANNES x Sirop d'Érable Artisanal @ 7.80 CAD\n---------------------------------------\nTOTAL: 78.00 CAD\nNote: Sirop doré d'une finesse boisée.`,
      items: [
        { name: "Sirop d'Érable Artisanal", quantity: 10, costPrice: 7.80, unit: "canne de 500ml" }
      ],
      totalCost: 78.00,
      notes: "Sirop de sucre d'érable brut d'Abitibi à haute valeur ajoutée."
    }
  ];

  const handleScanInvoicing = async (selectedIdx: number | null, customBase64?: string) => {
    setIsScanning(true);
    setParsedReceipt(null);
    setAlertBanner(null);

    try {
      let payload: any = {};
      
      if (selectedIdx !== null) {
        // Send simulated receipt text payload
        const sample = simulatedInvoices[selectedIdx];
        payload = {
          text: sample.text,
          fileName: sample.fileName
        };
        setScanFilename(sample.fileName);
      } else if (customBase64) {
        // Send actual base64 upload
        payload = {
          image: customBase64,
          fileName: scanFilename || "recu_utilisateur.png"
        };
      } else {
        throw new Error(language === 'fr' ? "Aucun fichier ou modèle sélectionné." : "No file or template selected.");
      }

      const res = await fetch('/api/receipts/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (result.success && result.data) {
        // Hydrate temporary matchedProductId as standard matches
        const hydratedItems = result.data.items.map((item: any) => {
          let matchedId = '';
          const nameLower = item.name.toLowerCase();
          
          if (nameLower.includes('bleuet') || nameLower.includes('blueberry')) matchedId = '1';
          else if (nameLower.includes('fraise') || nameLower.includes('strawberry')) matchedId = '2';
          else if (nameLower.includes('sirop') || nameLower.includes('maple')) matchedId = '3';
          else if (nameLower.includes('asperge') || nameLower.includes('asparagus')) matchedId = '4';
          else if (nameLower.includes('pomme') || nameLower.includes('apple')) matchedId = '5';
          else if (nameLower.includes('miel') || nameLower.includes('honey')) matchedId = '7';
          else if (nameLower.includes('ail') || nameLower.includes('garlic')) matchedId = '8';
          else if (nameLower.includes('chaga')) matchedId = '10';
          else {
            // Find fuzzy matches in existing products
            const fuzzy = products.find(p => 
              p.nameFr.toLowerCase().includes(nameLower) || 
              p.nameEn.toLowerCase().includes(nameLower)
            );
            if (fuzzy) matchedId = fuzzy.id;
          }

          return {
            ...item,
            id: 'ri-' + Math.random().toString(36).substr(2, 9),
            matchedProductId: matchedId
          };
        });

        setParsedReceipt({
          ...result.data,
          id: 'REC-2026-' + Math.floor(1000 + Math.random() * 9000),
          items: hydratedItems,
          fileName: scanFilename || (selectedIdx !== null ? simulatedInvoices[selectedIdx].fileName : 'recu_scanne.png')
        });

        setAlertBanner({
          type: 'success',
          message: language === 'fr' 
            ? "✓ Analyse Gemini réussie ! Veuillez examiner les correspondances ci-dessous."
            : "✓ Gemini analysis completed successfully! Review mapped matches below."
        });
      } else {
        throw new Error(result.error || "Failed to process receipt content");
      }
    } catch (err: any) {
      console.warn("Backend OCR error, loading local sandbox mock parsing as fallback:", err);
      // Fallback sandbox parsing simulation so it never crashes!
      const idx = selectedIdx !== null ? selectedIdx : 0;
      let mockResult = simulatedInvoices[idx];
      const hydratedItems = mockResult.items.map((item: any) => {
        let matchedId = '';
        const nameLower = item.name.toLowerCase();
        if (nameLower.includes('bleuet')) matchedId = '1';
        else if (nameLower.includes('fraise')) matchedId = '2';
        else if (nameLower.includes('sirop')) matchedId = '3';
        else if (nameLower.includes('asperge')) matchedId = '4';
        return {
          ...item,
          id: 'ri-' + Math.random().toString(36).substr(2, 9),
          matchedProductId: matchedId
        };
      });
      setParsedReceipt({
        vendor: mockResult.vendor,
        date: mockResult.date,
        totalCost: mockResult.totalCost,
        notes: mockResult.notes + " (Mode Démo Local)",
        id: 'REC-2026-' + Math.floor(1000 + Math.random() * 9000),
        items: hydratedItems,
        fileName: mockResult.fileName
      });
      setAlertBanner({
        type: 'success',
        message: language === 'fr' 
          ? "✓ [Mode Démo Local] Correspondances de prix simulées par l'assistant !"
          : "✓ [Local Demo Mode] Pricing match simulated successfully by assistant!"
      });
    } finally {
      setIsScanning(false);
    }
  };

  // Clock-in tick timer
  useEffect(() => {
    let interval: any;
    if (isStaffAuthenticated && selectedStaff && selectedStaff.activeShiftId) {
      const activeShift = shifts.find(s => s.id === selectedStaff.activeShiftId);
      if (activeShift) {
        interval = setInterval(() => {
          const started = new Date(activeShift.clockIn).getTime();
          const seconds = Math.floor((Date.now() - started) / 1000);
          const mins = Math.floor(seconds / 60);
          const secs = seconds % 60;
          setEmployeeTimeElapsed(`${mins}m ${secs}s`);
        }, 1000);
      }
    }
    return () => clearInterval(interval);
  }, [isStaffAuthenticated, selectedStaff, shifts]);

  // Handle Admin Auth
  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'marche2026') {
      setIsAdminAuthenticated(true);
      setAdminPassword('');
    } else {
      alert('Mot de passe administrateur incorrect (Astuce: utilisez "marche2026")');
    }
  };

  // Handle Employee Auth
  const handlePinSubmit = () => {
    if (!selectedStaff) return;
    if (enteredPin === selectedStaff.pin) {
      setIsStaffAuthenticated(true);
      setEnteredPin('');
    } else {
      alert('Code PIN de sécurité incorrect.');
      setEnteredPin('');
    }
  };

  const handleKeyPress = (num: string) => {
    if (enteredPin.length < 4) {
      setEnteredPin(prev => prev + num);
    }
  };

  // Clock In Employee
  const handleClockIn = () => {
    if (!selectedStaff) return;
    
    const newShiftId = `SHIFT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newShift: ShiftLog = {
      id: newShiftId,
      employeeId: selectedStaff.id,
      employeeName: selectedStaff.name,
      date: new Date().toLocaleDateString('fr-CA'),
      clockIn: new Date().toISOString(),
      clockOut: null,
      hours: null,
      earnings: null
    };

    const updatedEmployees = employees.map(emp => 
      emp.id === selectedStaff.id ? { ...emp, activeShiftId: newShiftId } : emp
    );
    const updatedShifts = [newShift, ...shifts];

    setEmployees(updatedEmployees);
    saveEmployees(updatedEmployees);
    setShifts(updatedShifts);
    saveShifts(updatedShifts);
    
    // Update local selected state
    setSelectedStaff({ ...selectedStaff, activeShiftId: newShiftId });
  };

  // Clock Out Employee
  const handleClockOut = () => {
    if (!selectedStaff || !selectedStaff.activeShiftId) return;

    const shiftId = selectedStaff.activeShiftId;
    const activeShift = shifts.find(s => s.id === shiftId);
    
    if (activeShift) {
      const start = new Date(activeShift.clockIn).getTime();
      const end = Date.now();
      const diffHrs = Math.max(0.01, (end - start) / (1000 * 60 * 60)); // hours calculated
      
      const hourlyRate = selectedStaff.role === 'Manager' ? 22.50 : 18.00;
      const earnings = diffHrs * hourlyRate;

      const updatedShifts = shifts.map(s => 
        s.id === shiftId 
          ? { 
              ...s, 
              clockOut: new Date().toISOString(), 
              hours: Number(diffHrs.toFixed(4)), 
              earnings: Number(earnings.toFixed(2)) 
            } 
          : s
      );

      const updatedEmployees = employees.map(emp => 
        emp.id === selectedStaff.id ? { ...emp, activeShiftId: null } : emp
      );

      setShifts(updatedShifts);
      saveShifts(updatedShifts);
      setEmployees(updatedEmployees);
      saveEmployees(updatedEmployees);

      alert(`Félicitations pour votre quart de travail! Heures cumulées: ${diffHrs.toFixed(2)}h. Salaire estimé: $${earnings.toFixed(2)}`);
      
      setSelectedStaff({ ...selectedStaff, activeShiftId: null });
      setIsStaffAuthenticated(false);
      setSelectedStaff(null);
    }
  };

  // Add Custom Staff Notice
  const handleAddNotice = () => {
    if (!staffNoticeText.trim() || !selectedStaff) return;
    const newNotice = {
      name: selectedStaff.name,
      text: staffNoticeText.trim(),
      time: new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })
    };
    setStaffNotices([newNotice, ...staffNotices]);
    setStaffNoticeText('');
  };

  // Admin: Update Stock & Pricing directly
  const handleQuickUpdate = (productId: string) => {
    const rawPrice = adminPriceInput[productId];
    const rawStock = adminStockInput[productId];

    const updated = products.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          price: rawPrice ? Number(rawPrice) : p.price,
          stock: rawStock ? Number(rawStock) : p.stock
        };
      }
      return p;
    });

    setProducts(updated);
    saveProducts(updated);
    alert('Produit mis à jour avec succès !');
  };

  // Admin: Delete Product CRUD
  const handleDeleteProduct = (productId: string) => {
    if (confirm('Voulez-vous supprimer définitivement ce produit ?')) {
      const updated = products.filter(p => p.id !== productId);
      setProducts(updated);
      saveProducts(updated);
    }
  };

  // Admin: Add Product CRUD
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName || !newProductPrice) return;

    const finalCategory = isCustomCategory ? customCategoryInput.trim() : newProductCategory;
    if (!finalCategory) {
      alert('Veuillez spécifier une catégorie valide.');
      return;
    }

    const newPr: Product = {
      id: `${Date.now()}`,
      nameEn: newProductName,
      nameFr: newProductName,
      descriptionEn: newProductDesc || 'Fresh local farm product.',
      descriptionFr: newProductDesc || 'Produit frais direct de la coopérative.',
      category: finalCategory,
      price: Number(newProductPrice),
      unitEn: newProductUnit,
      unitFr: newProductUnit,
      stock: Number(newProductStock),
      imageUrl: finalCategory === 'Fruit' ? 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?auto=format&fit=crop&q=80&w=600' : 'https://images.unsplash.com/photo-1566385929062-844ae2a0c567?auto=format&fit=crop&q=80&w=600',
      rating: 4.8,
      featured: false
    };

    const updated = [...products, newPr];
    setProducts(updated);
    saveProducts(updated);

    // Reset inputs
    setNewProductName('');
    setNewProductPrice('');
    setNewProductDesc('');
    setCustomCategoryInput('');
    setIsCustomCategory(false);
    setNewProductCategory('Fruit');
    alert(`Produit "${newProductName}" ajouté au marché.`);
  };

  // Admin: Toggle Order Status
  const handleToggleOrderStatus = (orderId: string, currentStatus: string) => {
    let nextStatus: 'pending' | 'preparing' | 'ready' | 'completed' = 'pending';
    if (currentStatus === 'pending') nextStatus = 'preparing';
    else if (currentStatus === 'preparing') nextStatus = 'ready';
    else if (currentStatus === 'ready') nextStatus = 'completed';
    else return; // already completed

    const updatedOrders = orders.map(ord => 
      ord.id === orderId ? { ...ord, status: nextStatus } : ord
    );

    setOrders(updatedOrders);
    saveOrders(updatedOrders);

    // Also update client orders list inside client profile
    if (client.orders) {
      const updatedClientOrders = client.orders.map(ord => 
        ord.id === orderId ? { ...ord, status: nextStatus } : ord
      );
      const updatedClient = { ...client, orders: updatedClientOrders };
      setClient(updatedClient);
      saveClient(updatedClient);
    }
  };

  // Toggle checklist tasks
  const toggleTask = (task: string) => {
    if (completedTasks.includes(task)) {
      setCompletedTasks(completedTasks.filter(t => t !== task));
    } else {
      setCompletedTasks([...completedTasks, task]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-[70vh]">
      
      {/* Title Header area */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between border-b border-stone-200 pb-6">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-stone-900 flex items-center gap-2">
            <span>{t.terminalTitle}</span>
          </h2>
          <p className="text-stone-500 text-sm mt-0.5">{t.terminalSubtitle}</p>
        </div>
        
        {/* Quick Back button if inside portal */}
        {activePortal !== 'none' && (
          <button
            onClick={() => {
              setActivePortal('none');
              setIsAdminAuthenticated(false);
              setIsStaffAuthenticated(false);
              setSelectedStaff(null);
            }}
            className="mt-4 md:mt-0 px-4 py-2 bg-stone-100 hover:bg-stone-200/80 text-stone-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 self-start"
          >
            {t.backToSelection}
          </button>
        )}
      </div>

      {activePortal === 'none' && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          
          {/* CLIENT PORTAL SELECTOR CARD */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-amber-50 text-amber-700 rounded-xl flex items-center justify-center border border-amber-200 shadow-inner">
                <User className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-xl text-stone-900 group-hover:text-brand-green-700 transition-colors">{t.portalClientTitle}</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                {t.portalClientDesc}
              </p>
              
              <div className="bg-amber-50/50 rounded-xl p-3 border border-amber-100 text-[11px] text-amber-900 flex items-center gap-2 font-medium">
                <Award className="w-4 h-4 text-amber-600" />
                <span>{t.activeMemberConnected || 'Membre connecté :'} <b>{client.name || 'Joseph Bouchard'}</b></span>
              </div>
            </div>
            
            <button
              onClick={() => setActivePortal('client')}
              className="mt-6 w-full py-3 bg-stone-900 hover:bg-brand-green-700 hover:shadow-md text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{t.accessPointsBtn}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* EMPLOYEE PORTAL SELECTOR CARD */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center border border-emerald-200 shadow-inner">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-xl text-stone-900 group-hover:text-brand-green-700 transition-colors">{t.portalEmployeeTitle}</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                {t.portalEmployeeDesc}
              </p>
              <div className="flex gap-2 text-[10px] text-stone-500">
                <span className="px-2 py-0.5 bg-stone-100 rounded-md font-medium">Émilie (PIN: 1234)</span>
                <span className="px-2 py-0.5 bg-stone-100 rounded-md font-medium">Mathieu (5678)</span>
              </div>
            </div>

            <button
              onClick={() => setActivePortal('employee')}
              className="mt-6 w-full py-3 bg-stone-900 hover:bg-brand-green-700 hover:shadow-md text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{t.pinAuthBtn}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* ADMIN PORTAL SELECTOR CARD */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-stone-100 text-stone-800 rounded-xl flex items-center justify-center border border-stone-300 shadow-inner">
                <Settings className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-xl text-stone-900 group-hover:text-brand-green-700 transition-colors">{t.portalAdminTitle}</h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                {t.portalAdminDesc}
              </p>
              <span className="inline-block text-[10px] font-mono text-stone-400 bg-stone-50 px-2 py-1 border border-stone-100 rounded-md">
                {t.adminPasswordHint || 'MDP d\'administration : marche2026'}
              </span>
            </div>

            <button
              onClick={() => setActivePortal('admin')}
              className="mt-6 w-full py-3 bg-stone-900 hover:bg-brand-green-700 hover:shadow-md text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>{t.secureLoginBtn}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </motion.div>
      )}

      {/* ======================================================= */}
      {/* 1. CLIENT PORTAL WORKSPACE                             */}
      {/* ======================================================= */}
      {activePortal === 'client' && !isClientLoggedIn && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto bg-white border border-stone-200 p-8 rounded-3xl shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-amber-50 text-amber-700 mx-auto rounded-full flex items-center justify-center border border-amber-200 shadow-inner">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-display font-extrabold text-xl text-stone-900">
              {clientTab === 'signin' ? "Authentification Client" : "Créer un espace isolé"}
            </h3>
            <p className="text-xs text-stone-400">
              {clientTab === 'signin' 
                ? "Choisissez votre profil ou entrez votre code PIN de fidélité." 
                : "Créez votre propre espace client indépendant avec un ID unique."}
            </p>
          </div>

          {/* Tab Selection */}
          <div className="flex border-b border-stone-100 pb-1">
            <button
              onClick={() => setClientTab('signin')}
              className={`flex-1 py-2 text-center text-xs font-bold border-b-2 transition-all ${
                clientTab === 'signin' 
                  ? 'border-amber-600 text-amber-800' 
                  : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              Se Connecter
            </button>
            <button
              onClick={() => setClientTab('register')}
              className={`flex-1 py-2 text-center text-xs font-bold border-b-2 transition-all ${
                clientTab === 'register' 
                  ? 'border-amber-600 text-amber-800' 
                  : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              Nouveau Compte
            </button>
          </div>

          {clientTab === 'signin' ? (
            <div className="space-y-5">
              {/* Profile Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">Sélectionner un compte local</label>
                <select
                  value={selectedProfileForLogin?.id || ''}
                  onChange={(e) => {
                    const found = clientList.find(c => c.id === e.target.value);
                    if (found) setSelectedProfileForLogin(found);
                  }}
                  className="w-full px-3.5 py-2.5 border border-stone-200 rounded-xl bg-white text-xs font-semibold text-stone-800 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                >
                  {clientList.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email}) — {c.loyaltyPoints} pts
                    </option>
                  ))}
                </select>
              </div>

              {/* Masked PIN circle indicators */}
              <div className="space-y-4">
                <div className="flex justify-center space-x-3.5 py-1">
                  {[0, 1, 2, 3].map(index => (
                    <span
                      key={index}
                      className={`w-4 h-4 rounded-full border-2 transition-all ${
                        enteredClientPin.length > index
                          ? 'bg-amber-600 border-amber-600 shadow-inner'
                          : 'border-stone-200'
                      }`}
                    />
                  ))}
                </div>

                {/* Numerical keyboard pad */}
                <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                    <button
                      key={num}
                      onClick={() => {
                        if (enteredClientPin.length < 4) {
                          setEnteredClientPin(prev => prev + num);
                        }
                      }}
                      className="py-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl font-display font-bold text-base text-stone-700 active:scale-95 transition-all cursor-pointer"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    onClick={() => setEnteredClientPin('')}
                    className="py-2.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold uppercase cursor-pointer"
                  >
                    {t.clear}
                  </button>
                  <button
                    onClick={() => {
                      if (enteredClientPin.length < 4) {
                        setEnteredClientPin(prev => prev + '0');
                      }
                    }}
                    className="py-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl font-display font-bold text-base text-stone-700 cursor-pointer"
                  >
                    0
                  </button>
                  <button
                    id="client-pin-confirm-btn"
                    onClick={() => {
                      const profileToUse = selectedProfileForLogin || clientList[0] || client;
                      if (enteredClientPin === profileToUse.pin) {
                        setClient(profileToUse);
                        saveClient(profileToUse);
                        setIsClientLoggedIn(true);
                        setEnteredClientPin('');
                      } else {
                        alert(t.pinIncorrect);
                        setEnteredClientPin('');
                      }
                    }}
                    disabled={enteredClientPin.length !== 4}
                    className={`py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      enteredClientPin.length === 4 
                        ? 'bg-amber-600 text-white hover:bg-amber-500 shadow-sm' 
                        : 'bg-stone-100 text-stone-300 cursor-not-allowed'
                    }`}
                  >
                    {t.ok}
                  </button>
                </div>

                {/* SUPER DEMO BYPASS BUTTON */}
                <div className="border-t border-stone-100 pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      const profileToUse = selectedProfileForLogin || clientList[0] || client;
                      setClient(profileToUse);
                      saveClient(profileToUse);
                      setIsClientLoggedIn(true);
                      setEnteredClientPin('');
                    }}
                    className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-md"
                  >
                    <span>🧪 Super-Bypass : Entrer sans Code</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <p className="text-[10px] text-stone-400 mt-2 font-medium">
                    {language === 'fr' 
                      ? 'Astuce de démo : Cliquez sur Bypass pour ignorer le PIN de sécurité.' 
                      : 'Demo hint: Click Bypass to ignore the security PIN.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* REGISTRATION FORM */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newClientName || !newClientEmail || !newClientPin) {
                  alert("Veuillez remplir tous les champs obligatoires.");
                  return;
                }
                if (newClientPin.length < 4) {
                  alert("Le code PIN doit comporter au moins 4 chiffres.");
                  return;
                }

                // Check for duplicate emails
                const existing = clientList.find(c => c.email.toLowerCase() === newClientEmail.toLowerCase());
                if (existing) {
                  alert("Ce courriel est déjà enregistré. Veuillez l'utiliser dans l'onglet de connexion.");
                  return;
                }

                const generatedId = `CLI-${Math.floor(100000 + Math.random() * 900000)}`;
                const newProfile: ClientProfile = {
                  id: generatedId,
                  name: newClientName,
                  email: newClientEmail,
                  phone: newClientPhone || '819 763-1382',
                  pin: newClientPin,
                  loyaltyPoints: 100, // welcome bonus points!
                  orders: []
                };

                const updatedList = [...clientList, newProfile];
                saveClients(updatedList);
                setClientList(updatedList);
                setSelectedProfileForLogin(newProfile);

                // Auto login as this newly registered client!
                setClient(newProfile);
                saveClient(newProfile);
                setIsClientLoggedIn(true);

                // Reset forms
                setNewClientName('');
                setNewClientEmail('');
                setNewClientPhone('');
                setNewClientPin('');
                setClientTab('signin');

                alert(`Compte de fidélité créé pour ${newProfile.name} ! Bienvenue! (Crédit d'accueil automatique: +100 points)`);
              }}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Nom complet *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Joseph Bouchard"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Adresse Courriel *</label>
                <input
                  type="email"
                  required
                  placeholder="Ex: joseph@moncourriel.com"
                  value={newClientEmail}
                  onChange={(e) => setNewClientEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Téléphone mobile</label>
                  <input
                    type="tel"
                    placeholder="819 763-1382"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest"> PIN de sécurité * (4 chi.)</label>
                  <input
                    type="password"
                    maxLength={4}
                    required
                    placeholder="2468"
                    value={newClientPin}
                    onChange={(e) => setNewClientPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-center font-mono text-sm tracking-widest text-stone-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-stone-900 hover:bg-amber-600 text-white font-extrabold uppercase rounded-xl transition-all cursor-pointer shadow-md hover:text-stone-950"
              >
                Créer mon compte isolé & Entrer
              </button>
            </form>
          )}
        </motion.div>
      )}

      {activePortal === 'client' && isClientLoggedIn && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Loyalty points card dashboard */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl translate-x-12 -translate-y-8" />
                
                <p className="font-mono text-xs font-black tracking-widest uppercase opacity-75">{t.loyaltyClubHeader}</p>
                <div className="mt-4">
                  <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
                    {client.loyaltyPoints}
                  </span>
                  <span className="text-sm font-medium ml-1.5 opacity-90">{t.pointsAvailable}</span>
                </div>

                <div className="border-t border-white/20 mt-6 pt-4 text-xs space-y-2">
                  <p className="flex justify-between">
                    <span>{t.savingsAssured || 'Potentiel de réduction:'}</span>
                    <b className="font-mono">${(client.loyaltyPoints / 100).toFixed(2)} CAD</b>
                  </p>
                  <p className="flex justify-between text-[11px] text-amber-100">
                    <span>{language === 'fr' ? 'Prochain cap de bronze (500 pts):' : 'Next Bronze milestone (500 pts):'}</span>
                    <span>{500 - client.loyaltyPoints > 0 ? `${500 - client.loyaltyPoints} pts` : '✓'}</span>
                  </p>
                </div>
              </div>

              {/* Client specifications details */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-stone-100 pb-2">
                  <h4 className="font-display font-bold text-stone-900">{language === 'fr' ? 'Vos informations' : 'My Information'}</h4>
                  <button
                    onClick={() => {
                      setIsClientLoggedIn(false);
                      setEnteredClientPin('');
                    }}
                    className="text-xs font-bold text-rose-600 hover:text-rose-500 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.logOutBtn}</span>
                  </button>
                </div>

                <div className="space-y-3 text-xs text-stone-600">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-stone-400">{t.completeName}</label>
                    <p className="font-medium text-stone-900 text-sm">{client.name}</p>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-stone-400 font-mono">Courriel</label>
                    <p className="font-medium text-stone-900 text-sm break-all">{client.email}</p>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-stone-400">{language === 'fr' ? 'Téléphone mobile' : 'Phone'}</label>
                    <p className="font-medium text-stone-900 text-sm">{client.phone || '819-555-0100'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Client Order History and statuses */}
            <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200 p-6 space-y-6">
              <div>
                <h4 className="font-display font-extrabold text-xl text-stone-950">Vos commandes au Marché</h4>
                <p className="text-stone-400 text-xs">Suivi en direct du ramassage à la ferme.</p>
              </div>

              {!client.orders || client.orders.length === 0 ? (
                <div className="text-center py-16 bg-stone-50 border border-dashed border-stone-200 rounded-2xl">
                  <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                  <p className="text-stone-500 text-sm font-medium">Vous n'avez pas encore passé de commande active.</p>
                  <p className="text-stone-400 text-xs mt-0.5">Visitez l'onglet boutique pour ajouter des fruits délicieux !</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {client.orders.map(ord => (
                    <div key={ord.id} className="p-4 rounded-xl border border-stone-200/60 bg-stone-50/50 space-y-3">
                      <div className="flex items-center justify-between text-xs pb-2 border-b border-stone-200/40">
                        <span className="font-mono font-bold text-stone-800">{ord.id}</span>
                        <span className="text-stone-400">{ord.date}</span>
                      </div>

                      <div className="space-y-1.5">
                        {ord.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="text-stone-700">{it.productName} (x{it.quantity})</span>
                            <span className="font-mono text-stone-900 font-bold">${(it.price * it.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-stone-200/40">
                        <div>
                          <span className="text-xs text-stone-400">Statut de la coopérative :</span>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${
                              ord.status === 'pending' ? 'bg-amber-500 animate-pulse' :
                              ord.status === 'preparing' ? 'bg-blue-500' :
                              ord.status === 'ready' ? 'bg-indigo-500' : 'bg-brand-green-600'
                            }`} />
                            <span className="text-xs font-bold uppercase tracking-wide text-stone-700">
                              {ord.status === 'pending' ? 'Commande Reçue (En attente)' :
                               ord.status === 'preparing' ? 'Emballage en cours par l\'équipe' :
                               ord.status === 'ready' ? 'Prêt pour cueillette au comptoir!' : 'Achetée et Complétée ✓'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-bold">Total Payé</span>
                          <span className="font-mono font-black text-brand-green-700 text-base">${ord.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </motion.div>
      )}

      {/* ======================================================= */}
        </div>
  );
}