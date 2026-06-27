import { useState, FormEvent } from 'react';
import { 
  AlertTriangle, 
  Package, 
  Plus, 
  Minus, 
  Search, 
  SlidersHorizontal, 
  TrendingDown, 
  Layers, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Clock, 
  RotateCcw, 
  X, 
  CheckCircle2, 
  AlertCircle,
  Download
} from 'lucide-react';
import { StockItem, StockLog, Cabin, StaffMember } from '../types';

interface StockViewProps {
  stockList: StockItem[];
  stockLogs: StockLog[];
  cabins: Cabin[];
  staffList: StaffMember[];
  onAddProduct: (product: Omit<StockItem, 'id' | 'lastSuppliedDate'>) => void;
  onReplenishProduct: (id: string, amount: number) => void;
  onRecordUsage: (itemId: string, qty: number, staffName: string, cabinId: string) => boolean;
}

export default function StockView({
  stockList,
  stockLogs,
  cabins,
  staffList,
  onAddProduct,
  onReplenishProduct,
  onRecordUsage,
}: StockViewProps) {
  // Navigation tabs inside Stock component
  const [stockSubTab, setStockSubTab] = useState<'inventory' | 'history'>('inventory');

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');

  // Modals / Dialogs visibility state
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showUsageModal, setShowUsageModal] = useState(false);
  const [selectedUsageItem, setSelectedUsageItem] = useState<StockItem | null>(null);
  const [showReplenishModal, setShowReplenishModal] = useState(false);
  const [selectedReplenishItem, setSelectedReplenishItem] = useState<StockItem | null>(null);

  // Form input states
  // 1. Add Product
  const [newProdName, setNewProdName] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<'Soin Visage' | 'Huiles' | 'Onglerie' | 'Consommables' | 'Coiffure'>('Soin Visage');
  const [newProdQuantity, setNewProdQuantity] = useState(1);
  const [newProdMinThreshold, setNewProdMinThreshold] = useState(3);
  const [newProdUnit, setNewProdUnit] = useState('flacons');
  const [newProdLocation, setNewProdLocation] = useState<'Kinshasa' | 'Lubumbashi'>('Kinshasa');
  const [newProdPrice, setNewProdPrice] = useState(25);

  // 2. Consume / Usage Form
  const [usageQty, setUsageQty] = useState(1);
  const [usageStaffName, setUsageStaffName] = useState('');
  const [usageCabinId, setUsageCabinId] = useState('');
  const [usageError, setUsageError] = useState('');

  // 3. Replenish Form
  const [replenishQty, setReplenishQty] = useState(1);

  // Success indicator triggers
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const handleExportCSV = () => {
    if (stockLogs.length === 0) {
      triggerToast("Aucun log d'utilisation en stock à exporter.");
      return;
    }
    const headers = ['Mouvement ID', 'Date', 'Produit', 'Quantite', 'Unite', 'Praticien', 'Cabine'];
    const rows = stockLogs.map(log => [
      log.id,
      log.date,
      `"${log.itemName.replace(/"/g, '""')}"`,
      log.quantityUsed,
      `"${log.unit.replace(/"/g, '""')}"`,
      `"${log.staffName.replace(/"/g, '""')}"`,
      `"${(log.cabinName || 'Usage Général').replace(/"/g, '""')}"`
    ]);
    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `rapport_stock_siiou_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Audit CSV exporté avec succès !");
  };

  // Handler submissions
  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdBrand.trim() || !newProdUnit.trim()) return;

    onAddProduct({
      name: newProdName,
      brand: newProdBrand,
      category: newProdCategory,
      quantity: Number(newProdQuantity),
      minThreshold: Number(newProdMinThreshold),
      unit: newProdUnit,
      location: newProdLocation,
      price: Number(newProdPrice),
    });

    triggerToast(`Produit "${newProdName}" enregistré avec succès.`);
    setShowAddProductModal(false);

    // Reset fields
    setNewProdName('');
    setNewProdBrand('');
    setNewProdCategory('Soin Visage');
    setNewProdQuantity(1);
    setNewProdMinThreshold(3);
    setNewProdUnit('flacons');
    setNewProdLocation('Kinshasa');
    setNewProdPrice(25);
  };

  const handleUsageSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUsageItem) return;
    if (usageQty <= 0) {
      setUsageError('La quantité doit être supérieure à 0.');
      return;
    }
    if (usageQty > selectedUsageItem.quantity) {
      setUsageError(`Stock insuffisant. Quantité maximale disponible : ${selectedUsageItem.quantity} ${selectedUsageItem.unit}.`);
      return;
    }
    if (!usageStaffName) {
      setUsageError('Veuillez sélectionner un membre du personnel.');
      return;
    }
    if (!usageCabinId) {
      setUsageError('Veuillez sélectionner une cabine.');
      return;
    }

    const success = onRecordUsage(selectedUsageItem.id, usageQty, usageStaffName, usageCabinId);
    if (success) {
      triggerToast(`${usageQty} ${selectedUsageItem.unit} de "${selectedUsageItem.name}" consommé(s) en cabine.`);
      setShowUsageModal(false);
      setSelectedUsageItem(null);
      setUsageQty(1);
      setUsageStaffName('');
      setUsageCabinId('');
      setUsageError('');
    } else {
      setUsageError('Échec de l\'enregistrement de consommation.');
    }
  };

  const handleReplenishSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedReplenishItem) return;
    if (replenishQty <= 0) return;

    onReplenishProduct(selectedReplenishItem.id, replenishQty);
    triggerToast(`Stock de "${selectedReplenishItem.name}" réapprovisionné de +${replenishQty} ${selectedReplenishItem.unit}.`);
    setShowReplenishModal(false);
    setSelectedReplenishItem(null);
    setReplenishQty(1);
  };

  // Computations
  const criticalItems = stockList.filter(item => item.quantity <= item.minThreshold);
  const totalStockValue = stockList.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0);
  
  // Filter products
  const filteredStock = stockList.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesLocation = selectedLocation === 'All' || item.location === selectedLocation;
    return matchesSearch && matchesCategory && matchesLocation;
  });

  return (
    <div className="space-y-8 animate-fade-in w-full pb-10">
      
      {/* Toast Notification helper */}
      {toastMessage && (
        <div id="stock-toast" className="fixed bottom-5 right-5 bg-luxury-charcoal border border-luxury-gold/50 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 z-[150] max-w-md animate-fade-in">
          <CheckCircle2 size={18} className="text-luxury-accent" />
          <div className="text-xs font-semibold">{toastMessage}</div>
        </div>
      )}

      {/* Header Stat Bento Cards Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat Card 1: Total items */}
        <div className="bg-white p-5 rounded-lg border border-luxury-gold/40 flex items-center justify-between shadow-xs">
          <div className="space-y-2">
            <span className="text-[10px] text-luxury-gold-dark font-sans font-bold tracking-widest uppercase block">
              Produits Uniques
            </span>
            <span className="font-display text-3xl font-light text-luxury-charcoal block">
              {stockList.length}
            </span>
          </div>
          <div className="w-12 h-12 rounded-full bg-luxury-ivory border border-luxury-gold/30 flex items-center justify-center">
            <Package className="text-luxury-gold-dark w-5 h-5" />
          </div>
        </div>

        {/* Stat Card 2: Alerts */}
        <div className={`p-5 rounded-lg border transition-colors flex items-center justify-between shadow-xs ${
          criticalItems.length > 0 
            ? 'bg-rose-50/50 border-rose-200 animate-pulse-subtle' 
            : 'bg-white border-luxury-gold/40'
        }`}>
          <div className="space-y-2">
            <span className="text-[10px] text-luxury-gold-dark font-sans font-bold tracking-widest uppercase block">
              Alertes de Seuil
            </span>
            <span className={`font-display text-3xl font-light block ${
              criticalItems.length > 0 ? 'text-luxury-accent font-semibold' : 'text-luxury-charcoal'
            }`}>
              {criticalItems.length}
            </span>
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${
            criticalItems.length > 0 
              ? 'bg-rose-100/50 border-rose-300 text-luxury-accent' 
              : 'bg-luxury-ivory border-luxury-gold/30 text-rose-300'
          }`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Stat Card 3: Asset value */}
        <div className="bg-white p-5 rounded-lg border border-luxury-gold/40 flex items-center justify-between shadow-xs">
          <div className="space-y-2">
            <span className="text-[10px] text-luxury-gold-dark font-sans font-bold tracking-widest uppercase block">
              Valeur du Stock
            </span>
            <span className="font-display text-3xl font-light text-luxury-charcoal block">
              {totalStockValue.toLocaleString()} $
            </span>
          </div>
          <div className="w-12 h-12 rounded-full bg-luxury-ivory border border-luxury-gold/30 flex items-center justify-center">
            <DollarSign className="text-luxury-gold-dark w-5 h-5" />
          </div>
        </div>

        {/* Stat Card 4: Action button triggering add directly */}
        <div className="bg-luxury-charcoal p-5 rounded-lg border border-luxury-gold/30 flex flex-col justify-between shadow-md">
          <div className="text-white/80 font-sans text-xs flex items-center gap-2">
            <Package size={14} className="text-luxury-gold" />
            <span>Missions d'Approvisionnement</span>
          </div>
          <button
            id="btn-add-stock-product"
            onClick={() => setShowAddProductModal(true)}
            className="w-full mt-3 bg-luxury-gold text-luxury-charcoal hover:bg-white hover:text-black py-2 rounded font-sans text-[10px] font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-1.5"
          >
            <Plus size={14} />
            Nouveau Produit
          </button>
        </div>
      </div>

      {/* Critical Stock Alerts Center Section */}
      {criticalItems.length > 0 && (
        <div id="critical-stock-banner" className="bg-red-50/50 border border-luxury-accent/30 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-luxury-accent">
            <AlertTriangle size={18} className="animate-bounce" />
            <h3 className="font-sans text-[11px] font-bold tracking-widest uppercase">
              Alerte de Ravitaillement – Niveau Critique atteint
            </h3>
          </div>
          <p className="font-sans text-xs text-neutral-600">
            Les consommables ou produits de soins cosmétiques suivants sont tombés sous le seuil d'alerte défini. Veuillez passer commande immédiatement pour éviter les ruptures en cabine.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
            {criticalItems.map(item => (
              <div key={item.id} className="bg-white p-4 rounded-lg border border-rose-200/80 shadow-xs flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-luxury-charcoal line-clamp-1">{item.name}</div>
                  <div className="text-[10px] text-neutral-500 font-mono flex items-center gap-1">
                    <MapPin size={10} />
                    <span>Salon : {item.location} ({item.brand})</span>
                  </div>
                  <div className="text-[11px] font-semibold text-rose-600 pt-0.5">
                    Seulement {item.quantity} / {item.minThreshold} {item.unit} restant(s)!
                  </div>
                </div>
                <button
                  id={`btn-replenish-${item.id}`}
                  onClick={() => {
                    setSelectedReplenishItem(item);
                    setShowReplenishModal(true);
                  }}
                  className="bg-luxury-charcoal hover:bg-luxury-accent text-white hover:text-white text-[9px] font-bold uppercase tracking-wider py-1.5 px-3 rounded transition-all"
                >
                  Rapprovisionner
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Component Tabs bar */}
      <div className="flex border-b border-luxury-gold/30">
        <button
          id="tab-inventory-inventory"
          onClick={() => setStockSubTab('inventory')}
          className={`py-3 px-6 font-sans text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            stockSubTab === 'inventory'
              ? 'border-luxury-accent text-luxury-charcoal'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Inventaire Actuel
        </button>
        <button
          id="tab-inventory-history"
          onClick={() => setStockSubTab('history')}
          className={`py-3 px-6 font-sans text-xs font-bold uppercase tracking-wider transition-all border-b-2 ${
            stockSubTab === 'history'
              ? 'border-luxury-accent text-luxury-charcoal'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Historique d'Utilisation Cabine ({stockLogs.length})
        </button>
      </div>

      {stockSubTab === 'inventory' ? (
        <div className="space-y-6">
          {/* Filter Panel */}
          <div className="bg-white p-4 rounded-lg border border-luxury-gold/30 flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-luxury-gold-dark/40 w-4 h-4" />
              <input
                id="stock-search-field"
                type="text"
                placeholder="Rechercher par nom, marque..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-luxury-ivory/40 border border-luxury-gold/30 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent focus:border-luxury-accent font-medium"
              />
            </div>

            {/* Quick drop menus */}
            <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-luxury-gold-dark font-sans tracking-wider">
                  Catégorie:
                </span>
                <select
                  id="stock-category-selector"
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="bg-luxury-ivory/60 border border-luxury-gold/30 rounded px-2 py-1.5 text-xs font-medium text-luxury-charcoal focus:ring-1 focus:ring-luxury-accent outline-none"
                >
                  <option value="All">Toutes</option>
                  <option value="Soin Visage">Soin Visage</option>
                  <option value="Huiles">Huiles & Massages</option>
                  <option value="Onglerie">Onglerie</option>
                  <option value="Consommables">Consommables</option>
                  <option value="Coiffure">Coiffure</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-luxury-gold-dark font-sans tracking-wider">
                  Ville:
                </span>
                <select
                  id="stock-location-selector"
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  className="bg-luxury-ivory/60 border border-luxury-gold/30 rounded px-2 py-1.5 text-xs font-medium text-luxury-charcoal focus:ring-1 focus:ring-luxury-accent outline-none"
                >
                  <option value="All">Partout</option>
                  <option value="Kinshasa">Kinshasa</option>
                  <option value="Lubumbashi">Lubumbashi</option>
                </select>
              </div>

              {(searchQuery || selectedCategory !== 'All' || selectedLocation !== 'All') && (
                <button
                  id="stock-reset-filters"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedLocation('All');
                  }}
                  className="text-luxury-accent hover:underline text-xs flex items-center gap-1 font-semibold uppercase"
                >
                  <RotateCcw size={12} />
                  <span>Réinitialiser</span>
                </button>
              )}
            </div>
          </div>

          {/* Main Stock Inventory Table */}
          <div className="bg-white rounded-lg border border-luxury-gold/30 overflow-hidden shadow-xs">
            {filteredStock.length === 0 ? (
              <div className="p-16 text-center text-neutral-400 italic font-sans text-xs">
                Aucun produit ne correspond à ces filtres.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-luxury-ivory border-b border-luxury-gold/25 font-sans">
                      <th className="py-4 px-6 text-[10px] font-bold tracking-wider text-luxury-gold-dark uppercase">Produit & Marque</th>
                      <th className="py-4 px-6 text-[10px] font-bold tracking-wider text-luxury-gold-dark uppercase">Catégorie</th>
                      <th className="py-4 px-6 text-[10px] font-bold tracking-wider text-luxury-gold-dark uppercase">Localisation</th>
                      <th className="py-4 px-6 text-[10px] font-bold tracking-wider text-luxury-gold-dark uppercase">Niveau de Stock</th>
                      <th className="py-4 px-6 text-[10px] font-bold tracking-wider text-luxury-gold-dark uppercase">Prix unitaire</th>
                      <th className="py-4 px-6 text-[10px] font-bold tracking-wider text-luxury-gold-dark uppercase text-center">Actions de Cabine</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-luxury-gold/15 font-sans">
                     {filteredStock.map(item => {
                      const isLow = item.quantity <= item.minThreshold;
                      const isClose = !isLow && item.quantity <= item.minThreshold + 2;
                      return (
                        <tr key={item.id} className={`hover:bg-luxury-ivory/30 transition-colors ${isLow ? 'bg-rose-50/15' : isClose ? 'bg-amber-50/15' : ''}`}>
                          <td className="py-4 px-6">
                            <div className="font-semibold text-luxury-charcoal text-xs">{item.name}</div>
                            <div className="text-[10px] text-neutral-400 font-medium font-mono uppercase">{item.brand}</div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="inline-block px-2.5 py-1 text-[9px] font-semibold rounded uppercase tracking-wider bg-luxury-ivory text-luxury-gold-dark border border-luxury-gold/30">
                              {item.category}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-xs text-neutral-600 font-medium">
                            <div className="flex items-center gap-1.5">
                              <MapPin size={12} className="text-luxury-accent" />
                              <span>{item.location}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              {/* Stock warning pill badge */}
                              {isLow ? (
                                <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-full flex items-center gap-1.5 font-sans bg-rose-55 text-rose-700 border border-rose-300 animate-pulse" title="Quantité critique / rupture imminente">
                                  <span className="h-1.5 w-1.5 rounded-full bg-rose-600 block animate-ping" />
                                  CRITIQUE : {item.quantity} {item.unit}
                                </span>
                              ) : isClose ? (
                                <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-full flex items-center gap-1.5 font-sans bg-amber-50 text-amber-800 border border-amber-300 shadow-xs" title="Quantité proche du seuil critique">
                                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500 block animate-bounce" />
                                  ALERTÉ : {item.quantity} {item.unit}
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-full flex items-center gap-1.5 font-sans bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 block" />
                                  SÉCURISÉ : {item.quantity} {item.unit}
                                </span>
                              )}
                              <span className="text-[9px] text-neutral-400 font-mono">
                                (Min: {item.minThreshold})
                              </span>
                            </div>
                            <div className="w-24 bg-neutral-100 h-1.5 mt-2 rounded-full overflow-hidden block">
                              <div 
                                className={`h-full rounded-full ${isLow ? 'bg-rose-500' : isClose ? 'bg-amber-500' : 'bg-emerald-600'}`}
                                style={{ width: `${Math.min(100, (item.quantity / (item.minThreshold * 3)) * 100)}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-4 px-6 font-mono text-xs text-luxury-charcoal font-semibold">
                            {item.price} $ / {item.unit.replace(/s$/, '')}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                id={`btn-usage-use-${item.id}`}
                                onClick={() => {
                                  setSelectedUsageItem(item);
                                  setShowUsageModal(true);
                                }}
                                disabled={item.quantity === 0}
                                className={`px-2.5 py-1.5 rounded text-[10px] tracking-wider uppercase font-bold flex items-center gap-1 ${
                                  item.quantity === 0 
                                    ? 'bg-neutral-100 text-neutral-300 cursor-not-allowed'
                                    : 'bg-luxury-charcoal text-white hover:bg-luxury-accent transition-colors'
                                }`}
                                title="Enregistrer une utilisation en cabine"
                              >
                                <Minus size={11} className="text-luxury-gold" />
                                <span>Utiliser</span>
                              </button>
                              
                              <button
                                id={`btn-usage-add-${item.id}`}
                                onClick={() => {
                                  setSelectedReplenishItem(item);
                                  setShowReplenishModal(true);
                                }}
                                className="px-2.5 py-1.5 bg-luxury-ivory hover:bg-luxury-gold/20 text-luxury-charcoal border border-luxury-gold rounded text-[10px] tracking-wider uppercase font-bold flex items-center gap-1 transition-colors"
                              >
                                <Plus size={11} className="text-luxury-gold-dark" />
                                <span>Rapprovisionner</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* History usage Logs sub-tab view */
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-lg border border-luxury-gold/30">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-luxury-gold/15">
              <div>
                <h3 className="font-display text-lg text-luxury-charcoal font-semibold">
                  Historique des prélèvements
                </h3>
                <p className="font-sans text-xs text-neutral-500 mt-1">
                  Consultez la traçabilité complète des consommations de produits d'esthétique et de soins corporels pour audit.
                </p>
              </div>
              <button
                id="btn-export-csv"
                onClick={handleExportCSV}
                className="bg-luxury-charcoal hover:bg-luxury-gold-dark text-white hover:text-white px-4 py-2 rounded font-sans text-[10px] font-bold tracking-widest flex items-center gap-2 transition-all uppercase shadow-xs shrink-0 self-start sm:self-auto"
                title="Exporter l'historique de stock en format CSV"
              >
                <Download size={13} className="text-luxury-gold" />
                <span>Exporter vers CSV</span>
              </button>
            </div>

            <div className="border border-luxury-gold/25 rounded-lg overflow-hidden font-sans">
              {stockLogs.length === 0 ? (
                <div className="p-12 text-center text-neutral-400 italic text-xs">
                  Aucun mouvement de stock enregistré jusqu'à présent.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-luxury-ivory border-b border-luxury-gold/20">
                        <th className="py-3 px-4 text-luxury-gold-dark font-bold tracking-widest uppercase text-[10px]">Date</th>
                        <th className="py-3 px-4 text-luxury-gold-dark font-bold tracking-widest uppercase text-[10px]">Produit prélevé</th>
                        <th className="py-3 px-4 text-luxury-gold-dark font-bold tracking-widest uppercase text-[10px]">Praticien(ne)</th>
                        <th className="py-3 px-4 text-luxury-gold-dark font-bold tracking-widest uppercase text-[10px]">Cabine d'utilisation</th>
                        <th className="py-3 px-4 text-luxury-gold-dark font-bold tracking-widest uppercase text-[10px] text-right">Quantité Utilisée</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-luxury-gold/10 font-sans">
                      {stockLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-luxury-ivory/20">
                          <td className="py-3.5 px-4 font-mono text-neutral-500">
                            {log.date}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-luxury-charcoal">
                            {log.itemName}
                          </td>
                          <td className="py-3.5 px-4 text-neutral-700 font-medium">
                            {log.staffName}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono text-[10px] bg-luxury-ivory px-2 py-1 rounded text-luxury-gold-dark uppercase tracking-wider font-bold">
                              {log.cabinName || 'Usage Général'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-luxury-accent">
                            - {log.quantityUsed} {log.unit}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD PRODUCT */}
      {showAddProductModal && (
        <div id="modal-add-product" className="fixed inset-0 bg-luxury-darken/80 backdrop-blur-sm z-[200] flex justify-center items-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-white p-8 rounded-lg shadow-2xl border border-luxury-gold/60 my-8">
            <div className="flex justify-between items-center pb-4 border-b border-luxury-gold/20 mb-6">
              <div className="space-y-0.5">
                <h3 className="font-display text-xl text-luxury-charcoal font-semibold">
                  Intégrer un Nouveau Produit
                </h3>
                <p className="text-[10px] uppercase font-bold tracking-widest text-luxury-gold-dark">
                  Mise en stock Maison Siiou
                </p>
              </div>
              <button
                id="close-add-product"
                onClick={() => setShowAddProductModal(false)}
                className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Désignation du produit *
                  </label>
                  <input
                    id="input-add-name"
                    type="text"
                    required
                    placeholder="ex: Crème de Massage Divine"
                    value={newProdName}
                    onChange={e => setNewProdName(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent focus:border-luxury-accent"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Marque / Distributeur *
                  </label>
                  <input
                    id="input-add-brand"
                    type="text"
                    required
                    placeholder="ex: Maison Siiou Care"
                    value={newProdBrand}
                    onChange={e => setNewProdBrand(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent focus:border-luxury-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Catégorie
                  </label>
                  <select
                    id="input-add-category"
                    value={newProdCategory}
                    onChange={e => setNewProdCategory(e.target.value as any)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-luxury-charcoal"
                  >
                    <option value="Soin Visage">Soin Visage</option>
                    <option value="Huiles">Huiles & Massage</option>
                    <option value="Onglerie">Onglerie</option>
                    <option value="Consommables">Consommables</option>
                    <option value="Coiffure">Coiffure</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Localisation
                  </label>
                  <select
                    id="input-add-location"
                    value={newProdLocation}
                    onChange={e => setNewProdLocation(e.target.value as any)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-luxury-charcoal"
                  >
                    <option value="Kinshasa">Kinshasa (Gombe)</option>
                    <option value="Lubumbashi">Lubumbashi (Golf)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Prix Unitaire ($)
                  </label>
                  <input
                    id="input-add-price"
                    type="number"
                    min="0"
                    required
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(Number(e.target.value))}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Quantité Initiale
                  </label>
                  <input
                    id="input-add-quantity"
                    type="number"
                    min="1"
                    required
                    value={newProdQuantity}
                    onChange={e => setNewProdQuantity(Number(e.target.value))}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Unité physique
                  </label>
                  <input
                    id="input-add-unit"
                    type="text"
                    required
                    placeholder="flacons, pots, mL, ..."
                    value={newProdUnit}
                    onChange={e => setNewProdUnit(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block hover:underline" title="Si le stock est égal ou inférieur à ce seuil, une alerte visuelle s'affichera">
                    Seuil d'Alerte (Critique)
                  </label>
                  <input
                    id="input-add-min"
                    type="number"
                    min="1"
                    required
                    value={newProdMinThreshold}
                    onChange={e => setNewProdMinThreshold(Number(e.target.value))}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-luxury-gold/10 flex gap-4">
                <button
                  id="btn-add-stock-cancel"
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="flex-1 py-2.5 bg-luxury-ivory border border-luxury-gold rounded text-[11px] font-bold tracking-widest uppercase hover:bg-neutral-100 transition-colors"
                >
                  Annuler
                </button>
                <button
                  id="btn-add-stock-save"
                  type="submit"
                  className="flex-1 py-2.5 bg-luxury-charcoal text-white rounded text-[11px] font-bold tracking-widest uppercase hover:bg-luxury-gold-dark transition-colors"
                >
                  Valider l'Entrée
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: USAGE RECORD (UTILISER EN CABINE) */}
      {showUsageModal && selectedUsageItem && (
        <div id="modal-usage-cabine" className="fixed inset-0 bg-luxury-darken/80 backdrop-blur-sm z-[200] flex justify-center items-center p-4">
          <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-2xl border border-luxury-gold/60">
            <div className="flex justify-between items-center pb-4 border-b border-luxury-gold/20 mb-5">
              <div className="space-y-0.5">
                <h3 className="font-display text-lg text-luxury-charcoal font-semibold">
                  Saisie d'Utilisation Cabine
                </h3>
                <p className="text-[10px] uppercase font-bold tracking-widest text-luxury-gold-dark">
                  Mouvements internes (Sorties)
                </p>
              </div>
              <button
                id="close-usage-modal"
                onClick={() => {
                  setShowUsageModal(false);
                  setSelectedUsageItem(null);
                  setUsageError('');
                }}
                className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-4 bg-luxury-ivory/60 border border-luxury-gold/30 p-3.5 rounded">
              <span className="text-[9px] uppercase tracking-wider text-luxury-gold-dark font-sans font-bold block">
                Produit sélectionné :
              </span>
              <span className="text-xs font-bold text-luxury-charcoal block mt-0.5">{selectedUsageItem.name}</span>
              <div className="flex items-center gap-4 text-[10px] text-neutral-500 mt-1 font-mono">
                <span>Salon : {selectedUsageItem.location}</span>
                <span>•</span>
                <span>Stock Disponible : <strong className="text-luxury-accent">{selectedUsageItem.quantity} {selectedUsageItem.unit}</strong></span>
              </div>
            </div>

            {usageError && (
              <div id="usage-form-error" className="mb-4 p-2.5 bg-red-50 border border-red-200 text-red-700 rounded text-xs font-semibold animate-fade-in text-center">
                {usageError}
              </div>
            )}

            <form onSubmit={handleUsageSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                  Therapeute de garde *
                </label>
                <select
                  id="input-usage-staff"
                  required
                  value={usageStaffName}
                  onChange={e => setUsageStaffName(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-luxury-charcoal"
                >
                  <option value="">-- Choisir Thérapeute --</option>
                  {staffList.map(s => (
                    <option key={s.id} value={s.name}>{s.name} ({s.location})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Cabine de déploiement *
                  </label>
                  <select
                    id="input-usage-cabin"
                    required
                    value={usageCabinId}
                    onChange={e => setUsageCabinId(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-luxury-charcoal"
                  >
                    <option value="">-- Cabine --</option>
                    {cabins.map(c => (
                      <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                    Quantité utilisée ({selectedUsageItem.unit}) *
                  </label>
                  <input
                    id="input-usage-quantity"
                    type="number"
                    min="1"
                    max={selectedUsageItem.quantity}
                    required
                    value={usageQty}
                    onChange={e => setUsageQty(Number(e.target.value))}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2 text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-luxury-gold/10 flex gap-4">
                <button
                  id="btn-usage-cancel"
                  type="button"
                  onClick={() => {
                    setShowUsageModal(false);
                    setSelectedUsageItem(null);
                    setUsageError('');
                  }}
                  className="flex-1 py-2 bg-luxury-ivory border border-luxury-gold rounded text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-100 transition-colors"
                >
                  Annuler
                </button>
                <button
                  id="btn-usage-save"
                  type="submit"
                  className="flex-1 py-2 bg-luxury-accent bg-[#b86f7a] hover:bg-luxury-charcoal text-white rounded text-[10px] font-bold tracking-widest uppercase transition-colors"
                >
                  Débiter le stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: REPLENISH (RAPPROVISIONNER STOCK) */}
      {showReplenishModal && selectedReplenishItem && (
        <div id="modal-replenish-stock" className="fixed inset-0 bg-luxury-darken/80 backdrop-blur-sm z-[200] flex justify-center items-center p-4">
          <div className="w-full max-w-sm bg-white p-8 rounded-lg shadow-2xl border border-luxury-gold/60">
            <div className="flex justify-between items-center pb-4 border-b border-luxury-gold/20 mb-5">
              <div className="space-y-0.5">
                <h3 className="font-display text-lg text-luxury-charcoal font-semibold">
                  Rapprovisionnement de Stock
                </h3>
                <p className="text-[10px] uppercase font-bold tracking-widest text-luxury-gold-dark">
                  Mouvements internes (Entrées)
                </p>
              </div>
              <button
                id="close-replenish-modal"
                onClick={() => {
                  setShowReplenishModal(false);
                  setSelectedReplenishItem(null);
                }}
                className="p-1.5 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-4 bg-luxury-ivory/60 border border-luxury-gold/30 p-3.5 rounded">
              <span className="text-[9px] uppercase tracking-wider text-luxury-gold-dark font-sans font-bold block">
                Produit sélectionné à réapprovisionner:
              </span>
              <span className="text-xs font-bold text-luxury-charcoal block mt-0.5">{selectedReplenishItem.name}</span>
              <div className="flex items-center gap-4 text-[10px] text-neutral-500 mt-1 font-mono">
                <span>Salon : {selectedReplenishItem.location}</span>
                <span>•</span>
                <span>Stock Actuel : <strong className="text-luxury-accent">{selectedReplenishItem.quantity} {selectedReplenishItem.unit}</strong></span>
              </div>
            </div>

            <form onSubmit={handleReplenishSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold tracking-wider text-luxury-gold-dark block">
                  Quantité à Ajouter ({selectedReplenishItem.unit}) *
                </label>
                <input
                  id="input-replenish-quantity"
                  type="number"
                  min="1"
                  required
                  value={replenishQty}
                  onChange={e => setReplenishQty(Number(e.target.value))}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 rounded p-2.5 text-xs outline-none focus:ring-1 focus:ring-luxury-accent font-semibold"
                />
              </div>

              <div className="pt-4 border-t border-luxury-gold/10 flex gap-4">
                <button
                  id="btn-replenish-cancel"
                  type="button"
                  onClick={() => {
                    setShowReplenishModal(false);
                    setSelectedReplenishItem(null);
                  }}
                  className="flex-1 py-2 bg-luxury-ivory border border-luxury-gold rounded text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-100 transition-colors"
                >
                  Annuler
                </button>
                <button
                  id="btn-replenish-save"
                  type="submit"
                  className="flex-1 py-2 bg-luxury-charcoal hover:bg-luxury-gold-dark text-white rounded text-[10px] font-bold tracking-widest uppercase transition-colors"
                >
                  Ajouter au stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
