import React, { useState } from 'react';
import { 
  ShoppingBag, Home, Package, Layers, Users, QrCode, MapPin, 
  Settings, HelpCircle, ArrowUpRight, TrendingUp, Inbox, 
  UserCircle, ChevronDown, CheckCircle2, AlertTriangle 
} from 'lucide-react';
import { ShopifyAdminSettings } from './ShopifyAdminSettings';

interface ShopifySourcingTerminalProps {
  clientOrdersNode?: React.ReactNode;
  productInventoryNode?: React.ReactNode;
}

export const ShopifySourcingTerminal: React.FC<ShopifySourcingTerminalProps> = ({ clientOrdersNode, productInventoryNode }) => {
  const [activeMenu, setActiveMenu] = useState<'home' | 'settings' | 'client_orders' | 'product_inventory' | 'stock_counter' | 'suppliers' | 'self'>('home');

  const salesChartData = [
    { hour: '08:00', height: 'h-6' },
    { hour: '10:00', height: 'h-24' },
    { hour: '12:00', height: 'h-14' },
    { hour: '14:00', height: 'h-32' },
    { hour: '16:00', height: 'h-20' },
    { hour: '18:00', height: 'h-5' },
    { hour: '20:00', height: 'h-8' },
    { hour: '22:00', height: 'h-16' },
    { hour: '00:00', height: 'h-12' },
  ];

  return (
    <div className="bg-[#f8fafc] rounded-3xl border border-stone-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[800px] w-full font-sans">
      
      {/* MAIN CONTENT AREA */}
      <div className="flex-1 bg-[#f8fafc] flex flex-col h-full min-h-[800px] overflow-y-auto">
        
        {/* Top Header */}
        <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Shopify Admin Workspace</span>
          </div>
          <div className="flex items-center space-x-2 text-[10px] font-semibold text-slate-500 border border-slate-200 px-3 py-1 rounded-full">
            <UserCircle className="w-3.5 h-3.5" />
            <span>Terminal Connecté: <strong className="text-slate-800">Bureau De Susie</strong> <span className="text-emerald-600 font-bold bg-emerald-50 px-1 rounded ml-1">PROPRIÉTAIRE</span></span>
          </div>
        </div>

        {/* HORIZONTAL SOHO TAB BAR */}
        <div className="bg-white border-b border-slate-200 px-8 py-3 flex items-center gap-2 overflow-x-auto hide-scrollbar shrink-0">
          {[
            { id: 'home', label: 'Overview / SOHO', icon: <Home className="w-4 h-4" /> },
            { id: 'product_inventory', label: 'Product Inventory Management', icon: <Layers className="w-4 h-4" /> },
            { id: 'client_orders', label: 'Product Order Management', icon: <Package className="w-4 h-4" /> },
            { id: 'suppliers', label: 'Productions & Suppliers', icon: <Users className="w-4 h-4" /> },
            { id: 'stock_counter', label: 'Stock Counter', icon: <QrCode className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveMenu(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeMenu === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Content Body */}
        <div className="p-8 flex-1">
          {activeMenu === 'settings' ? (
            <div className="animate-in fade-in duration-300">
              <ShopifyAdminSettings />
            </div>
          ) : activeMenu === 'client_orders' && clientOrdersNode ? (
            <div className="animate-in fade-in duration-300">
              {clientOrdersNode}
            </div>
          ) : activeMenu === 'product_inventory' && productInventoryNode ? (
            <div className="animate-in fade-in duration-300">
              {productInventoryNode}
            </div>
          ) : activeMenu === 'stock_counter' ? (
            <div className="animate-in fade-in duration-300 py-20 text-center text-slate-400">
              Stock Counter Application Container
            </div>
          ) : activeMenu === 'suppliers' ? (
            <div className="animate-in fade-in duration-300 py-20 text-center text-slate-400">
              Supplier Directory Container
            </div>
          ) : activeMenu === 'self' ? (
            <div className="animate-in fade-in duration-300 py-20 text-center text-slate-400">
              Self / Profile Settings Container
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* HERO BANNER */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="absolute right-0 bottom-0 top-0 w-1/2 bg-radial from-emerald-500/10 via-transparent to-transparent pointer-events-none"></div>
                <div className="relative z-10 space-y-2 max-w-xl">
                  <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-900/50 uppercase tracking-widest">
                    SOHO WAREHOUSE HUB
                  </span>
                  <h1 className="text-3xl font-extrabold tracking-tight text-white">
                    Shopify Sourcing Operating Terminal
                  </h1>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Fully synchronized data. Operational parameters connect user profiles to physical inventory logs, metafields tables, and vector barcodes.
                  </p>
                </div>
                <div className="flex gap-3 relative z-10 w-full md:w-auto">
                  <button className="flex-1 md:flex-none bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-extrabold text-xs px-5 py-3 rounded-xl shadow-lg shadow-emerald-900/20 flex items-center justify-center space-x-2 transition cursor-pointer">
                    <span>Scan Code</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button className="flex-1 md:flex-none bg-transparent hover:bg-slate-800 text-white border border-slate-700 font-bold text-xs px-5 py-3 rounded-xl transition cursor-pointer">
                    Sourced Products
                  </button>
                </div>
              </div>

              {/* STATS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Today Sales</span>
                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">$4,099.68</h3>
                  <div className="mt-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 inline-block px-2 py-0.5 rounded-full">+12.4% vs yest</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Core Orders Badge</span>
                    <Inbox className="w-4 h-4 text-blue-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">154 Orders</h3>
                  <div className="mt-2 text-[10px] font-bold text-blue-600 bg-blue-50 inline-block px-2 py-0.5 rounded-full">96% fulfilled</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Products Sourced</span>
                    <Package className="w-4 h-4 text-stone-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">3 Cataloged</h3>
                  <div className="mt-2 text-[10px] font-bold text-stone-600 bg-stone-100 inline-block px-2 py-0.5 rounded-full border border-stone-200">2 active live</div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned Staff Operators</span>
                    <Users className="w-4 h-4 text-amber-500" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">4 Clerks</h3>
                  <div className="mt-2 text-[10px] font-bold text-amber-700 bg-amber-50 inline-block px-2 py-0.5 rounded-full">Active ledger logins</div>
                </div>
              </div>

              {/* MAIN DATA GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Profile Widget */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-12 h-12 rounded-full border border-slate-200 bg-amber-400 flex items-center justify-center text-amber-900 font-bold text-xl">
                      S
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-800 leading-tight">Bureau De Susie</h4>
                      <p className="text-[10px] text-slate-500">PROPRIÉTAIRE</p>
                    </div>
                    <div className="ml-auto text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded text-center">
                      Store<br/>Owner
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-y border-slate-100 py-4 mb-6 text-center">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Last Order</span>
                      <span className="block text-xs font-bold text-slate-800 mt-1">6 days ago</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Total Spent</span>
                      <span className="block text-xs font-bold text-slate-800 mt-1">$543.45</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Avg Order</span>
                      <span className="block text-xs font-bold text-slate-800 mt-1">$65.54</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Order #11982</span>
                    <div className="flex space-x-1.5">
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">Paid</span>
                      <span className="text-[9px] font-bold text-white bg-slate-800 px-2 py-0.5 rounded">Fulfilled</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-h-[140px] rounded-xl overflow-hidden relative">
                    <img src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=500&q=60" alt="Ceramic Vase" className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                </div>

                {/* Sales Chart Widget */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Sales Register</span>
                      <h3 className="text-3xl font-black text-slate-800 tracking-tight mt-1">$4,099.68</h3>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">Today</span>
                  </div>

                  <div className="flex-1 flex flex-col justify-end">
                    <div className="flex items-end justify-between space-x-2 h-40 border-b border-slate-100 pb-2 mb-2">
                      {salesChartData.map((bar, i) => (
                        <div key={i} className="flex flex-col items-center flex-1 space-y-2">
                          <div className={`w-full bg-blue-500 rounded-t-md ${bar.height} transition-all duration-500 hover:bg-blue-400 cursor-pointer`}></div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between px-1">
                      {salesChartData.map((bar, i) => (
                        <span key={i} className="text-[8px] font-bold text-slate-400">{bar.hour}</span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-6">
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Gross Orders</span>
                      <span className="block text-sm font-bold text-slate-800 mt-0.5">$3,209.00</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-slate-400 uppercase">Returns Count</span>
                      <span className="block text-sm font-bold text-slate-800 mt-0.5">$109.32</span>
                    </div>
                    <div>
                      <span className="block text-[9px] font-bold text-emerald-600 uppercase">Total Sales Net</span>
                      <span className="block text-sm font-bold text-emerald-600 mt-0.5">$3,099.68</span>
                    </div>
                  </div>
                </div>

                {/* Fulfillment Widget */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col space-y-6">
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Fulfillment Crew <span className="text-slate-300 font-normal">| Status Controls</span></h3>
                    
                    <div className="space-y-4">
                      {[
                        { name: 'Nadia Ray', role: 'Manager Retail', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80', status: 'Unfulfilled', bg: 'bg-amber-100', text: 'text-amber-700' },
                        { name: 'Khadija Munoz', role: 'Spec. Warehouse', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330', status: 'Fulfilled', bg: 'bg-slate-800', text: 'text-white' },
                        { name: 'Fabian Greene', role: 'Sourcing Specialist', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e', status: 'Fulfilled', bg: 'bg-slate-800', text: 'text-white' },
                      ].map((crew, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <img src={`${crew.img}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`} alt={crew.name} className="w-10 h-10 rounded-full border border-slate-200" />
                            <div>
                              <p className="text-sm font-bold text-slate-800 leading-tight">{crew.name}</p>
                              <p className="text-[10px] text-slate-500">{crew.role}</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full ${crew.bg} ${crew.text}`}>{crew.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col justify-end">
                    <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
                      <div className="flex items-center space-x-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">Low Stock Registry Warnings</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-amber-100">
                          <span className="text-[11px] font-bold text-amber-900 truncate pr-2">Minimalist Ceramic...</span>
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-center leading-tight">42<br/><span className="text-[8px] font-normal">units</span></span>
                        </div>
                        <div className="flex justify-between items-center bg-white p-2 rounded-lg border border-amber-100">
                          <span className="text-[11px] font-bold text-amber-900 truncate pr-2">Earth-Fired Espress...</span>
                          <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-center leading-tight">30<br/><span className="text-[8px] font-normal">units</span></span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
