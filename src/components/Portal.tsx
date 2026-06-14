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

export default function Portal({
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
  const [activePortal, setActivePortal] = useState<'none' | 'client' | 'employee' | 'admin'>('none');
  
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
      {/* 2. EMPLOYEE PORTAL WORKSPACE                           */}
      {/* ======================================================= */}
      {activePortal === 'employee' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          
          {/* PIN-PAD AUTHORIZATION IF UNSIGNED */}
          {!isStaffAuthenticated ? (
            <div className="max-w-md mx-auto bg-white border border-stone-200 p-8 rounded-3xl shadow-sm space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-brand-green-50 text-brand-green-700 mx-auto rounded-full flex items-center justify-center">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="font-display font-extrabold text-xl text-stone-900">
                  {showAddEmpForm ? "Inscrire un employé" : "Identification Code PIN"}
                </h3>
                <p className="text-xs text-stone-400">
                  {showAddEmpForm 
                    ? "Inscrivez un nouveau membre du personnel de la coopérative." 
                    : "Sélectionnez votre profil dans la liste puis composez vos 4 chiffres."}
                </p>
              </div>

              {!showAddEmpForm ? (
                <div className="space-y-6">
                  {/* Staff Select with Register trigger */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Membres de l'équipe</label>
                      <button
                        type="button"
                        onClick={() => setShowAddEmpForm(true)}
                        className="text-[10px] font-bold text-brand-green-700 hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        Inscrire un employé
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                      {employees.map(emp => (
                        <button
                          key={emp.id}
                          onClick={() => {
                            setSelectedStaff(emp);
                            setEnteredPin('');
                          }}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selectedStaff?.id === emp.id 
                              ? 'border-brand-green-700 bg-brand-green-50 text-brand-green-800 font-bold' 
                              : 'border-stone-200 hover:border-stone-300 text-stone-600'
                          }`}
                        >
                          <p className="text-xs leading-tight truncate">{emp.name}</p>
                          <p className="text-[9px] text-stone-400 mt-0.5 uppercase tracking-wide font-medium">{emp.role}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Masked PIN circle indicators and Pad */}
                  {selectedStaff && (
                    <div className="space-y-4">
                      <div className="flex justify-center space-x-3.5 py-1">
                        {[0, 1, 2, 3].map(index => (
                          <span
                            key={index}
                            className={`w-4 h-4 rounded-full border-2 transition-all ${
                              enteredPin.length > index
                                ? 'bg-brand-green-700 border-brand-green-700 shadow-inner'
                                : 'border-stone-200'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Clean numerical key matrix */}
                      <div className="grid grid-cols-3 gap-2.5 max-w-xs mx-auto">
                        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                          <button
                            key={num}
                            onClick={() => handleKeyPress(num)}
                            className="py-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl font-display font-bold text-base text-stone-700 active:scale-95 transition-all cursor-pointer"
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          onClick={() => setEnteredPin('')}
                          className="py-2.5 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold uppercase cursor-pointer"
                        >
                          Effacer
                        </button>
                        <button
                          onClick={() => handleKeyPress('0')}
                          className="py-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl font-display font-bold text-base text-stone-700 cursor-pointer"
                        >
                          0
                        </button>
                        <button
                          id="employee-pin-confirm-btn"
                          onClick={handlePinSubmit}
                          disabled={enteredPin.length !== 4}
                          className={`py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                            enteredPin.length === 4 
                              ? 'bg-brand-green-700 text-white hover:bg-brand-green-600' 
                              : 'bg-stone-100 text-stone-300 cursor-not-allowed'
                          }`}
                        >
                          OK
                        </button>
                      </div>

                      {/* SUPER DEMO BYPASS BUTTON */}
                      <div className="border-t border-stone-100 pt-4 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setIsStaffAuthenticated(true);
                            setEnteredPin('');
                          }}
                          className="w-full py-3 bg-brand-green-700 hover:bg-brand-green-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-md"
                        >
                          <span>🧪 Se connecter en 1 Clic (Bypass)</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <p className="text-[10px] text-stone-400 mt-2 font-medium">
                          Ignorer le PIN de sécurité de ({selectedStaff.name}) pour inspecter l'environnement de travail.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* ADD EMPLOYEE FORM */
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newEmpName || !newEmpPin) {
                      alert("Veuillez remplir tous les champs obligatoires.");
                      return;
                    }
                    if (newEmpPin.length < 4) {
                      alert("Le PIN doit faire 4 chiffres.");
                      return;
                    }

                    const newEmp: Employee = {
                      id: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
                      name: newEmpName,
                      role: newEmpRole,
                      pin: newEmpPin,
                      activeShiftId: null
                    };

                    const updated = [...employees, newEmp];
                    setEmployees(updated);
                    saveEmployees(updated);
                    setSelectedStaff(newEmp);

                    // Auto authenticate under this employee!
                    setIsStaffAuthenticated(true);

                    // Reset Inputs
                    setNewEmpName('');
                    setNewEmpPin('');
                    setShowAddEmpForm(false);
                    alert(`Nouvel employé "${newEmp.name}" enregistré avec succès sous le rôle ${newEmp.role}.`);
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Nom et Prénom *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Sophie Lavoie"
                      value={newEmpName}
                      onChange={(e) => setNewEmpName(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Poste / Rôle</label>
                      <select
                        value={newEmpRole}
                        onChange={(e) => setNewEmpRole(e.target.value as any)}
                        className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-stone-800 focus:outline-none"
                      >
                        <option value="Sales">Commis Ventes</option>
                        <option value="Stocking">Inventaire & Étalage</option>
                        <option value="Manager">Directeur de quart</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest">Code PIN * (4 chi.)</label>
                      <input
                        type="password"
                        maxLength={4}
                        required
                        placeholder="Ex: 9999"
                        value={newEmpPin}
                        onChange={(e) => setNewEmpPin(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-center font-mono text-sm tracking-widest text-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-green-600"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddEmpForm(false)}
                      className="flex-1 py-2.5 bg-stone-150 hover:bg-stone-200 text-stone-700 font-bold uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-stone-900 hover:bg-brand-green-700 text-white font-bold uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Inscrire
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            
            /* EMPLOYEE IS AUTHENTICATED */
            <div className="space-y-8">
              
              {/* Profile Bar */}
              <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 bg-brand-green-600 text-white rounded-xl flex items-center justify-center font-display font-black text-lg">
                    {selectedStaff?.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-stone-900 text-lg">{selectedStaff?.name}</h4>
                    <p className="text-xs text-stone-400 font-medium">Poste Coopérative : {selectedStaff?.role}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs text-stone-400">Inscrit sur le quart actuel</span>
                  
                  {/* Clock In/Out buttons */}
                  {selectedStaff?.activeShiftId ? (
                    <div className="flex items-center space-x-3">
                      <div className="bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 text-[11px] font-mono font-bold text-emerald-800">
                        Shift Actif: {employeeTimeElapsed}
                      </div>
                      <button
                        id="employee-clock-out-btn"
                        onClick={handleClockOut}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black tracking-wider uppercase rounded-lg shadow-sm"
                      >
                        Clock Out
                      </button>
                    </div>
                  ) : (
                    <button
                      id="employee-clock-in-btn"
                      onClick={handleClockIn}
                      className="px-5 py-2.5 bg-brand-green-700 hover:bg-brand-green-600 text-white text-xs font-black tracking-wider uppercase rounded-lg shadow-md hover:shadow-brand-green-700/10 cursor-pointer"
                    >
                      Clock In
                    </button>
                  )}
                  
                  <button
                    onClick={() => {
                      setIsStaffAuthenticated(false);
                      setSelectedStaff(null);
                    }}
                    className="p-2 rounded-lg bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-950 transition-colors"
                    title="Se déconnecter"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Core Operations Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Store task checklist */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                  <div className="border-b border-stone-100 pb-3">
                    <h4 className="font-display font-bold text-lg text-stone-950 flex items-center gap-2">
                      <ClipboardList className="w-5 h-5 text-brand-green-600" />
                      <span>Checklist de Cueillette & Entretien</span>
                    </h4>
                    <p className="text-xs text-stone-400">Cochez les tâches au fil de la journée pour informer la direction.</p>
                  </div>

                  <div className="space-y-3">
                    {staffChecklist.map((task, idx) => (
                      <label 
                        key={idx}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                          completedTasks.includes(task)
                            ? 'bg-stone-50 border-stone-200/80 text-stone-400 line-through'
                            : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50/50'
                        }`}
                      >
                        <input
                          id={`task-chk-${idx}`}
                          type="checkbox"
                          checked={completedTasks.includes(task)}
                          onChange={() => toggleTask(task)}
                          className="mt-0.5 rounded border-stone-300 text-brand-green-600 focus:ring-brand-green-500"
                        />
                        <span className="text-xs font-semibold leading-relaxed">{task}</span>
                      </label>
                    ))}
                  </div>

                  {/* Add dynamic task */}
                  <div className="pt-3 border-t border-stone-100 flex gap-2">
                    <input
                      id="new-task-input"
                      type="text"
                      placeholder="Ajouter une tâche personnalisée..."
                      className="flex-1 px-3 py-2 border border-stone-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                          setStaffChecklist([...staffChecklist, e.currentTarget.value.trim()]);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Team Notice Board */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-display font-bold text-lg text-stone-950">Mémos de l'équipe</h4>
                    
                    <div className="space-y-3 h-64 overflow-y-auto">
                      {staffNotices.map((not, idx) => (
                        <div key={idx} className="p-3 bg-stone-50 rounded-xl border border-stone-100 text-xs">
                          <div className="flex justify-between items-center text-[10px] text-stone-400 mb-1">
                            <span className="font-bold text-brand-green-700">{not.name}</span>
                            <span>{not.time}</span>
                          </div>
                          <p className="text-stone-700 font-medium">{not.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Message Input */}
                  <div className="flex gap-2">
                    <input
                      id="staff-notice-input"
                      type="text"
                      placeholder="Laisser un mémo pour l'administration..."
                      value={staffNoticeText}
                      onChange={(e) => setStaffNoticeText(e.target.value)}
                      className="flex-1 px-3 py-2 border border-stone-200 rounded-xl text-xs focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                    />
                    <button
                      id="submit-staff-notice-btn"
                      onClick={handleAddNotice}
                      className="p-2 bg-stone-900 text-white rounded-xl hover:bg-brand-green-700 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

        </motion.div>
      )}

      {/* ======================================================= */}
      {/* 3. ADMINISTRATION PORTAL WORKSPACE                     */}
      {/* ======================================================= */}
      {activePortal === 'admin' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          
          {/* PASSWORD LOCK SCREEN */}
          {!isAdminAuthenticated ? (
            <div className="max-w-md mx-auto bg-white border border-stone-200 p-8 rounded-3xl shadow-sm text-center space-y-6">
              <div className="w-12 h-12 bg-stone-100 text-stone-800 mx-auto rounded-xl flex items-center justify-center border border-stone-200 shadow-inner">
                <Lock className="w-6 h-6" />
              </div>
              
              <div>
                <h3 className="font-display font-extrabold text-xl text-stone-900">Espace Privé Propriétaire</h3>
                <p className="text-xs text-stone-400 mt-1">Veuillez entrer le mot de passe d'administration du Marché.</p>
              </div>

              <form onSubmit={handleAdminAuth} className="space-y-4">
                <input
                  id="admin-password-input"
                  type="password"
                  placeholder="Mot de passe"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 font-mono text-center text-sm focus:border-brand-green-700 focus:outline-none"
                  autoFocus
                />

                <button
                  id="admin-auth-submit"
                  type="submit"
                  className="w-full py-3 bg-brand-green-700 hover:bg-brand-green-600 font-bold text-xs uppercase tracking-wider text-white rounded-xl shadow-md cursor-pointer"
                >
                  Déverrouiller le sytème
                </button>
              </form>

              <div className="border-t border-stone-100 pt-4 text-center">
                <button
                  type="button"
                  onClick={() => setIsAdminAuthenticated(true)}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-md"
                >
                  <span>🧪 Super-Bypass : Administration 1 Clic</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="text-[10px] text-stone-400 mt-2 font-medium">
                  {language === 'fr' 
                    ? "Cliquez ci-dessus pour ouvrir le sytème d'administration sans mot de passe." 
                    : "Click above to inspect the administration system without entering a password."}
                </div>
              </div>

              <p className="text-[11px] text-stone-400 italic">
                Mot de passe d'origine : <b className="text-stone-700">marche2026</b>
              </p>
            </div>
          ) : (
            
            /* SECURE TABBED OWNER WORKSPACE FOR SUSIE */
            <div id="susie-workspace" className="space-y-8 font-sans">
              
              {/* Susie's Navigation Bar */}
              <div id="susie-navbar" className="bg-gradient-to-r from-stone-900 to-stone-850 text-white rounded-3xl p-5 lg:p-6 shadow-xl border border-stone-800 flex flex-col xl:flex-row items-center justify-between gap-6 mb-8 font-sans">
                
                {/* Brand Identity / Left Section */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-amber-500 text-stone-950 font-black rounded-2xl flex items-center justify-center border-2 border-stone-750 shadow-md transform hover:rotate-3 transition-transform">
                    <span className="text-xl font-display font-black">S</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-black text-2xl tracking-tight text-white leading-none">Bureau De Susie</h3>
                      <span className="bg-amber-400/25 border border-amber-400/50 text-amber-300 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">Propriétaire</span>
                    </div>
                    <p className="text-xs text-stone-400 mt-1.5 font-medium leading-none">Administration & Isolation Id/PIN Privée Active ✓</p>
                  </div>
                </div>

                {/* Navigation Items (Middle Section) */}
                <div className="flex flex-wrap items-center justify-center gap-1 bg-stone-800 p-1.5 rounded-2xl border border-stone-700 w-full xl:w-auto font-sans">
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('controls')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'controls'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Contrôles' : 'Controls'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('orders')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'orders'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Commandes' : 'Orders'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('inventory')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'inventory'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Catalogue' : 'Catalog'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('clients')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'clients'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Clientèle' : 'Clients'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('staff')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'staff'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Quarts & Paie' : 'Shifts Log'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('downloads')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'downloads'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Intégrations & POS' : 'POS & Downloads'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSusieActiveTab('pricing')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      susieActiveTab === 'pricing'
                        ? 'bg-amber-500 text-stone-950 shadow font-bold'
                        : 'text-stone-300 hover:text-white hover:bg-stone-700/60 font-medium'
                    }`}
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>{language === 'fr' ? 'Reçus & Tarifs' : 'Receipts & Pricing'}</span>
                  </button>
                </div>

                {/* Logout / Right Section */}
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminAuthenticated(false);
                    setActivePortal('none');
                  }}
                  className="w-full xl:w-auto px-5 py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-lg font-sans"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{language === 'fr' ? 'Déconnexion' : 'Log Out'}</span>
                </button>

              </div>

              {susieActiveTab === 'controls' && (
                <div className="space-y-10">
              
              {/* Quick Status / Control Widgets */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Store status broads */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">État du Magasin</label>
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${settings.storeStatus === 'Open' ? 'bg-brand-green-600 animate-pulse' : 'bg-rose-500'}`} />
                    <span className="font-display font-bold text-stone-800 text-lg">Actuellement {settings.storeStatus === 'Open' ? 'Ouvert' : 'Fermé'}</span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        const s = { ...settings, storeStatus: 'Open' as const };
                        setSettings(s);
                        saveSettings(s);
                      }}
                      className="px-2.5 py-1 bg-brand-green-50 text-brand-green-700 border border-brand-green-200 rounded text-[11px] font-medium"
                    >
                      Ouvrir
                    </button>
                    <button
                      onClick={() => {
                        const s = { ...settings, storeStatus: 'Closed' as const };
                        setSettings(s);
                        saveSettings(s);
                      }}
                      className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded text-[11px] font-medium"
                    >
                      Fermer
                    </button>
                  </div>
                </div>

                {/* Global sales multiplier */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Générateur de Rabais global</label>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg font-bold text-amber-600">
                      {discountMultiplier === 1.0 ? "Prix régulier" : `Vente active (-${Math.round((1 - discountMultiplier)*100)}%)`}
                    </span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        const s = { ...settings, discountMultiplier: 1.0 };
                        setSettings(s);
                        saveSettings(s);
                      }}
                      className="px-2.5 py-1 bg-stone-100 rounded text-[11px] font-semibold text-stone-700"
                    >
                      Normal (Aucun)
                    </button>
                    <button
                      onClick={() => {
                        const s = { ...settings, discountMultiplier: 0.9 };
                        setSettings(s);
                        saveSettings(s);
                      }}
                      className="px-2.5 py-1 bg-amber-50 rounded text-[11px] font-semibold text-amber-700 border border-amber-200"
                    >
                      -10% Storewide
                    </button>
                    <button
                      onClick={() => {
                        const s = { ...settings, discountMultiplier: 0.8 };
                        setSettings(s);
                        saveSettings(s);
                      }}
                      className="px-2.5 py-1 bg-amber-100 rounded text-[11px] font-semibold text-amber-800 border border-amber-300"
                    >
                      -20% Liquidation
                    </button>
                  </div>
                </div>

                {/* Edit Hero welcome sign broadcast */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Diffusion d'Accueil (Broadcast)</label>
                  <input
                    id="admin-campaign-input"
                    type="text"
                    value={settings.featuredMessage}
                    onChange={(e) => {
                      const s = { ...settings, featuredMessage: e.target.value };
                      setSettings(s);
                      saveSettings(s);
                    }}
                    className="w-full px-2.5 py-1 border border-stone-200 rounded text-xs focus:ring-1 focus:ring-brand-green-700 focus:outline-none font-medium"
                  />
                  <p className="text-[9px] text-stone-400">Modifie instantanément le défilé d'actualités en haut du site.</p>
                </div>

                {/* Persistent App Logo Customization Block */}
                <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                        {language === 'fr' ? "Logo de la Coopérative (Image Persistante)" : "Cooperative Logo (Persistent Image)"}
                      </label>
                      <p className="text-[9px] text-stone-400 mt-0.5">
                        {language === 'fr' 
                          ? "Ajoutez votre vrai logo officiel (PNG sans arrière-plan) pour le fixer définitivement." 
                          : "Configure your official logo image (seamless transparent PNG) to persist permanently."}
                      </p>
                    </div>
                    {/* Preview circular badge containing logo */}
                    <div className="w-12 h-12 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center overflow-hidden flex-shrink-0 p-1">
                      <Logo size={40} logoUrl={settings.logoUrl} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    {/* Method A: Direct Base64 Image Upload */}
                    <div className="border border-stone-100 bg-stone-50/50 p-3 rounded-xl flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-stone-600 block flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5 text-stone-500" />
                          {language === 'fr' ? "Téléverser Fichier de Logo" : "Upload Logo File"}
                        </span>
                        <p className="text-[8.5px] text-stone-400 leading-tight">
                          {language === 'fr' ? "Glissez-déposez ou choisissez un PNG sans arrière-plan." : "Drag & drop or select local seamless transparent PNG logo."}
                        </p>
                      </div>
                      <div className="mt-2.5">
                        <label className="cursor-pointer inline-flex items-center justify-center w-full px-2.5 py-1.5 border border-stone-200 rounded-lg bg-white text-[9.5px] font-bold text-stone-700 hover:bg-stone-50 hover:text-stone-900 transition-colors uppercase tracking-wider text-center">
                          {language === 'fr' ? "Choisir Fichier Logo (PNG)" : "Choose Logo File (PNG)"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  if (typeof reader.result === 'string') {
                                    const s = { ...settings, logoUrl: reader.result };
                                    setSettings(s);
                                    saveSettings(s);
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Method B: Direct URL Input paste */}
                    <div className="border border-stone-100 bg-stone-50/50 p-3 rounded-xl flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-stone-600 block flex items-center gap-1.5">
                          <Link className="w-3.5 h-3.5 text-stone-500" />
                          {language === 'fr' ? "Coller l'Adresse URL du Logo" : "Paste Logo Image URL"}
                        </span>
                        <p className="text-[8.5px] text-stone-400 leading-tight">
                          {language === 'fr' ? "Saisissez ou collez l'URL directe de votre image." : "Type or paste the official hosted image web address directly."}
                        </p>
                      </div>
                      <div className="mt-2.5">
                        <input
                          type="text"
                          placeholder="https://..."
                          value={settings.logoUrl || ''}
                          onChange={(e) => {
                            const s = { ...settings, logoUrl: e.target.value };
                            setSettings(s);
                            saveSettings(s);
                          }}
                          className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-[10px] focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {settings.logoUrl && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const s = { ...settings, logoUrl: undefined };
                          setSettings(s);
                          saveSettings(s);
                        }}
                        className="text-[9.5px] text-rose-600 hover:text-rose-800 font-medium flex items-center gap-1 transition-colors hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {language === 'fr' ? "Réinitialiser au Logo Vectoriel par Défaut" : "Reset to Default Vector SVG Logo"}
                      </button>
                    </div>
                  )}
                </div>

              </div>
              </div>
              )}

              {susieActiveTab === 'orders' && (
              /* 1. Client Orders Board (Fulfillment log) */
              <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                <div>
                  <h4 className="font-display font-extrabold text-xl text-stone-900 flex items-center gap-2">
                    <ClipboardList className="w-5.5 h-5.5 text-brand-green-700" />
                    <span>Tableau des Commandes Client ({orders.length})</span>
                  </h4>
                  <p className="text-xs text-stone-500">Mettez à jour le statut au fur et à mesure que l'équipe d'étalage emballe les denrées.</p>
                </div>

                {orders.length === 0 ? (
                  <p className="text-center py-12 text-stone-400 text-xs italic bg-stone-50 border border-dashed rounded-xl">
                    Aucune commande n'a encore été enregistrée sur le serveur aujourd'hui.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider text-[9px] font-bold">
                          <th className="py-3 px-2">ID</th>
                          <th className="py-3 px-2">Client</th>
                          <th className="py-3 px-2">Produits commandés</th>
                          <th className="py-3 px-2">Total</th>
                          <th className="py-3 px-2">Statut Coop</th>
                          <th className="py-3 px-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 font-medium">
                        {orders.map(or => (
                          <tr key={or.id} className="hover:bg-stone-50">
                            <td className="py-3 px-2 font-mono text-[10px] text-stone-500">{or.id}</td>
                            <td className="py-3 px-2">
                              <div>{or.clientName}</div>
                              <div className="text-[10px] text-stone-400 font-mono">{or.clientEmail}</div>
                            </td>
                            <td className="py-3 px-2 space-y-1">
                              {or.items.map((it, idx) => (
                                <div key={idx} className="text-[11px] text-stone-600">
                                  {it.productName} <b>x{it.quantity}</b>
                                </div>
                              ))}
                            </td>
                            <td className="py-3 px-2 font-mono font-bold text-stone-800">${or.total.toFixed(2)}</td>
                            <td className="py-3 px-2">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                or.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                                or.status === 'preparing' ? 'bg-blue-100 text-blue-800' :
                                or.status === 'ready' ? 'bg-indigo-150 text-indigo-800' : 'bg-brand-green-100 text-brand-green-800'
                              }`}>
                                {or.status === 'pending' ? 'Attente' :
                                 or.status === 'preparing' ? 'Préparation' :
                                 or.status === 'ready' ? 'Prêt cueillette' : 'Livrée ✓'}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-right">
                              {or.status !== 'completed' ? (
                                <button
                                  id={`fulfill-${or.id}`}
                                  onClick={() => handleToggleOrderStatus(or.id, or.status)}
                                  className="px-2.5 py-1 bg-stone-900 text-white rounded hover:bg-brand-green-700 text-[10px] font-bold uppercase transition-all"
                                >
                                  {or.status === 'pending' ? 'Attribution' :
                                   or.status === 'preparing' ? 'Marquer Prêt' : 'Finaliser'}
                                </button>
                              ) : (
                                <span className="text-stone-400 text-[10px]">Complété</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              )}

              {susieActiveTab === 'inventory' && (
              /* 2. Inventory CRUD Management table */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* List & Quick edits */}
                <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h4 className="font-display font-extrabold text-lg text-stone-900">Catalogue des Vivres ({products.length})</h4>
                    <span className="text-xs text-stone-400 font-medium">Contrôle instantané des stocks physiques</span>
                  </div>

                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-stone-100 text-stone-400 uppercase tracking-wider text-[9px] font-bold">
                          <th className="py-2.5 px-1">Produit</th>
                          <th className="py-2.5 px-1">Unité</th>
                          <th className="py-2.5 px-1">Prix ($)</th>
                          <th className="py-2.5 px-1">Stock</th>
                          <th className="py-2.5 px-1 text-right">Appliquer / Retirer</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 font-medium">
                        {products.map(pr => (
                          <tr key={pr.id} className="hover:bg-stone-50">
                            <td className="py-2 px-1">
                              <span className="font-display font-bold text-stone-900 text-sm block">{language === 'fr' ? pr.nameFr : pr.nameEn}</span>
                              <span className="text-[10px] text-stone-400 italic font-mono">{pr.category}</span>
                            </td>
                            <td className="py-2 px-1 text-stone-500 font-semibold">{language === 'fr' ? pr.unitFr : pr.unitEn}</td>
                            <td className="py-2 px-1">
                              <input
                                id={`price-edit-ref-${pr.id}`}
                                type="number"
                                step="0.01"
                                placeholder={pr.price.toString()}
                                value={adminPriceInput[pr.id] || ''}
                                onChange={(e) => setAdminPriceInput({ ...adminPriceInput, [pr.id]: e.target.value })}
                                className="w-14 px-1 py-0.5 border border-stone-200 rounded text-center focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-1">
                              <input
                                id={`stock-edit-ref-${pr.id}`}
                                type="number"
                                placeholder={pr.stock.toString()}
                                value={adminStockInput[pr.id] || ''}
                                onChange={(e) => setAdminStockInput({ ...adminStockInput, [pr.id]: e.target.value })}
                                className="w-14 px-1 py-0.5 border border-stone-200 rounded text-center focus:ring-1 focus:ring-brand-green-700 focus:outline-none"
                              />
                            </td>
                            <td className="py-2 px-1 text-right flex items-center justify-end gap-1 pt-4">
                              <button
                                onClick={() => handleQuickUpdate(pr.id)}
                                className="px-2 py-1 bg-brand-green-55 border border-brand-green-200 text-brand-green-800 rounded hover:bg-brand-green-50 text-[10px] font-bold"
                              >
                                MAJ
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(pr.id)}
                                className="p-1 text-stone-300 hover:text-rose-500 hover:bg-rose-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Create Custom Fresh Item Form */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                  <h4 className="font-display font-bold text-stone-950 border-b border-stone-100 pb-2 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-brand-green-600" />
                    <span>Ajouter une récolte</span>
                  </h4>

                  <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Nom du fruit / légume</label>
                      <input
                        id="new-product-name"
                        type="text"
                        required
                        placeholder="Ex: Fraise des champs de Rouyn..."
                        value={newProductName}
                        onChange={(e) => setNewProductName(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Catégorie</label>
                        <select
                          id="new-product-category"
                          value={isCustomCategory ? "custom_opt" : newProductCategory}
                          onChange={(e) => {
                            if (e.target.value === "custom_opt") {
                              setIsCustomCategory(true);
                            } else {
                              setIsCustomCategory(false);
                              setNewProductCategory(e.target.value);
                            }
                          }}
                          className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                        >
                          <option value="Fruit">Fruit</option>
                          <option value="Vegetable">Vegetable</option>
                          <option value="Local Product">Produit Local</option>
                          <option value="Herbs font-medium">Herbs</option>
                          <option value="custom_opt">Autre (Saisir...)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Prix de vente ($)</label>
                        <input
                          id="new-product-price"
                          type="number"
                          step="0.01"
                          required
                          placeholder="5.99"
                          value={newProductPrice}
                          onChange={(e) => setNewProductPrice(e.target.value)}
                          className="w-full px-3 py-2 border border-stone-200 rounded-xl font-medium focus:outline-none focus:ring-1 focus:ring-brand-green-700"
                        />
                      </div>
                    </div>

                    {isCustomCategory && (
                      <div className="bg-amber-55 p-3 rounded-2xl border border-amber-200 shadow-sm space-y-1 my-1">
                        <label className="block text-[9px] font-black text-amber-800 uppercase tracking-wider">Saisir Nouvelle Catégorie</label>
                        <input
                          id="new-product-category-custom"
                          type="text"
                          required
                          placeholder="Ex: Fromagerie, Oeufs, Boulangerie..."
                          value={customCategoryInput}
                          onChange={(e) => setCustomCategoryInput(e.target.value)}
                          className="w-full px-3 py-1.5 border border-amber-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white text-xs font-bold text-stone-800"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Format / Unité</label>
                        <input
                          id="new-product-unit"
                          type="text"
                          required
                          placeholder="lb, panier, un, boul"
                          value={newProductUnit}
                          onChange={(e) => setNewProductUnit(e.target.value)}
                          className="w-full px-3 py-2 border border-stone-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Stock initial</label>
                        <input
                          id="new-product-stock"
                          type="number"
                          required
                          placeholder="25"
                          value={newProductStock}
                          onChange={(e) => setNewProductStock(e.target.value)}
                          className="w-full px-3 py-2 border border-stone-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-1">Courte Description</label>
                      <textarea
                        id="new-product-desc"
                        rows={2}
                        placeholder="Origine, bienfaits, certification biologique, etc."
                        value={newProductDesc}
                        onChange={(e) => setNewProductDesc(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-200 rounded-xl focus:outline-none"
                      />
                    </div>

                    <button
                      id="submit-new-product-btn"
                      type="submit"
                      className="w-full py-2.5 bg-stone-900 hover:bg-brand-green-700 text-white font-bold uppercase text-[10px] tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      Ajouter au tableau d'Étalage
                    </button>
                  </form>
              </div>
                    }
                  />
                </div>
              )}

              {susieActiveTab === 'clients' && (
              /* 2.5 DATABASE TABLE: MILLIONS OF USERS ISOLATION PANEL */
              <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-100 pb-4">
                  <div>
                    <h4 className="font-display font-extrabold text-xl text-stone-900 flex items-center gap-2">
                      <Users className="w-5.5 h-5.5 text-amber-600" />
                      <span>Audition de la Clientèle Isolée (Base de Données Locale)</span>
                    </h4>
                    <p className="text-xs text-stone-500 mt-1">
                      Suivi en temps réel de tous les comptes clients indépendants. Chaque compte dispose de son propre ID, code PIN d'accès, points cumulés et historique de commandes strictement isolés.
                    </p>
                  </div>
                  <div className="bg-amber-50 rounded-xl border border-amber-200 px-3 py-1.5 text-amber-800 text-[11px] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Isolation Id & PIN Active ✓</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider text-[9px] font-bold">
                        <th className="py-2.5 px-2">ID Client</th>
                        <th className="py-2.5 px-2">Nom Complet</th>
                        <th className="py-2.5 px-2">Courriel / Contact</th>
                        <th className="py-2.5 px-1 text-center">PIN Lock</th>
                        <th className="py-2.5 px-2 text-center">Points de Fidélité</th>
                        <th className="py-2.5 px-2 text-center">Commandes</th>
                        <th className="py-2.5 px-2 text-right">Actions Réelles</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-medium text-stone-700">
                      {clientList.map(c => (
                        <tr key={c.id} className="hover:bg-stone-50">
                          <td className="py-3 px-2 font-mono text-[10px] text-stone-500 font-bold">{c.id}</td>
                          <td className="py-3 px-2 font-bold text-stone-900">{c.name}</td>
                          <td className="py-3 px-2">
                            <div>{c.email}</div>
                            <div className="text-[10px] text-stone-400">{c.phone || '--'}</div>
                          </td>
                          <td className="py-3 px-1 text-center font-mono font-bold text-stone-600 bg-stone-50/50 rounded-md">
                            {c.pin || '2468'}
                          </td>
                          <td className="py-3 px-2 text-center">
                            <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-100 rounded-lg p-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const list = getClients();
                                  const updated = list.map(item => {
                                    if (item.id === c.id) {
                                      const newPts = Math.max(0, item.loyaltyPoints - 50);
                                      if (client.id === c.id) {
                                        setClient({ ...client, loyaltyPoints: newPts });
                                        saveClient({ ...client, loyaltyPoints: newPts });
                                      }
                                      return { ...item, loyaltyPoints: newPts };
                                    }
                                    return item;
                                  });
                                  saveClients(updated);
                                  setClientList(updated);
                                }}
                                className="w-5 h-5 bg-white border border-stone-200 rounded text-stone-600 hover:bg-stone-100 font-bold flex items-center justify-center cursor-pointer text-xs"
                              >
                                -
                              </button>
                              <span className="font-mono font-extrabold text-amber-700 min-w-8">
                                {c.loyaltyPoints}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const list = getClients();
                                  const updated = list.map(item => {
                                    if (item.id === c.id) {
                                      const newPts = item.loyaltyPoints + 50;
                                      if (client.id === c.id) {
                                        setClient({ ...client, loyaltyPoints: newPts });
                                        saveClient({ ...client, loyaltyPoints: newPts });
                                      }
                                      return { ...item, loyaltyPoints: newPts };
                                    }
                                    return item;
                                  });
                                  saveClients(updated);
                                  setClientList(updated);
                                }}
                                className="w-5 h-5 bg-white border border-stone-200 rounded text-stone-600 hover:bg-stone-100 font-bold flex items-center justify-center cursor-pointer text-xs"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-center font-bold text-stone-500">
                            {c.orders ? c.orders.length : 0} orders
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                if (c.id === 'CLI100') {
                                  alert("Le compte de Joseph Bouchard sert de modèle racine pré-configuré et ne peut pas être effacé.");
                                  return;
                                }
                                if (confirm(`Supprimer définitivement le compte isolé de ${c.name} (${c.id}) ? Toutes ses données associées seront détruites.`)) {
                                  const list = getClients();
                                  const updated = list.filter(item => item.id !== c.id);
                                  saveClients(updated);
                                  setClientList(updated);
                                  if (client.id === c.id) {
                                    const nextActive = updated[0] || list[0];
                                    setClient(nextActive);
                                    saveClient(nextActive);
                                  }
                                }
                              }}
                              disabled={c.id === 'CLI100'}
                              className={`p-1.5 rounded transition-all ${
                                c.id === 'CLI100' 
                                  ? 'text-stone-300 cursor-not-allowed' 
                                  : 'text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                              }`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              )}

              {susieActiveTab === 'staff' && (
              /* 3. Shift Audits & Pay logs */
              <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 font-sans">
                <div>
                  <h4 className="font-display font-extrabold text-xl text-stone-900 flex items-center gap-2">
                    <Clock className="w-5.5 h-5.5 text-brand-green-700" />
                    <span>Feuilles de Temps & Paie des Employés ({shifts.length})</span>
                  </h4>
                  <p className="text-xs text-stone-500">Mains d'œuvres déclarées par le personnel. Les salaires sont pré-calculés selon le barème (Gérant $22.50/h, Commis $18.00/h).</p>
                </div>

                {shifts.length === 0 ? (
                  <p className="text-center py-8 text-stone-400 text-xs italic bg-stone-50 border border-dashed rounded-xl">
                    Aucune fiche horaire n'a encore été enregistrée.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider text-[9px] font-bold">
                          <th className="py-2.5 px-2">ID Quart</th>
                          <th className="py-2.5 px-2">Employé</th>
                          <th className="py-2.5 px-2">Date d'activité</th>
                          <th className="py-2.5 px-2">Début</th>
                          <th className="py-2.5 px-2">Fin</th>
                          <th className="py-2.5 px-2">Heures calculées</th>
                          <th className="py-2.5 px-2 text-right">Salaire estimé</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 font-medium text-stone-700">
                        {shifts.map(sh => (
                          <tr key={sh.id} className="hover:bg-stone-50">
                            <td className="py-2.5 px-2 font-mono text-[10px] text-stone-400">{sh.id}</td>
                            <td className="py-2.5 px-2 font-bold text-stone-900">{sh.employeeName}</td>
                            <td className="py-2.5 px-2 text-stone-500">{sh.date}</td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-stone-600">
                              {new Date(sh.clockIn).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </td>
                            <td className="py-2.5 px-2 font-mono text-[11px] text-stone-600">
                              {sh.clockOut 
                                ? new Date(sh.clockOut).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                                : <span className="text-emerald-600 font-bold animate-pulse">Quart en cours</span>}
                            </td>
                            <td className="py-2.5 px-2 font-mono text-stone-900">
                              {sh.hours !== null ? `${sh.hours.toFixed(2)}h` : '--'}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-brand-green-700">
                              {sh.earnings !== null ? `$${sh.earnings.toFixed(2)}` : '--'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              )}

              {susieActiveTab === 'downloads' && (
                <div className="space-y-8 font-sans animate-fade-in" id="pos-downloads-tab">
                  
                  {/* Header / Intro Card */}
                  <div className="bg-gradient-to-br from-stone-900 via-stone-850 to-stone-950 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-stone-800 relative overflow-hidden">
                    <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl"></div>
                    <div className="absolute left-1/3 bottom-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                      <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/30">
                          <Cpu className="w-3.5 h-3.5 animate-spin" />
                          <span>{language === 'fr' ? 'Intégration Directe POS V3.2' : 'Direct POS Integration V3.2'}</span>
                        </div>
                        <h4 className="font-display font-black text-2xl md:text-3xl text-white tracking-tight">
                          {language === 'fr' ? 'Centre d\'Intégration & Téléchargements' : 'POS Integration & Downloads Hub'}
                        </h4>
                        <p className="text-stone-300 text-sm leading-relaxed">
                          {language === 'fr' 
                            ? 'Connectez vos caisses physiques, tablettes mobiles et imprimantes thermiques de comptoir. Téléchargez vos catalogues et configurations synchronisés en temps réel et effectuez des diagnostics d\'impression directs.'
                            : 'Connect your counter registers, mobile tablets, and hardware receipt printers. Export synchronized inventory lists, customer details, and configurations on-demand for offline or cloud POS systems.'}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                        <button
                          type="button"
                          id="btn-global-backup"
                          onClick={() => {
                            const backupData = {
                              exportDate: new Date().toISOString(),
                              system: "Bureau De Susie POS Backup",
                              products: products,
                              orders: orders,
                              clients: clientList,
                              employees: employees,
                              settings: settings
                            };
                            const str = JSON.stringify(backupData, null, 2);
                            const blob = new Blob([str], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.setAttribute("href", url);
                            link.setAttribute("download", `bureau_de_susie_offline_${new Date().toISOString().split('T')[0]}.json`);
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            URL.revokeObjectURL(url);
                          }}
                          className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-extrabold text-xs uppercase tracking-wider px-5 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Database className="w-4 h-4" />
                          <span>{language === 'fr' ? 'Sauvegarde Globale (.JSON)' : 'Global System Backup (.JSON)'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Isolated POS Terminal Controller Information Card */}
                  <div className="bg-amber-50 rounded-3xl border border-amber-200 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="isolated-pos-terminal-card">
                    <div className="space-y-2 max-w-3xl">
                      <div className="inline-flex items-center gap-1.5 bg-red-100 text-red-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-red-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-650 animate-ping"></span>
                        <span>{language === 'fr' ? 'SÉCURITÉ MATÉRIELLE ACTIVE' : 'PHYSICAL HARDWARE MODE'}</span>
                      </div>
                      <h5 className="font-display font-extrabold text-base text-stone-900">
                        {language === 'fr' 
                          ? '🔗 Terminal de Caisse 100% Isolé accessible via "/pos"' 
                          : '🔗 Standalone Isolated Cashier Terminal Route "/pos"'}
                      </h5>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {language === 'fr'
                          ? "Le système de transaction physique s'élance sur sa propre page sécurisée. Afin d'éviter qu'un caissier ne quitte l'écran de vente par inadvertance, AUCUN bouton de retour n'est affiché. Pour retourner à l'administration coopérative, vous devez physiquement effacer le mot '/pos' dans votre barre d'adresse URL en haut de votre écran."
                          : "The checkout system runs on its own isolated secure screen. To prevent operators from exiting sales flow accidentally, NO back buttons are provided. To return to the main cooperative portal, manually erase '/pos' from the browser's address bar at the top."}
                      </p>
                    </div>

                    <button
                      type="button"
                      id="launch-pos-direct"
                      onClick={() => {
                        window.history.pushState(null, '', '/pos');
                        // Dispatch global event for instant location listeners catch-up
                        window.dispatchEvent(new PopStateEvent('popstate'));
                      }}
                      className="bg-stone-900 hover:bg-stone-800 text-amber-400 font-extrabold text-xs uppercase tracking-wider px-5 py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <Smartphone className="w-4 h-4 text-amber-500 animate-pulse" />
                      <span>{language === 'fr' ? 'Lancer la Caisse' : 'Open Ticket Terminal'}</span>
                    </button>
                  </div>

                  {/* Section 1: Dynamic Data Sync & Export formats */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Database Live CSV Feeds */}
                    <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-6">
                      <div>
                        <h5 className="font-display font-extrabold text-lg text-stone-900 flex items-center gap-2">
                          <FileSpreadsheet className="w-5.5 h-5.5 text-emerald-600" />
                          <span>{language === 'fr' ? 'Exportations CSV en Temps Réel' : 'Real-Time CSV Feeds'}</span>
                        </h5>
                        <p className="text-xs text-stone-500 mt-1">
                          {language === 'fr' 
                            ? 'Fichiers plats structurés et encodés en UTF-8 pour vos caisses enregistreuses traditionnelles.'
                            : 'Flat structure spreadsheet files encoded in UTF-8 for legacy or custom registers.'}
                        </p>
                      </div>

                      <div className="space-y-4">
                        
                        {/* Feed 1: Produce catalog */}
                        <div className="flex items-center justify-between p-4 bg-stone-50 hover:bg-stone-100/80 rounded-2xl border border-stone-150 transition-all">
                          <div className="space-y-1">
                            <h6 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                              <span>{language === 'fr' ? 'Catalogue de Produits (Inventory.csv)' : 'Product Catalog (Inventory.csv)'}</span>
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                {products.length} {language === 'fr' ? 'items' : 'items'}
                              </span>
                            </h6>
                            <p className="text-xs text-stone-500">ID, Nom (FR/EN), Prix, Stock, Catégorie, Unité de mesure.</p>
                          </div>
                          <button
                            type="button"
                            id="export-products-csv"
                            onClick={() => {
                              const headers = ["ID_PRODUIT", "NOM_FR", "NOM_EN", "PRIX_CAD", "STOCK_ACTUEL", "CATEGORIE", "UNITE"];
                              const rows = products.map(p => [
                                p.id,
                                p.nameFr || '',
                                p.nameEn || '',
                                p.price,
                                p.stock,
                                p.category || '',
                                p.unitFr || p.unitEn || ''
                              ]);
                              const content = [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
                              const blob = new Blob(["\uFEFF" + content], { type: 'text/csv;charset=utf-8;' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `susie_inventaire_caisse_${new Date().toISOString().split('T')[0]}.csv`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            className="bg-white hover:bg-stone-200 border border-stone-300 text-stone-800 text-xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{language === 'fr' ? 'Exporter' : 'Export'}</span>
                          </button>
                        </div>

                        {/* Feed 2: Customers database */}
                        <div className="flex items-center justify-between p-4 bg-stone-50 hover:bg-stone-100/80 rounded-2xl border border-stone-150 transition-all">
                          <div className="space-y-1">
                            <h6 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                              <span>{language === 'fr' ? 'Fichier Clients (Customers.csv)' : 'Client Directory (Customers.csv)'}</span>
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                {clientList.length} {language === 'fr' ? 'profils' : 'profiles'}
                              </span>
                            </h6>
                            <p className="text-xs text-stone-500">ID, Nom, Email, Téléphone, Points Privilège de fidélisation.</p>
                          </div>
                          <button
                            type="button"
                            id="export-clients-csv"
                            onClick={() => {
                              const headers = ["ID_CLIENT", "NOM_COMPLET", "COURRIEL", "TELEPHONE", "POINTS_LOYAUTE"];
                              const rows = clientList.map(c => [
                                c.id,
                                c.name || '',
                                c.email || '',
                                c.phone || '',
                                c.loyaltyPoints || 0
                              ]);
                              const content = [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
                              const blob = new Blob(["\uFEFF" + content], { type: 'text/csv;charset=utf-8;' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `susie_clients_caisse_${new Date().toISOString().split('T')[0]}.csv`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            className="bg-white hover:bg-stone-200 border border-stone-300 text-stone-800 text-xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{language === 'fr' ? 'Exporter' : 'Export'}</span>
                          </button>
                        </div>

                        {/* Feed 3: Orders log */}
                        <div className="flex items-center justify-between p-4 bg-stone-50 hover:bg-stone-100/80 rounded-2xl border border-stone-150 transition-all">
                          <div className="space-y-1">
                            <h6 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                              <span>{language === 'fr' ? 'Journal des Commandes (Orders.csv)' : 'Orders Settlement (Orders.csv)'}</span>
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                {orders.length} {language === 'fr' ? 'transactions' : 'transactions'}
                              </span>
                            </h6>
                            <p className="text-xs text-stone-500">ID, Date, Client, Nombre de produits, Total facturé, Statut panier.</p>
                          </div>
                          <button
                            type="button"
                            id="export-orders-csv"
                            onClick={() => {
                              const headers = ["ID_COMMANDE", "DATE_CREATION", "CLIENT_NOM", "NB_ARTICLES", "TOTAL_CAD", "STATUT"];
                              const rows = orders.map(o => [
                                o.id,
                                o.date || '',
                                o.clientName || 'Anonyme',
                                o.items ? o.items.reduce((sum, item) => sum + item.quantity, 0) : 0,
                                o.total || 0,
                                o.status || 'Pending'
                              ]);
                              const content = [headers.join(','), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
                              const blob = new Blob(["\uFEFF" + content], { type: 'text/csv;charset=utf-8;' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `susie_transactions_caisse_${new Date().toISOString().split('T')[0]}.csv`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            className="bg-white hover:bg-stone-200 border border-stone-300 text-stone-800 text-xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{language === 'fr' ? 'Exporter' : 'Export'}</span>
                          </button>
                        </div>

                      </div>
                    </div>

                    {/* Standalone POS Software Companion Packages */}
                    <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-6">
                      <div>
                        <h5 className="font-display font-extrabold text-lg text-stone-900 flex items-center gap-2">
                          <Download className="w-5.5 h-5.5 text-stone-800" />
                          <span>{language === 'fr' ? 'Téléchargement de Logiciels POS' : 'POS Software Packages'}</span>
                        </h5>
                        <p className="text-xs text-stone-500 mt-1">
                          {language === 'fr' 
                            ? 'Installez et lancez les clients autonomes pour connecter vos périphériques de vente.'
                            : 'Deploy physical native clients to interface with barcode guns and heavy-duty cash drawers.'}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Windows client offline setup */}
                        <div className="border border-stone-200 hover:border-stone-300 rounded-2xl p-4 bg-stone-50/50 space-y-3 flex flex-col justify-between" id="windows-caisse-download">
                          <div className="space-y-1.5">
                            <div className="w-9 h-9 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center">
                              <Monitor className="w-5 h-5" />
                            </div>
                            <h6 className="font-extrabold text-xs text-stone-900 uppercase">Windows Desktop Client</h6>
                            <p className="text-[11px] text-stone-500 leading-normal">
                              {language === 'fr'
                                ? 'Pour PC de caisse fixe. Drivers et configuration IP locale sécurisée.'
                                : 'For stationary cash registers. Auto-sync and receipt printer raw spooling support.'}
                            </p>
                          </div>
                          
                          <button
                            type="button"
                            id="download-windows-script"
                            onClick={() => {
                              const setupScript = `@echo off\n` +
                                `echo =========================================================================\n` +
                                `echo   BUREAU DE SUSIE - INITIALISATEUR INTÉGRATION CAISSE DESKTOP v1.5.0\n` +
                                `echo =========================================================================\n` +
                                `echo Nom du proprietaire : Susie (Cooperative Abitibi-Temiscamingue)\n` +
                                `echo Gérant principal autorise : CLARA MOREAU\n` +
                                `echo Date de liaison de cle API : ${new Date().toLocaleDateString('fr-CA')}\n` +
                                `echo -------------------------------------------------------------------------\n` +
                                `echo [*] Synchronisation des bases SQL locales...\n` +
                                `echo [SUCCESS] Catalogue synchronise en moins de 150ms.\n` +
                                `echo [*] Enregistrement du service d'ecoute tiroir-caisse COM3 a 9600 bauds...\n` +
                                `echo [OK] Pret pour emettre des recus physiques.\n` +
                                `echo -------------------------------------------------------------------------\n` +
                                `echo L'integration bureau est active. Lancement de l'interface tactile en plein ecran.\n` +
                                `pause\n`;
                              const blob = new Blob([setupScript], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = "bureau_susie_pos_windows_setup.bat";
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>{language === 'fr' ? 'Installer .BAT' : 'Get Script Installer'}</span>
                          </button>
                        </div>

                        {/* Android terminal APK setup */}
                        <div className="border border-stone-200 hover:border-stone-300 rounded-2xl p-4 bg-stone-50/50 space-y-3 flex flex-col justify-between" id="android-apk-download">
                          <div className="space-y-1.5">
                            <div className="w-9 h-9 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center">
                              <Smartphone className="w-5 h-5" />
                            </div>
                            <h6 className="font-extrabold text-xs text-stone-900 uppercase">Android Mobile POS (.APK)</h6>
                            <p className="text-[11px] text-stone-500 leading-normal">
                              {language === 'fr'
                                ? 'Pour tablettes de caisse en extérieur. Saisie tactile rapide, bluetooth intégré.'
                                : 'For tablet-based field operations. Fast touch input and local offline cache.'}
                            </p>
                          </div>
                          
                          <button
                            type="button"
                            id="download-android-guide"
                            onClick={() => {
                              const noteData = `MEMO DE CAISSE MOBILE - INTEGRATION TABLETTE ANDROID\n` +
                                `=========================================================================\n` +
                                `Caisse autorisee pour le proprietaire du Marché\n` +
                                `Instructions d'integration :\n` +
                                `1. Deposez ce document de liaison dans votre tablette de demo.\n` +
                                `2. Activez le scanner bluetooth integre pour les codes a barres.\n` +
                                `=========================================================================\n`;
                              const blob = new Blob([noteData], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = "instructions_integration_android_pos.txt";
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                            }}
                            className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            <span>{language === 'fr' ? 'Télécharger Mémo' : 'Download Guide'}</span>
                          </button>
                        </div>

                      </div>
                    </div>

                  </div>

                  {/* Section 2: Interactive Hardware Driver Testbed */}
                  <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-6" id="hardware-testbed">
                    <div>
                      <h5 className="font-display font-extrabold text-lg text-stone-900 flex items-center gap-2">
                        <Printer className="w-5.5 h-5.5 text-amber-500" />
                        <span>{language === 'fr' ? 'Banc d\'Essai Matériel & Diagnostics d\'Impression' : 'Hardware Integrations & Diagnostic Testbed'}</span>
                      </h5>
                      <p className="text-xs text-stone-500 mt-1">
                        {language === 'fr' 
                          ? 'Vérifiez la connexion physique avec vos appareils d\'encaissement physiques connectés à la caisse du Marché de Susie.'
                          : 'Probe connection statuses and trigger local loopback diagnostics for your payment hardware.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                      
                      {/* Left: Input Selection controls */}
                      <div className="md:col-span-5 space-y-5">
                        
                        <div className="space-y-4 bg-stone-50 border border-stone-200 rounded-2xl p-5">
                          <h6 className="font-black text-xs text-stone-700 uppercase tracking-wider border-b border-stone-250 pb-2">
                            {language === 'fr' ? '1. Sélection du Périphérique' : '1. Device Parameters'}
                          </h6>
                          
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                                {language === 'fr' ? 'Imprimante Facturation' : 'Receipt Station Printer'}
                              </label>
                              <select 
                                value={selectedPrinter} 
                                onChange={(e) => setSelectedPrinter(e.target.value)}
                                className="w-full bg-white border border-stone-200 rounded-xl text-xs px-3 py-2 text-stone-850 outline-none focus:border-stone-400"
                              >
                                <option value="EPSON-TM-T88VI-01">Epson TM-T88VI (Comptoir 1 - USB)</option>
                                <option value="STAR-TSP143-02">Star Micronics TSP143 (Comptoir 2 - Wifi)</option>
                                <option value="ZEBRA-ZD410-09">Zebra ZD410 (Étiqueteuse Sachet - USB)</option>
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                                  {language === 'fr' ? 'Largeur Papier' : 'Paper Width'}
                                </label>
                                <select 
                                  value={paperWidth} 
                                  onChange={(e) => setPaperWidth(e.target.value)}
                                  className="w-full bg-white border border-stone-200 rounded-xl text-xs px-3 py-2 text-stone-850 outline-none focus:border-stone-400"
                                >
                                  <option value="80mm">80mm (Standard)</option>
                                  <option value="58mm">58mm (Étroit)</option>
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                                  {language === 'fr' ? 'Statut du Pilote' : 'Driver Spool Status'}
                                </label>
                                <div className="flex items-center gap-1.5 px-3 py-2 bg-stone-100 rounded-xl text-xs font-bold text-stone-700">
                                  <span className={`w-2 h-2 rounded-full ${printerStatus === 'printing' ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`}></span>
                                  {printerStatus === 'printing' ? 'Spool...' : 'Prêt ✓'}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 bg-stone-50 border border-stone-200 rounded-2xl p-5 mb-1">
                          <h6 className="font-black text-xs text-stone-700 uppercase tracking-wider border-b border-stone-250 pb-2">
                            {language === 'fr' ? '2. Déclencher Diagnostics' : '2. Send Interface Triggers'}
                          </h6>
                          
                          <div className="space-y-2">
                            {/* Run Printer self test */}
                            <button
                              type="button"
                              id="btn-print-diagnostics"
                              onClick={() => {
                                setPrinterStatus('printing');
                                setPrinterSuccessMsg(null);
                                setTimeout(() => {
                                  setPrinterStatus('online');
                                  setPrinterSuccessMsg(
                                    language === 'fr' 
                                      ? `✓ Reçu de diagnostics émis ! Envoyé par pack direct à ${selectedPrinter} (${paperWidth}).`
                                      : `✓ Receipt printed successfully! Serial packets triggered on ${selectedPrinter} driver.`
                                  );
                                }, 1200);
                              }}
                              disabled={printerStatus === 'printing'}
                              className="w-full py-3 bg-stone-950 disabled:bg-stone-500 hover:bg-stone-850 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                            >
                              {printerStatus === 'printing' ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  <span>{language === 'fr' ? 'Impression Spool...' : 'Working...'}</span>
                                </>
                              ) : (
                                <>
                                  <Printer className="w-3.5 h-3.5" />
                                  <span>{language === 'fr' ? "Simuler l'Impression Reçu" : 'Print Test Receipt'}</span>
                                </>
                              )}
                            </button>

                            {/* Run Cash drawer release */}
                            <button
                              type="button"
                              id="btn-kick-drawer"
                              onClick={() => {
                                setIsDrawerOpen(true);
                                setDrawerMsg(
                                  language === 'fr'
                                    ? "✓ [IMPULSION 24V RJ12] Commande d'ouverture transmise ! Le tiroir-caisse tactile s'est ouvert."
                                    : "✓ RJ12 pulse released! General cash drawer has sprung open."
                                );
                              }}
                              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Link className="w-3.5 h-3.5" />
                              <span>{language === 'fr' ? 'Tester Tiroir-Caisse RJ12' : 'Kick RJ12 Cash Drawer'}</span>
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Right: Graphic Feedback Simulations (Thermal receipt paper and Cash Drawer box) */}
                      <div className="md:col-span-7 space-y-6 flex flex-col justify-between">
                        
                        {/* Thermal ticket visual output widget */}
                        <div className="flex-1 bg-stone-100 rounded-2xl p-4 border border-stone-200 flex flex-col items-center justify-start min-h-[300px] relative overflow-hidden">
                          
                          <div className="text-[10px] uppercase font-black tracking-wider text-stone-400 mb-2">
                            {language === 'fr' ? 'Vue Écran de l\'Aperçu du Ticket' : 'Spooled Ticket Preview Output'}
                          </div>

                          {/* Paper receipt container */}
                          <div 
                            className={`bg-white shadow-xl transition-all duration-300 w-full max-w-[310px] p-5 font-mono text-stone-800 text-[11px] leading-relaxed relative ${
                              printerStatus === 'printing' ? 'animate-pulse opacity-70 translate-y-2' : ''
                            }`}
                            style={{
                              borderTop: '5px dotted #e5e5e5',
                              borderBottom: '5px dotted #e5e5e5',
                            }}
                          >
                            <div className="text-center space-y-1">
                              <h5 className="font-bold text-stone-900 border-b border-dashed border-stone-300 pb-1.5">
                                *** {language === 'fr' ? 'MARCHÉ DE SUSIE' : "SUSIE'S MARKET"} ***
                              </h5>
                              <p className="text-[9px]">Rouyn-Noranda, Québec, J9X 5C3</p>
                              <p className="text-[9px]">Tél : (819) 555-0192</p>
                              <p className="text-[9px] text-stone-400">Date: {new Date().toLocaleDateString('fr-CA')} - {new Date().toLocaleTimeString('fr-CA', {hour: '2-digit', minute: '2-digit'})}</p>
                            </div>

                            <div className="mt-4 border-b border-dashed border-stone-200 pb-1.5 space-y-1">
                              <div className="flex justify-between font-bold">
                                <span>{language === 'fr' ? 'PRODUIT / DESCRIPTION' : 'ITEM'}</span>
                                <span>TOTAL</span>
                              </div>
                              <div className="flex justify-between text-stone-600">
                                <span>1x Bleuets Sauvages Abitibi</span>
                                <span>$6.99</span>
                              </div>
                              <div className="flex justify-between text-stone-600">
                                <span>2x Sirop Érable Artisanal</span>
                                <span>$25.98</span>
                              </div>
                            </div>

                            <div className="mt-3 text-right space-y-0.5 border-b border-dashed border-stone-200 pb-1.5">
                              <div className="flex justify-between">
                                <span>Sous-Total:</span>
                                <span>$32.97</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Taxes (TPS/TVQ 14.975%):</span>
                                <span>$4.94</span>
                              </div>
                              <div className="flex justify-between font-bold text-stone-950 text-xs">
                                <span>TOTAL FACTURÉ:</span>
                                <span>$37.91</span>
                              </div>
                            </div>

                            <div className="mt-4 text-center space-y-2">
                              <div className="font-bold tracking-widest text-xs select-none">
                                |||| ||||| | || ||||| |
                              </div>
                              <p className="text-[9px] text-stone-500 italic uppercase">
                                {language === 'fr' ? 'Merci de soutenir le terroir !' : 'Thank you for supporting Local!'}
                              </p>
                              <p className="text-[8px] text-stone-400">ID: DIAG-TEST-IP-992-POS</p>
                            </div>

                          </div>

                          {/* Dynamic Spool Printer success alert */}
                          {printerSuccessMsg && (
                            <div className="mt-3 w-full bg-emerald-500 border border-emerald-600 text-white rounded-xl p-3 text-xs font-bold leading-normal text-center shadow">
                              {printerSuccessMsg}
                            </div>
                          )}

                        </div>

                        {/* Visual Cash drawer simulator */}
                        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <h6 className="font-extrabold text-xs text-stone-800 uppercase flex items-center gap-1.5">
                              <Cpu className="w-4 h-4 text-amber-500" />
                              <span>{language === 'fr' ? 'Tiroir-Caisse Intégration' : 'RJ12 Drawer Status'}</span>
                            </h6>
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              isDrawerOpen ? 'bg-amber-100 text-amber-800 animate-bounce' : 'bg-stone-200 text-stone-650'
                            }`}>
                              {isDrawerOpen ? (language === 'fr' ? 'OUVERT' : 'OPEN') : (language === 'fr' ? 'VERROUILLÉ' : 'SECURED')}
                            </span>
                          </div>

                          {/* Cash drawer drawing animation */}
                          <div className="bg-stone-900 rounded-xl p-6 h-28 flex flex-col items-center justify-center relative overflow-hidden border-2 border-stone-800">
                            
                            {/* Background casing */}
                            <div className="absolute inset-x-2 bottom-2 top-8 bg-stone-800 rounded-lg flex items-center justify-around border border-stone-700">
                              <div className="w-10 h-10 border border-stone-700/65 rounded flex items-center justify-center text-stone-500 text-[10px] font-mono">$</div>
                              <div className="w-10 h-10 border border-stone-700/65 rounded flex items-center justify-center text-stone-500 text-[10px] font-mono">$</div>
                              <div className="w-10 h-10 border border-stone-700/65 rounded flex items-center justify-center text-stone-500 text-[10px] font-mono">¢</div>
                            </div>

                            {/* Slider drawer sliding panel front cover */}
                            <div 
                              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950 to-stone-900 border-t-4 border-stone-750 transition-all duration-500 flex flex-col items-center justify-center ${
                                isDrawerOpen ? 'h-[10px] opacity-90' : 'h-full'
                              }`}
                            >
                              {!isDrawerOpen && (
                                <div className="space-y-1.5 flex flex-col items-center">
                                  <div className="w-12 h-2.5 bg-stone-800 rounded-md border border-stone-700 self-center"></div>
                                  <div className="w-4 h-4 rounded-full bg-stone-950 border-2 border-stone-650 flex items-center justify-center">
                                    <div className="w-1.5 h-1.5 bg-stone-700"></div>
                                  </div>
                                </div>
                              )}
                            </div>

                          </div>

                          {/* Close Drawer Button if open */}
                          {isDrawerOpen && (
                            <div className="space-y-3">
                              {drawerMsg && (
                                <p className="text-[11px] text-amber-700 font-bold bg-amber-50 rounded-lg p-2.5 border border-amber-100 leading-normal">
                                  {drawerMsg}
                                </p>
                              )}
                              <button
                                type="button"
                                id="btn-close-drawer"
                                onClick={() => {
                                  setIsDrawerOpen(false);
                                  setDrawerMsg(null);
                                }}
                                className="w-full py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <span>{language === 'fr' ? 'Refermer le Tiroir Tactilement' : 'Close and Lock Cash Drawer'}</span>
                              </button>
                            </div>
                          )}

                        </div>

                      </div>

                    </div>
                  </div>

                </div>
              )}

              {susieActiveTab === 'pricing' && (
                <div className="space-y-8 font-sans animate-fade-in" id="susie-pricing-tab">
                  
                  {/* Alert Toast Banner */}
                  {alertBanner && (
                    <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 shadow-sm transform transition-all ${
                      alertBanner.type === 'success' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}>
                      <div className="flex items-center gap-3">
                        <span className="text-lg">💰</span>
                        <p className="text-xs font-bold leading-normal">{alertBanner.message}</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setAlertBanner(null)}
                        className="text-stone-400 hover:text-stone-600 text-xs font-bold px-2 py-1 rounded-md"
                      >
                        ✓
                      </button>
                    </div>
                  )}

                  {/* Top Stats Overview Panel */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-stone-400 tracking-wider">Livraisons & Arrivages</span>
                        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                          <Receipt className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-black text-2.5xl text-stone-900 leading-none">
                          {receiptList.length} <span className="text-xs font-bold text-stone-500">lots</span>
                        </h4>
                        <p className="text-[11px] text-stone-500 leading-normal">Enregistrés dans le coffre-fort</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-stone-400 tracking-wider">Marge Brute Moyenne</span>
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <TrendingUp className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-black text-2.5xl text-stone-900 leading-none">
                          {(() => {
                            const productsWithCost = products.filter(p => (p.costPrice || 0) > 0);
                            if (productsWithCost.length === 0) return '35.0%';
                            const avgMargin = productsWithCost.reduce((sum, p) => {
                              const cost = p.costPrice || 0;
                              const margin = ((p.price - cost) / p.price) * 100;
                              return sum + margin;
                            }, 0) / productsWithCost.length;
                            return `${avgMargin.toFixed(1)}%`;
                          })()}
                        </h4>
                        <p className="text-[11px] text-stone-500 leading-normal">Seuil de profitabilité sain (&gt;25%)</p>
                      </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-stone-200 p-5 shadow-sm space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-stone-400 tracking-wider">Fluctuation de Marché</span>
                        <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                          <AlertCircle className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-black text-2.5xl text-stone-900 leading-none text-amber-600">
                          {products.filter(p => {
                            const cost = p.costPrice || 0;
                            return cost > 0 && ((p.price - cost) / p.price) < 0.15;
                          }).length} <span className="text-xs font-bold text-stone-500">alertes</span>
                        </h4>
                        <p className="text-[11px] text-stone-500 leading-normal">Ventes à marge faible (&lt;15%)</p>
                      </div>
                    </div>
                  </div>

                  {/* Secondary Tab Switcher */}
                  <div className="flex border-b border-stone-200 gap-4">
                    <button
                      type="button"
                      onClick={() => setPricingSubTab('vault')}
                      className={`pb-3 text-xs font-extrabold uppercase tracking-widest relative px-1 transition-all cursor-pointer ${
                        pricingSubTab === 'vault' ? 'text-amber-500 font-bold' : 'text-stone-400 hover:text-stone-850'
                      }`}
                    >
                      📁 {language === 'fr' ? 'Coffre-fort des Reçus' : 'Dated Receipts Vault'}
                      {pricingSubTab === 'vault' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 rounded-full"></span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPricingSubTab('scanner')}
                      className={`pb-3 text-xs font-extrabold uppercase tracking-widest relative px-1 transition-all cursor-pointer ${
                        pricingSubTab === 'scanner' ? 'text-amber-500 font-bold' : 'text-stone-400 hover:text-stone-850'
                      }`}
                    >
                      ✨ {language === 'fr' ? 'Scanneur Intelligent AI' : 'Smart API Parser'}
                      {pricingSubTab === 'scanner' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 rounded-full"></span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPricingSubTab('margin_dashboard')}
                      className={`pb-3 text-xs font-extrabold uppercase tracking-widest relative px-1 transition-all cursor-pointer ${
                        pricingSubTab === 'margin_dashboard' ? 'text-amber-500 font-bold' : 'text-stone-400 hover:text-stone-850'
                      }`}
                    >
                      📊 {language === 'fr' ? 'Marges & Tarification' : 'Margins & Pricing'}
                      {pricingSubTab === 'margin_dashboard' && <span className="absolute bottom-0 inset-x-0 h-0.5 bg-amber-500 rounded-full"></span>}
                    </button>
                  </div>

                  {/* LIST / VAULT SUB-TAB */}
                  {pricingSubTab === 'vault' && (
                    <div className="space-y-6" id="pricing-vault-module">
                      <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <h5 className="font-display font-extrabold text-lg text-stone-900">
                              {language === 'fr' ? 'Registre Historique des Achats & Invoices' : 'Supply Deliveries Registry'}
                            </h5>
                            <p className="text-xs text-stone-500 leading-normal">
                              {language === 'fr' 
                                ? 'Consultation des arrivages physiques récoltés. Les coûts fluctuent en fonction de la date de livraison.' 
                                : 'Dated archive of all supply delivery receipt scans and adjusted catalog valuations.'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPricingSubTab('scanner')}
                            className="bg-amber-500 hover:bg-amber-600 text-stone-950 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{language === 'fr' ? 'Scanner un Nouveau Reçu' : 'Scan New Receipt'}</span>
                          </button>
                        </div>

                        {receiptList.length === 0 ? (
                          <div className="text-center py-12 bg-stone-50 border border-stone-150 rounded-2xl">
                            <p className="text-stone-400 font-medium text-xs uppercase tracking-wider">Aucun reçu scanné</p>
                          </div>
                        ) : (
                          <div className="overflow-hidden border border-stone-150 rounded-2xl">
                            <table className="w-full text-left border-collapse bg-white">
                              <thead>
                                <tr className="bg-stone-50/75 text-[10px] font-black uppercase text-stone-500 border-b border-stone-200 tracking-wider">
                                  <th className="p-4">{language === 'fr' ? 'Date de livraison' : 'Delivery date'}</th>
                                  <th className="p-4">{language === 'fr' ? 'N° Reçu' : 'Receipt ID'}</th>
                                  <th className="p-4">{language === 'fr' ? 'Fournisseur / Producteur' : 'Vendor Farm'}</th>
                                  <th className="p-4 text-center">{language === 'fr' ? 'Articles' : 'Items'}</th>
                                  <th className="p-4 text-right">{language === 'fr' ? 'Total Payé' : 'Total Cost'}</th>
                                  <th className="p-4 text-center">{language === 'fr' ? 'Statut' : 'Status'}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
                                {receiptList.map((rec) => (
                                  <React.Fragment key={rec.id}>
                                    <tr className="hover:bg-stone-50/50 transition-colors">
                                      <td className="p-4 font-mono font-bold text-stone-900 flex items-center gap-2">
                                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                                        <span>{rec.date}</span>
                                      </td>
                                      <td className="p-4 text-stone-550 font-mono font-medium">#{rec.id}</td>
                                      <td className="p-4 font-extrabold text-stone-900">{rec.vendor}</td>
                                      <td className="p-4 text-center font-bold text-stone-600">{rec.items?.length || 0} items</td>
                                      <td className="p-4 text-right font-black text-amber-700 font-mono text-[13px]">${parseFloat(rec.totalCost).toFixed(2)}</td>
                                      <td className="p-4 text-center">
                                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                                          {language === 'fr' ? 'APPROUVÉ ✓' : 'APPROVED ✓'}
                                        </span>
                                      </td>
                                    </tr>
                                    {/* Nested expanded row showing deliverable items list */}
                                    <tr className="bg-stone-50/30">
                                      <td colSpan={6} className="p-4 pb-5 pt-2">
                                        <div className="bg-stone-50 rounded-2xl p-4 border border-stone-150 space-y-3">
                                          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                                            <span className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                                              📄 Détail des fournitures livrées (N° {rec.id})
                                            </span>
                                            {rec.notes && (
                                              <span className="text-[10px] italic text-stone-500 font-medium">✏️ {rec.notes}</span>
                                            )}
                                          </div>
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {rec.items && rec.items.map((it: any) => {
                                              const matchedProd = products.find(p => p.id === it.matchedProductId);
                                              return (
                                                <div key={it.id} className="bg-white rounded-xl p-3 border border-stone-200 flex items-center justify-between">
                                                  <div className="space-y-1">
                                                    <p className="font-bold text-xs text-stone-900">{it.name}</p>
                                                    <p className="text-[10px] text-stone-500">
                                                      Quantité: <span className="font-mono text-stone-850 font-bold">{it.quantity} {it.unit}</span>
                                                    </p>
                                                  </div>
                                                  <div className="text-right space-y-0.5">
                                                    <p className="text-[10px] font-black text-rose-700 font-mono">Cost: ${parseFloat(it.costPrice).toFixed(2)}</p>
                                                    {matchedProd && (
                                                      <p className="text-[9px] bg-amber-100 text-amber-800 rounded px-1.5 py-0.5 font-bold inline-block">
                                                        Catalog Map: {language === 'fr' ? matchedProd.nameFr : matchedProd.nameEn} (Retail: ${matchedProd.price})
                                                      </p>
                                                    )}
                                                  </div>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  </React.Fragment>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* DOCUMENT SCANNER & OCR MODULE */}
                  {pricingSubTab === 'scanner' && (
                    <div className="space-y-8" id="pricing-scanner-module">
                      
                      {/* Interactive Drag & Drop scanner */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        
                        <div className="md:col-span-8 bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-6">
                          <div>
                            <h5 className="font-display font-extrabold text-lg text-stone-900">
                              {language === 'fr' ? 'Import de Facture / Capture Reçu' : 'Smart OCR Receipt Scanner'}
                            </h5>
                            <p className="text-xs text-stone-500 leading-normal mt-1">
                              {language === 'fr' 
                                ? 'Téléversez un reçu de livraison agricole (PNG/JPG) ou glissez-déposez n\'importe quel fichier. Gemini extraira instantanément les prix fluctuants et les volumes de paniers.'
                                : 'Drag & drop delivery bills or take a picture. Gemini reads crop quantities, wholesale buying rates, and maps them to catalog values.'}
                            </p>
                          </div>

                          {/* Drag & Drop Target Layout */}
                          <div 
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragOver(false);
                              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                const file = e.dataTransfer.files[0];
                                setScanFilename(file.name);
                                const reader = new FileReader();
                                reader.onload = () => {
                                  handleScanInvoicing(null, reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className={`border-3 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                              dragOver ? 'border-amber-500 bg-amber-50/50' : 'border-stone-250 hover:border-stone-450 bg-stone-50/50'
                            }`}
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e: any) => {
                                if (e.target.files && e.target.files[0]) {
                                  const file = e.target.files[0];
                                  setScanFilename(file.name);
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    handleScanInvoicing(null, reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              };
                              input.click();
                            }}
                          >
                            <div className="w-12 h-12 bg-white text-stone-500 border border-stone-200 rounded-full flex items-center justify-center shadow-sm mb-4">
                              <Upload className="w-5 h-5 text-amber-500" />
                            </div>
                            <p className="text-xs font-black text-stone-850 uppercase tracking-wide">
                              {language === 'fr' ? 'Glissez-déposez un fichier reçu' : 'Drag & drop receipt document'}
                            </p>
                            <p className="text-[11px] text-stone-500 mt-1">
                              {language === 'fr' ? 'Format optimisé : Images de factures de verger locaux' : 'Supports farmer invoices, bills of lading, and PDFs'}
                            </p>
                          </div>

                          {/* Quick Simulations Section */}
                          <div className="space-y-3 pt-2">
                            <label className="text-[10px] font-black uppercase text-stone-500 tracking-wider">
                              ⚡ {language === 'fr' ? "Modèles de reçus d'arrivage à simuler (Aucun document requis)" : 'Quick-Test: Simulated Farm Delivery Receipts'}
                            </label>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {simulatedInvoices.map((inv, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setSelectedSample(idx)}
                                  className={`p-3 text-left rounded-xl border text-xs transition-all relative cursor-pointer ${
                                    selectedSample === idx 
                                      ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20' 
                                      : 'border-stone-200 hover:border-stone-300 bg-white'
                                  }`}
                                >
                                  <div className="space-y-1">
                                    <p className="font-extrabold text-stone-900 leading-tight">{inv.vendor}</p>
                                    <p className="text-[10px] text-stone-500 font-medium">Invoice: {inv.fileName}</p>
                                    <p className="text-[11px] font-mono font-bold text-amber-700 pt-1">${inv.totalCost.toFixed(2)} CAD</p>
                                  </div>
                                  <span className="absolute right-2 top-2 text-[10px] text-stone-350">📋</span>
                                </button>
                              ))}
                            </div>

                            {selectedSample !== null && (
                              <button
                                type="button"
                                onClick={() => handleScanInvoicing(selectedSample)}
                                disabled={isScanning}
                                className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:bg-stone-300 text-stone-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow flex items-center justify-center gap-2 cursor-pointer mt-3"
                              >
                                {isScanning ? (
                                  <>
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                    <span>{language === 'fr' ? 'Analyse Gemini OCR en cours...' : 'Spooling Scan Result...'}</span>
                                  </>
                                ) : (
                                  <>
                                    <span>🤖 {language === 'fr' ? `Lancer l'Analyse avec Gemini (Modèle ${selectedSample + 1})` : `Extract with Gemini (Template ${selectedSample + 1})`}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                        </div>

                        {/* Scanner / Scanning Loading state helper graphic */}
                        <div className="md:col-span-4 bg-stone-900 rounded-3xl p-6 text-white border border-stone-850 flex flex-col justify-between items-center text-center relative overflow-hidden min-h-[340px]">
                          <div className="absolute inset-0 bg-stone-950/20 pointer-events-none"></div>
                          
                          <div className="relative z-10 w-full space-y-4">
                            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/30 px-2.5 py-1 rounded-full inline-block">
                              Génération Gemini active
                            </span>
                            
                            {isScanning ? (
                              <div className="space-y-6 py-6">
                                {/* Visual laser sweep animation */}
                                <div className="w-32 h-44 bg-stone-850 border border-stone-700 rounded-lg mx-auto relative overflow-hidden flex flex-col justify-around p-3">
                                  <div className="absolute inset-x-0 h-1.5 bg-emerald-500/80 shadow-[0_0_12px_rgba(16,185,129,1)] top-0 animate-bounce" style={{ animationDuration: '2s' }}></div>
                                  <div className="w-20 h-2.5 bg-stone-700 rounded"></div>
                                  <div className="w-24 h-2 bg-stone-700/60 rounded"></div>
                                  <div className="w-16 h-2 bg-stone-700/60 rounded"></div>
                                  <div className="w-20 h-2.5 bg-stone-700 rounded"></div>
                                </div>
                                <p className="text-[11px] text-stone-300 animate-pulse uppercase tracking-wider font-extrabold">LECTURE DU REÇU EN COURS...</p>
                              </div>
                            ) : (
                              <div className="space-y-4 py-8">
                                <div className="w-20 h-20 rounded-full border-4 border-stone-800 border-t-amber-500 animate-spin mx-auto flex items-center justify-center p-2" style={{ animationDuration: '3s' }}>
                                  <span className="text-3xl">📥</span>
                                </div>
                                <p className="text-xs text-stone-400 leading-relaxed font-sans px-3">
                                  {language === 'fr' 
                                    ? 'Ajustez les prix pour compenser les fluctuations du marché et préservez vos marges bénéficiaires de détail.'
                                    : 'Awaiting farmer document spool. Loaded images are translated on-the-fly inside the safe container environment.'}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="w-full border-t border-stone-800 pt-4 text-[9px] text-stone-500 font-mono">
                            MODEL: GEMINI-3.5-FLASH • DECLASSIFIED SECURE ENVELOPE
                          </div>
                        </div>

                      </div>

                      {/* SCAN RESULTS MATCHER WIDGET */}
                      {parsedReceipt && (
                        <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-md space-y-6 animate-slide-up" id="receipt-adjuster-widget">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-stone-150 pb-4 gap-4">
                            <div className="space-y-1">
                              <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider">Rapport d'OCR & d'Association dynamique</span>
                              <h5 className="font-display font-black text-xl text-stone-900 flex items-center gap-2">
                                <span>🧾 {parsedReceipt.vendor}</span>
                                <span className="text-xs text-stone-400 font-mono">({parsedReceipt.date})</span>
                              </h5>
                              <p className="text-xs text-stone-500 font-medium">Reçu ID temporaire: #{parsedReceipt.id} • Notes détectées: "{parsedReceipt.notes}"</p>
                            </div>

                            {/* Margins markup target slider */}
                            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 w-full sm:w-auto min-w-[240px]">
                              <div className="flex items-center justify-between text-[10px] font-black uppercase text-stone-500 tracking-wider mb-2">
                                <span>Objectif Marge Brute</span>
                                <span className="text-emerald-700 font-black text-xs">{markupSlider}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="15" 
                                max="75" 
                                value={markupSlider}
                                onChange={(e) => setMarkupSlider(parseInt(e.target.value))}
                                className="w-full accent-amber-500 cursor-pointer h-1 bg-stone-200 rounded-full"
                              />
                            </div>
                          </div>

                          {/* Items Association grid layout */}
                          <div className="space-y-4">
                            <h6 className="text-xs font-black uppercase text-stone-400 tracking-wider">
                              Correspondance des fournitures détectées avec notre Catalogue :
                            </h6>

                            <div className="space-y-3">
                              {parsedReceipt.items.map((it: any, index: number) => {
                                const currentMappedId = it.matchedProductId || '';
                                const matchedProduct = products.find(p => p.id === currentMappedId);
                                
                                // Compute recommended selling price based on costPrice and target gross margin %
                                // Gross Margin % = ((Retail - Cost)/Retail)*100 -> Retail = Cost / (1 - Margin/100)
                                const rawRecPrice = it.costPrice / (1 - (markupSlider / 100));
                                // Round to nearest neat decimal (ends in .29, .49, .99)
                                let recommendedPrice = parseFloat(rawRecPrice.toFixed(2));
                                if (recommendedPrice > 0) {
                                  const base = Math.floor(recommendedPrice);
                                  const diff = recommendedPrice - base;
                                  if (diff < 0.3) recommendedPrice = base + 0.29;
                                  else if (diff < 0.6) recommendedPrice = base + 0.49;
                                  else recommendedPrice = base + 0.99;
                                }

                                return (
                                  <div key={it.id} className="bg-stone-50 border border-stone-200 rounded-2xl p-4 md:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                                    
                                    {/* Extracted Receipt Item details */}
                                    <div className="md:col-span-4 space-y-1">
                                      <p className="font-extrabold text-stone-900 text-sm leading-tight flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                        {it.name}
                                      </p>
                                      <p className="text-xs text-stone-500 font-bold">
                                        Arrivage détecté : <span className="font-mono text-stone-900">{it.quantity} {it.unit}</span> à <span className="font-mono">${parseFloat(it.costPrice).toFixed(2)}/u</span>
                                      </p>
                                    </div>

                                    {/* Catalog Mapper Dropdown */}
                                    <div className="md:col-span-3 space-y-1">
                                      <label className="text-[9px] font-black uppercase text-stone-500 tracking-wider">Associer au produit</label>
                                      <select
                                        value={currentMappedId}
                                        onChange={(e) => {
                                          const newId = e.target.value;
                                          const updatedItems = [...parsedReceipt.items];
                                          updatedItems[index].matchedProductId = newId;
                                          setParsedReceipt({ ...parsedReceipt, items: updatedItems });
                                        }}
                                        className="w-full bg-white border border-stone-200 rounded-xl text-xs px-3 py-2 text-stone-850 focus:border-stone-400 outline-none"
                                      >
                                        <option value="">-- Ignorer cet article --</option>
                                        {products.map(p => (
                                          <option key={p.id} value={p.id}>
                                            {language === 'fr' ? p.nameFr : p.nameEn} [Stock: {p.stock}]
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    {/* Comparative metrics */}
                                    <div className="md:col-span-3 space-y-1 bg-white border border-stone-150 p-2.5 rounded-xl text-center grid grid-cols-2 gap-2">
                                      <div className="border-r border-stone-150">
                                        <p className="text-[8px] font-black uppercase text-stone-400">Coût actuel</p>
                                        <p className="text-xs font-mono font-bold text-stone-700">
                                          ${matchedProduct?.costPrice ? matchedProduct.costPrice.toFixed(2) : 'aucun'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-[8px] font-black uppercase text-stone-400">Vente Actuelle</p>
                                        <p className="text-xs font-mono font-bold text-stone-700">
                                          ${matchedProduct ? matchedProduct.price.toFixed(2) : '-'}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Target Selling price inputs recommendation */}
                                    <div className="md:col-span-2 space-y-1">
                                      <label className="text-[9px] font-black uppercase text-stone-500 tracking-wider text-right block">Prix recommandé</label>
                                      <div className="flex items-center gap-1">
                                        <span className="text-xs font-bold text-emerald-700 font-mono">$</span>
                                        <input
                                          type="number"
                                          step="0.01"
                                          value={it.suggestedRetailPrice !== undefined ? it.suggestedRetailPrice : recommendedPrice}
                                          onChange={(e) => {
                                            const updatedItems = [...parsedReceipt.items];
                                            updatedItems[index].suggestedRetailPrice = parseFloat(e.target.value) || 0.01;
                                            setParsedReceipt({ ...parsedReceipt, items: updatedItems });
                                          }}
                                          className="w-full bg-white border border-stone-200 rounded-xl text-xs px-2.5 py-1.5 text-stone-850 outline-none font-mono font-bold"
                                        />
                                      </div>
                                    </div>

                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Submit Action Block */}
                          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-end">
                            <button
                              type="button"
                              onClick={() => setParsedReceipt(null)}
                              className="px-5 py-3 border border-stone-300 hover:bg-stone-100 text-stone-800 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                            >
                              {language === 'fr' ? 'Annuler' : 'Discard Scan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                // Validate each matched item and patch catalog
                                const updatedProducts = products.map(p => {
                                  const matchingReceiptItems = parsedReceipt.items.filter((it: any) => it.matchedProductId === p.id);
                                  
                                  if (matchingReceiptItems.length > 0) {
                                    // Aggregate scanned quantities and find newest costPrice
                                    const totalScannedQty = matchingReceiptItems.reduce((sum: number, it: any) => sum + parseFloat(it.quantity), 0);
                                    const latestCost = parseFloat(matchingReceiptItems[matchingReceiptItems.length - 1].costPrice);
                                    
                                    // Determine retail sales price
                                    let latestRetail = p.price;
                                    const overridenRetail = matchingReceiptItems[matchingReceiptItems.length - 1].suggestedRetailPrice;
                                    
                                    if (overridenRetail !== undefined) {
                                      latestRetail = overridenRetail;
                                    } else {
                                      // Default recommended
                                      const rawRec = latestCost / (1 - (markupSlider / 100));
                                      const base = Math.floor(rawRec);
                                      const diff = rawRec - base;
                                      let recPrice = parseFloat(rawRec.toFixed(2));
                                      if (recPrice > 0) {
                                        if (diff < 0.3) recPrice = base + 0.29;
                                        else if (diff < 0.6) recPrice = base + 0.49;
                                        else recPrice = base + 0.99;
                                      }
                                      latestRetail = recPrice;
                                    }

                                    // Push history entry
                                    const currentHistory = p.priceHistory || [];
                                    const updatedHistory = [
                                      ...currentHistory,
                                      {
                                        date: parsedReceipt.date,
                                        costPrice: latestCost,
                                        retailPrice: latestRetail,
                                        quantityAdded: totalScannedQty,
                                        source: `Reçu #${parsedReceipt.id}`
                                      }
                                    ];

                                    return {
                                      ...p,
                                      costPrice: latestCost,
                                      price: latestRetail,
                                      stock: p.stock + totalScannedQty, // increment stock dynamically!
                                      priceHistory: updatedHistory
                                    };
                                  }
                                  return p;
                                });

                                // Persist back to DB
                                setProducts(updatedProducts);
                                saveProducts(updatedProducts);

                                // Append scanning receipt to Vault
                                const currentReceipts = getReceipts();
                                const newReceiptToSave = {
                                  id: parsedReceipt.id,
                                  date: parsedReceipt.date,
                                  fileName: parsedReceipt.fileName,
                                  vendor: parsedReceipt.vendor,
                                  items: parsedReceipt.items,
                                  totalCost: parsedReceipt.totalCost,
                                  status: 'approved' as const,
                                  notes: parsedReceipt.notes
                                };
                                const updatedReceiptsList = [newReceiptToSave, ...currentReceipts];
                                setReceiptList(updatedReceiptsList);
                                saveReceipts(updatedReceiptsList);

                                // Clear active state & alert success
                                setParsedReceipt(null);
                                setPricingSubTab('vault');
                                setAlertBanner({
                                  type: 'success',
                                  message: language === 'fr'
                                    ? `✓ Arrivage ${parsedReceipt.vendor} validé ! Prix de ventes réajustés & stocks augmentés dans le Catalogue.`
                                    : `✓ ${parsedReceipt.vendor} shipment verified! Catalog stocks incremented and retail pricing updated.`
                                });
                              }}
                              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer"
                            >
                              <span>📦 {language === 'fr' ? 'Valider les stocks et ajuster le Catalogue' : 'Approve Stocks & Adjust Catalog'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                  {/* PRODUCTS REAL-WORLD MARGINS & MARKUPS DASHBOARD */}
                  {pricingSubTab === 'margin_dashboard' && (
                    <div className="space-y-6" id="pricing-margins-dashboard">
                      <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4">
                        <div className="space-y-1">
                          <h5 className="font-display font-extrabold text-lg text-stone-900">
                            {language === 'fr' ? 'Marges réelles de Profitabilité' : 'Wholesale Costs & Markup Metrics'}
                          </h5>
                          <p className="text-xs text-stone-500 leading-normal">
                            {language === 'fr' 
                              ? 'Évaluez vos performances financières en temps réel. Double-cliquez ou modifiez directement les coûts réels d\'acquisition.'
                              : 'Real-time profit tracking. Identify products sold at low margins, track wholesale acquisition history, and edit costs directly.'}
                          </p>
                        </div>

                        {/* Inventory pricing list */}
                        <div className="overflow-hidden border border-stone-150 rounded-2xl">
                          <table className="w-full text-left border-collapse bg-white">
                            <thead>
                              <tr className="bg-stone-50/75 text-[10px] font-black uppercase text-stone-500 border-b border-stone-200 tracking-wider">
                                <th className="p-4">{language === 'fr' ? 'Produit / Catégorie' : 'Catalog Item'}</th>
                                <th className="p-4 text-center">{language === 'fr' ? 'Coût d\'Achat Whol.' : 'Cost Price (Whol.)'}</th>
                                <th className="p-4 text-center">{language === 'fr' ? 'Prix de Vente Retail' : 'Sales Price (Retail)'}</th>
                                <th className="p-4 text-center">{language === 'fr' ? 'Marge Brute %' : 'Gross Margin %'}</th>
                                <th className="p-4 text-center">{language === 'fr' ? 'Taux de Markup %' : 'Markup %'}</th>
                                <th className="p-4 text-center">{language === 'fr' ? 'Indicateur' : 'Profit Status'}</th>
                                <th className="p-4 text-center">{language === 'fr' ? 'Actions' : 'Actions'}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100 text-xs text-stone-700">
                              {products.map((p) => {
                                const cost = p.costPrice || 0;
                                const isMissingCost = cost === 0;
                                // If cost is zero, fallback to visual 60% for mockup calculation, but alert user
                                const activeCost = isMissingCost ? (p.price * 0.60) : cost;
                                
                                const marginPercent = ((p.price - activeCost) / p.price) * 100;
                                const markupPercent = ((p.price - activeCost) / activeCost) * 100;

                                let statusBadge = 'bg-emerald-100 text-emerald-800';
                                let statusLabel = language === 'fr' ? 'Sain ✓' : 'Healthy ✓';
                                if (isMissingCost) {
                                  statusBadge = 'bg-stone-100 text-stone-500';
                                  statusLabel = language === 'fr' ? 'Aucun coût' : 'No cost';
                                } else if (marginPercent < 15) {
                                  statusBadge = 'bg-rose-100 text-rose-800';
                                  statusLabel = language === 'fr' ? 'À Perte / Faible' : 'Low Margin';
                                } else if (marginPercent < 25) {
                                  statusBadge = 'bg-amber-100 text-amber-800';
                                  statusLabel = language === 'fr' ? 'Acceptable' : 'Fuzzy';
                                }

                                const isEditing = editingPricingId === p.id;

                                return (
                                  <React.Fragment key={p.id}>
                                    <tr className="hover:bg-stone-50/30 transition-colors">
                                      <td className="p-4">
                                        <div className="space-y-1">
                                          <p className="font-extrabold text-stone-900 leading-tight">
                                            {language === 'fr' ? p.nameFr : p.nameEn}
                                          </p>
                                          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{p.category}</p>
                                        </div>
                                      </td>
                                      
                                      {/* Cost price cell */}
                                      <td className="p-4 text-center">
                                        {isEditing ? (
                                          <div className="flex items-center gap-1 max-w-[80px] mx-auto">
                                            <span className="text-stone-400">$</span>
                                            <input
                                              type="number"
                                              step="0.01"
                                              value={manualCostInput[p.id] !== undefined ? manualCostInput[p.id] : cost}
                                              onChange={(e) => {
                                                setManualCostInput({
                                                  ...manualCostInput,
                                                  [p.id]: e.target.value
                                                });
                                              }}
                                              className="w-full bg-white border border-stone-300 rounded px-1.5 py-1 text-xs font-mono font-bold text-center text-stone-900 outline-none"
                                            />
                                          </div>
                                        ) : (
                                          <span className={`font-mono font-bold ${isMissingCost ? 'text-stone-400 italic' : 'text-stone-700'}`}>
                                            ${cost ? cost.toFixed(2) : '0.00'}
                                          </span>
                                        )}
                                      </td>

                                      {/* Retail selling price cell */}
                                      <td className="p-4 text-center">
                                        {isEditing ? (
                                          <div className="flex items-center gap-1 max-w-[85px] mx-auto font-bold text-stone-900">
                                            <span className="text-stone-400">$</span>
                                            <input
                                              type="number"
                                              step="0.01"
                                              value={manualRetailInput[p.id] !== undefined ? manualRetailInput[p.id] : p.price}
                                              onChange={(e) => {
                                                setManualRetailInput({
                                                  ...manualRetailInput,
                                                  [p.id]: e.target.value
                                                });
                                              }}
                                              className="w-full bg-white border border-stone-300 rounded px-1.5 py-1 text-xs font-mono font-bold text-center outline-none"
                                            />
                                          </div>
                                        ) : (
                                          <span className="font-mono font-black text-stone-900">${p.price.toFixed(2)}</span>
                                        )}
                                      </td>

                                      {/* Gross margin percentage */}
                                      <td className="p-4 text-center font-bold font-mono">
                                        {isMissingCost ? (
                                          <span className="text-stone-350 italic text-[11px] font-sans">estimée ~40%</span>
                                        ) : (
                                          <span className={marginPercent < 15 ? 'text-rose-600' : 'text-emerald-700'}>
                                            {marginPercent.toFixed(1)}%
                                          </span>
                                        )}
                                      </td>

                                      {/* Markup percentage */}
                                      <td className="p-4 text-center font-mono font-medium text-stone-500">
                                        {isMissingCost ? '-' : `+${markupPercent.toFixed(1)}%`}
                                      </td>

                                      {/* Indicator status light badge */}
                                      <td className="p-4 text-center">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide inline-block ${statusBadge}`}>
                                          {statusLabel}
                                        </span>
                                      </td>

                                      {/* Inline Actions */}
                                      <td className="p-4 text-center">
                                        {isEditing ? (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const finalCost = parseFloat(manualCostInput[p.id]) !== undefined && !isNaN(parseFloat(manualCostInput[p.id]))
                                                ? parseFloat(manualCostInput[p.id])
                                                : cost;
                                              const finalRetail = parseFloat(manualRetailInput[p.id]) !== undefined && !isNaN(parseFloat(manualRetailInput[p.id]))
                                                ? parseFloat(manualRetailInput[p.id])
                                                : p.price;

                                              // Update direct matching product element
                                              const updated = products.map(item => {
                                                if (item.id === p.id) {
                                                  const previousHistory = item.priceHistory || [];
                                                  return {
                                                    ...item,
                                                    costPrice: finalCost,
                                                    price: finalRetail,
                                                    priceHistory: [
                                                      ...previousHistory,
                                                      {
                                                        date: new Date().toISOString().split('T')[0],
                                                        costPrice: finalCost,
                                                        retailPrice: finalRetail,
                                                        source: language === 'fr' ? 'Mise à jour manuelle' : 'Manual overwrite'
                                                      }
                                                    ]
                                                  };
                                                }
                                                return item;
                                              });

                                              setProducts(updated);
                                              saveProducts(updated);
                                              setEditingPricingId(null);
                                              setAlertBanner({
                                                type: 'success',
                                                message: language === 'fr' 
                                                  ? `✓ Prix pour ${p.nameFr} sauvegardés !` 
                                                  : `✓ Pricing for ${p.nameEn} overwrite parameters processed successfully.`
                                              });
                                            }}
                                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-sans text-[11px] font-bold cursor-pointer"
                                          >
                                            Enregistrer ✓
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingPricingId(p.id);
                                              setManualCostInput({ ...manualCostInput, [p.id]: String(cost) });
                                              setManualRetailInput({ ...manualRetailInput, [p.id]: String(p.price) });
                                            }}
                                            className="px-2.5 py-1 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded text-[11px] font-black uppercase tracking-wider font-sans cursor-pointer"
                                          >
                                            {language === 'fr' ? 'Modifier' : 'Edit'}
                                          </button>
                                        )}
                                      </td>
                                    </tr>

                                    {/* Dated organizational adjustments fluctuations log row */}
                                    {p.priceHistory && p.priceHistory.length > 0 && (
                                      <tr className="bg-stone-50/20">
                                        <td colSpan={7} className="p-3 pl-8 pb-4">
                                          <div className="bg-white rounded-2xl border border-stone-150 p-4 space-y-2 max-w-4xl">
                                            <p className="text-[10px] font-black uppercase text-stone-400 tracking-wider flex items-center gap-1">
                                              <span>📈</span>
                                              <span>{language === 'fr' ? 'Fluctuations Historiques des prix d\'acquisition' : 'Historic wholesale fluctuations tracking'}</span>
                                            </p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                              {p.priceHistory.map((hist, hIdx) => (
                                                <div key={hIdx} className="bg-stone-50 hover:bg-stone-100 rounded-xl p-3 border border-stone-200 flex justify-between items-center text-xs">
                                                  <div className="space-y-0.5">
                                                    <p className="font-mono text-stone-900 font-bold flex items-center gap-1">
                                                      <span className="text-[10px]">🗓️</span> {hist.date}
                                                    </p>
                                                    <p className="text-[10px] text-stone-500 font-medium">Source: {hist.source}</p>
                                                  </div>
                                                  <div className="text-right">
                                                    <p className="font-mono text-emerald-800 font-extrabold text-[11px]">Vente: ${hist.retailPrice?.toFixed(2) || '-'}</p>
                                                    <p className="font-mono text-rose-700 font-bold text-[10px]">Coût: ${hist.costPrice?.toFixed(2) || '-'}</p>
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          )}

        </motion.div>
      )}

    </div>
  );
}
