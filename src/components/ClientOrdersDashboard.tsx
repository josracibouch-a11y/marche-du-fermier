import React, { useState } from 'react';
import { Product, ClientRequest } from '../types';
import { 
  ShieldCheck, PackagePlus, Mail, Upload, FileSpreadsheet, Plus, Trash2, ArrowRight
} from 'lucide-react';

interface ClientOrdersDashboardProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

export const ClientOrdersDashboard: React.FC<ClientOrdersDashboardProps> = ({ products, setProducts }) => {
  const [activeTab, setActiveTab] = useState<'vault' | 'requests' | 'combo'>('vault');
  
  // Dummy Client Requests
  const [requests, setRequests] = useState<ClientRequest[]>([
    { id: 'req1', clientId: 'CLI100', clientName: 'Joseph Bouchard', date: '2026-06-12', subject: 'Strawberry Request', message: 'Hello, can you add an extra basket of strawberries to my order this week?', status: 'pending' },
    { id: 'req2', clientId: 'CLI101', clientName: 'Amelie Tremblay', date: '2026-06-13', subject: 'Custom Pack', message: 'I was wondering if you could make a special soup combo pack with carrots, onions, and asparagus.', status: 'pending' }
  ]);

  // Combo Maker State
  const [comboName, setComboName] = useState('');
  const [comboPrice, setComboPrice] = useState('');
  const [comboStock, setComboStock] = useState('10');
  const [selectedItems, setSelectedItems] = useState<{productId: string, quantity: number}[]>([]);

  // Add to Combo
  const handleAddToCombo = (productId: string) => {
    const existing = selectedItems.find(i => i.productId === productId);
    if (existing) {
      setSelectedItems(selectedItems.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setSelectedItems([...selectedItems, { productId, quantity: 1 }]);
    }
  };

  const handleRemoveFromCombo = (productId: string) => {
    setSelectedItems(selectedItems.filter(i => i.productId !== productId));
  };

  const handleCreateCombo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comboName || !comboPrice || selectedItems.length === 0) return;

    // Optional: deduct physical stock right now or later. We'll leave it as virtual stock for now.
    const newCombo: Product = {
      id: `combo-${Date.now()}`,
      nameEn: comboName,
      nameFr: comboName,
      descriptionEn: `A custom combo pack containing ${selectedItems.length} different items.`,
      descriptionFr: `Un paquet combo personnalisé contenant ${selectedItems.length} articles différents.`,
      category: 'Combo Pack',
      price: Number(comboPrice),
      unitEn: 'pack',
      unitFr: 'paquet',
      stock: Number(comboStock),
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600',
      rating: 5.0,
      featured: true,
      isBundle: true,
      bundleItems: selectedItems
    };

    setProducts(prev => [newCombo, ...prev]);
    alert(`Combo Pack "${comboName}" created successfully!`);
    setComboName('');
    setComboPrice('');
    setComboStock('10');
    setSelectedItems([]);
  };

  const approveRequest = (id: string) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'approved' } : r));
  };

  const denyRequest = (id: string) => {
    setRequests(requests.map(r => r.id === id ? { ...r, status: 'denied' } : r));
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
        <div>
          <h4 className="font-display font-extrabold text-xl text-stone-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            Product Order Management Engine
          </h4>
          <p className="text-xs text-stone-500 font-medium mt-1">SOHO Vault, Client Requests, & Combo Packs</p>
        </div>
        <div className="flex bg-stone-100 p-1 rounded-full overflow-hidden">
          <button 
            onClick={() => setActiveTab('vault')} 
            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 ${activeTab === 'vault' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'}`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Receipts Vault
          </button>
          <button 
            onClick={() => setActiveTab('requests')} 
            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 ${activeTab === 'requests' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'}`}
          >
            <Mail className="w-3.5 h-3.5" /> Client Requests
          </button>
          <button 
            onClick={() => setActiveTab('combo')} 
            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 ${activeTab === 'combo' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'}`}
          >
            <PackagePlus className="w-3.5 h-3.5" /> Combo Maker
          </button>
        </div>
      </div>

      {/* VAULT TAB */}
      {activeTab === 'vault' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm">
            <h5 className="font-display font-bold text-lg text-stone-900 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-emerald-600" />
              Upload Supplier Receipt
            </h5>
            <div className="border-2 border-dashed border-stone-200 rounded-2xl p-8 text-center hover:bg-stone-50 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-stone-400 mx-auto mb-3" />
              <p className="text-sm font-bold text-stone-700">Click or drag receipt image here</p>
              <p className="text-xs text-stone-400 mt-1">Optical Character Recognition (OCR) will extract wholesale costs</p>
            </div>
            <div className="mt-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
              <h6 className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 mb-2">Vault Mathematics Engine</h6>
              <p className="text-xs text-emerald-700 leading-relaxed">
                When a receipt is scanned, the SOHO terminal links the vendor's wholesale cost to your physical inventory. It automatically calculates the optimal retail margin and adjusts physical stock counts.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm">
            <h5 className="font-display font-bold text-lg text-stone-900 mb-4">Recent Vault Logs</h5>
            <div className="space-y-3">
              {[1, 2, 3].map((_, i) => (
                <div key={i} className="flex justify-between items-center p-3 border border-stone-100 rounded-xl hover:bg-stone-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center font-bold">V</div>
                    <div>
                      <p className="text-xs font-bold text-stone-800">Bleuetière Macamic - Receipt #{1042 + i}</p>
                      <p className="text-[10px] text-stone-500">Processed by Vault Engine</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded">Approved</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* REQUESTS TAB */}
      {activeTab === 'requests' && (
        <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm">
           <h5 className="font-display font-bold text-lg text-stone-900 mb-6 flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-600" />
            Client Special Requests
          </h5>
          <div className="space-y-4">
            {requests.map(req => (
              <div key={req.id} className="border border-stone-200 rounded-2xl p-5 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h6 className="font-bold text-sm text-stone-900">{req.subject}</h6>
                    <p className="text-[10px] text-stone-500 uppercase tracking-widest">{req.clientName} ({req.clientId}) • {req.date}</p>
                  </div>
                  {req.status === 'pending' ? (
                     <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded">Pending Review</span>
                  ) : req.status === 'approved' ? (
                     <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded">Approved</span>
                  ) : (
                     <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-1 rounded">Denied</span>
                  )}
                </div>
                <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-xl italic border border-stone-100">
                  "{req.message}"
                </p>
                {req.status === 'pending' && (
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => approveRequest(req.id)} className="px-4 py-1.5 bg-stone-900 text-white text-[10px] font-bold uppercase tracking-wider rounded-lg hover:bg-emerald-600 transition-colors">
                      Approve & Reply
                    </button>
                    <button onClick={() => denyRequest(req.id)} className="px-4 py-1.5 bg-white text-stone-500 border border-stone-200 text-[10px] font-bold uppercase tracking-wider rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors">
                      Deny
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COMBO MAKER TAB */}
      {activeTab === 'combo' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-8 bg-white rounded-3xl border border-stone-200 p-6 shadow-sm overflow-hidden flex flex-col">
            <h5 className="font-display font-bold text-lg text-stone-900 mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              Select Base Products
            </h5>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[500px] pr-2">
              {products.filter(p => !p.isBundle).map(pr => (
                <div key={pr.id} onClick={() => handleAddToCombo(pr.id)} className="border border-stone-200 rounded-xl p-3 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-colors flex flex-col items-center text-center group">
                  <div className="w-16 h-16 rounded-full overflow-hidden mb-2">
                    <img src={pr.imageUrl} alt={pr.nameEn} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <span className="text-xs font-bold text-stone-800 line-clamp-1">{pr.nameEn}</span>
                  <span className="text-[10px] text-stone-500">${pr.price.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-stone-900 rounded-3xl p-6 shadow-xl flex flex-col">
            <h5 className="font-display font-bold text-lg text-white mb-6 flex items-center gap-2">
              <PackagePlus className="w-5 h-5 text-indigo-400" />
              Combo Pack Generator
            </h5>
            
            <div className="flex-1 space-y-4 mb-6 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
              {selectedItems.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-stone-500 text-xs italic">No products added yet.</p>
                  <p className="text-stone-600 text-[10px] mt-1">Click products on the left to add them to the combo bundle.</p>
                </div>
              ) : (
                selectedItems.map((item, idx) => {
                  const p = products.find(prod => prod.id === item.productId);
                  return (
                    <div key={idx} className="flex justify-between items-center bg-stone-800 p-3 rounded-xl border border-stone-700">
                      <div className="flex items-center gap-3">
                        <span className="bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">x{item.quantity}</span>
                        <span className="text-xs text-stone-300 font-medium truncate max-w-[120px]">{p?.nameEn}</span>
                      </div>
                      <button onClick={() => handleRemoveFromCombo(item.productId)} className="text-stone-500 hover:text-red-400">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleCreateCombo} className="space-y-4 pt-4 border-t border-stone-800 mt-auto">
              <div>
                <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">Combo Name</label>
                <input required type="text" value={comboName} onChange={(e)=>setComboName(e.target.value)} className="w-full bg-stone-800 border border-stone-700 text-white px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500" placeholder="Ex: Summer Harvest Bundle" />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">Bundle Price</label>
                  <input required type="number" step="0.01" value={comboPrice} onChange={(e)=>setComboPrice(e.target.value)} className="w-full bg-stone-800 border border-stone-700 text-white px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500" placeholder="$" />
                </div>
                <div className="w-20">
                  <label className="block text-[9px] font-bold text-stone-400 uppercase tracking-widest mb-1">Stock</label>
                  <input required type="number" value={comboStock} onChange={(e)=>setComboStock(e.target.value)} className="w-full bg-stone-800 border border-stone-700 text-white px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-indigo-500" placeholder="10" />
                </div>
              </div>
              <button disabled={selectedItems.length === 0} type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-stone-800 disabled:text-stone-600 disabled:cursor-not-allowed text-white font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all mt-2 flex items-center justify-center gap-2">
                Generate Combo Pack <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
