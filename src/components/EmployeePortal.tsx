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

export default function EmployeePortal({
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
  const [activePortal, setActivePortal] = useState<'employee'>('employee');
  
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
        </div>
  );
}