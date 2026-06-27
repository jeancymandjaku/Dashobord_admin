import { useState, FormEvent } from 'react';
import { Plus, Search, Edit2, Trash2, Clock, DollarSign, X, Check, Scissors, Sparkles, AlertCircle } from 'lucide-react';
import { Service } from '../types';

interface ServicesViewProps {
  services: Service[];
  onAddService: (newService: Omit<Service, 'id'>) => void;
  onUpdateService: (updatedService: Service) => void;
  onDeleteService: (serviceId: string) => void;
}

export default function ServicesView({
  services,
  onAddService,
  onUpdateService,
  onDeleteService,
}: ServicesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Modal / Drawer state for Creation or Edition
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<Service['category']>('Soin Visage');
  const [formDuration, setFormDuration] = useState(60);
  const [formPrice, setFormPrice] = useState(75);
  const [formDescription, setFormDescription] = useState('');

  // Toast / Status state
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleOpenAddDrawer = () => {
    setEditingService(null);
    setFormName('');
    setFormCategory('Soin Visage');
    setFormDuration(60);
    setFormPrice(75);
    setFormDescription('');
    setDrawerOpen(true);
  };

  const handleOpenEditDrawer = (service: Service) => {
    setEditingService(service);
    setFormName(service.name);
    setFormCategory(service.category);
    setFormDuration(service.duration);
    setFormPrice(service.price);
    setFormDescription(service.description);
    setDrawerOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDescription.trim()) {
      triggerToast('Erreur : Veuillez remplir tous les champs requis !');
      return;
    }

    if (editingService) {
      // Update
      onUpdateService({
        id: editingService.id,
        name: formName.trim(),
        category: formCategory,
        duration: Number(formDuration),
        price: Number(formPrice),
        description: formDescription.trim(),
      });
      triggerToast(`Service "${formName}" mis à jour avec succès !`);
    } else {
      // Add
      onAddService({
        name: formName.trim(),
        category: formCategory,
        duration: Number(formDuration),
        price: Number(formPrice),
        description: formDescription.trim(),
      });
      triggerToast(`Service "${formName}" créé avec succès !`);
    }

    setDrawerOpen(false);
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le service "${name}" de manière définitive ?`)) {
      onDeleteService(id);
      triggerToast(`Le service "${name}" a été définitivement retiré.`);
    }
  };

  // Filter Services based on search & category
  const categoriesList = ['All', 'Soin Visage', 'Massage', 'Onglerie', 'Coiffure', 'Épilation', 'Soins Signature'];

  const filteredServices = services.filter((service) => {
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          service.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          service.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Insights computations
  const totalCount = services.length;
  const avgPrice = totalCount > 0 ? Math.round(services.reduce((acc, s) => acc + s.price, 0) / totalCount) : 0;
  const avgDuration = totalCount > 0 ? Math.round(services.reduce((acc, s) => acc + s.duration, 0) / totalCount) : 0;

  return (
    <div className="space-y-10 animate-fade-in relative">
      
      {/* Toast Alert popup */}
      {toastMessage && (
        <div id="toast-services-alert" className="fixed bottom-6 right-6 bg-luxury-charcoal border border-luxury-gold px-5 py-3 rounded-lg shadow-2xl z-55 flex items-center gap-3 animate-slide-in">
          <Sparkles size={16} className="text-luxury-gold animate-pulse" />
          <span className="font-sans text-xs text-white font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Slide Edit/Add Drawer Form Overlay */}
      {drawerOpen && (
        <>
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-neutral-950/45 backdrop-blur-xs z-50 transition-opacity"
          />
          <div 
            id="services-drawer-pane" 
            className="fixed right-0 top-0 h-full w-full sm:w-[450px] bg-white shadow-2xl z-55 border-l border-luxury-gold flex flex-col p-8 animate-slide-in overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-luxury-gold/30 pb-4">
              <h3 className="font-display text-lg font-semibold text-luxury-charcoal">
                {editingService ? 'Modifier le Service' : 'Nouveau Service de Soin'}
              </h3>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 hover:bg-luxury-gold/25 rounded-full text-luxury-gold-dark transition-colors"
                id="close-drawer-btn"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-5 pt-6 font-sans">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  CULTURE ET NOM DU SERVICE <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  id="field-service-name"
                  placeholder="ex: Massage Signature Siiou Impérial"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/50 py-2.5 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800 font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  CATÉGORIE DE SOIN <span className="text-rose-500">*</span>
                </label>
                <select
                  id="field-service-category"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as Service['category'])}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/50 py-2.5 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800"
                >
                  <option value="Soin Visage">Soin Visage</option>
                  <option value="Massage">Massage</option>
                  <option value="Onglerie">Onglerie</option>
                  <option value="Coiffure">Coiffure</option>
                  <option value="Épilation">Épilation</option>
                  <option value="Soins Signature">Soins de Prestige / Signature</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 font-sans">
                  <label className="text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                    DURÉE (MINUTES) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min={5}
                      max={480}
                      id="field-service-duration"
                      value={formDuration}
                      onChange={(e) => setFormDuration(Number(e.target.value))}
                      className="w-full bg-luxury-ivory/60 border border-luxury-gold/50 py-2.5 pl-3 pr-8 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800 font-mono"
                    />
                    <Clock size={12} className="absolute right-3 top-3.5 text-neutral-400" />
                  </div>
                </div>

                <div className="space-y-1.5 font-sans">
                  <label className="text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                    TARIF PUBLIC ($ USD) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min={0}
                      max={10000}
                      id="field-service-price"
                      value={formPrice}
                      onChange={(e) => setFormPrice(Number(e.target.value))}
                      className="w-full bg-luxury-ivory/60 border border-luxury-gold/50 py-2.5 pl-3 pr-8 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800 font-mono"
                    />
                    <span className="absolute right-3 top-3 text-[11px] font-bold text-neutral-400">$</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 font-sans">
                <label className="text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  DESCRIPTION SCIENTIFIQUE & EXPÉRIENCE <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  id="field-service-description"
                  placeholder="Expliquez en quoi consiste le traitement, les produits appliqués et le ressenti pour le client..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/50 py-2.5 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800 leading-relaxed font-sans"
                />
              </div>

              <div className="pt-6 border-t border-luxury-gold/15 flex gap-4">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 bg-white border border-luxury-gold py-2.5 rounded font-sans text-[10px] font-bold tracking-widest hover:bg-luxury-ivory transition-colors uppercase text-neutral-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  id="btn-submit-service-form"
                  className="flex-1 bg-luxury-charcoal hover:bg-luxury-gold-dark text-white py-2.5 rounded font-sans text-[10px] font-bold tracking-widest transition-all uppercase"
                >
                  {editingService ? 'Mettre à Jour' : 'Ajouter le soin'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Main Title Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-luxury-gold/20 pb-6">
        <div>
          <h2 className="font-display text-2xl text-luxury-charcoal">
            Catalogue des Services de Prestige
          </h2>
          <p className="font-sans text-xs mt-1 text-luxury-gold-darker/80">
            Configurez et enrichissez le menu des soins, les durées de réserve en cabine et les grilles tarifaires de la Maison de Beauté.
          </p>
        </div>
        
        <button
          id="btn-add-service-trigger"
          onClick={handleOpenAddDrawer}
          className="bg-luxury-gold text-luxury-charcoal px-5 py-2.5 rounded-full font-sans text-[10px] font-bold tracking-widest flex items-center gap-2 hover:bg-luxury-charcoal hover:text-white transition-all transform active:scale-95 shadow-md uppercase shrink-0"
        >
          <Plus className="w-4 h-4 text-luxury-charcoal" />
          <span>Créer un service</span>
        </button>
      </div>

      {/* Analytical Bento Cards of catalog */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Metric 1 */}
        <div className="luxury-card p-5 flex items-center justify-between">
          <div>
            <span className="font-sans text-[9px] font-bold text-luxury-gold-dark uppercase tracking-widest block">
              Prestations Actives
            </span>
            <span className="font-sans text-2xl font-semibold mt-1 block">
              {totalCount} soins
            </span>
            <span className="font-mono text-[9px] text-zinc-400 mt-1 block font-bold">
              Disponibles pour réservation
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-[#b86f7a]/15 text-[#b86f7a] flex items-center justify-center">
            <Scissors size={18} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="luxury-card p-5 flex items-center justify-between">
          <div>
            <span className="font-sans text-[9px] font-bold text-luxury-gold-dark uppercase tracking-widest block">
              Tarification Moyenne
            </span>
            <span className="font-sans text-2xl font-semibold mt-1 block text-luxury-charcoal">
              {avgPrice} $ USD
            </span>
            <span className="font-mono text-[9px] text-emerald-600 mt-1 block font-bold">
              Positionnement Position Elite
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center">
            <DollarSign size={18} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="luxury-card p-5 flex items-center justify-between">
          <div>
            <span className="font-sans text-[9px] font-bold text-luxury-gold-dark uppercase tracking-widest block">
              Temps d'Occupation Moyen
            </span>
            <span className="font-sans text-2xl font-semibold mt-1 block text-neutral-800">
              {avgDuration} minutes
            </span>
            <span className="font-mono text-[9px] text-zinc-400 mt-1 block font-bold">
              Par rotation de cabine
            </span>
          </div>
          <div className="w-10 h-10 rounded bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center">
            <Clock size={18} />
          </div>
        </div>

      </div>

      {/* Search & Tabs Filter Navigation Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-luxury-gold/20 shadow-xs">
        
        {/* Left Side: Interactive Quick Filters Tabs */}
        <div className="flex flex-wrap gap-1.5 w-full lg:w-auto">
          {categoriesList.map(cat => (
            <button
              key={cat}
              id={`filter-tab-${cat.replace(/\s+/g, '-').toLowerCase()}`}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded text-[10px] font-bold font-sans tracking-wider transition-all uppercase ${
                selectedCategory === cat
                  ? 'bg-luxury-charcoal text-white'
                  : 'bg-luxury-ivory text-luxury-gold-dark hover:bg-luxury-gold/20'
              }`}
            >
              {cat === 'All' ? 'Tous les soins' : cat}
            </button>
          ))}
        </div>

        {/* Right Side: Quick Search input */}
        <div className="relative w-full lg:w-72">
          <input
            type="text"
            id="service-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un soin ou rituel..."
            className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 py-2 pl-9 pr-4 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800 font-sans"
          />
          <Search size={14} className="absolute left-3 top-2.5 text-luxury-gold-dark" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-700"
            >
              <X size={12} />
            </button>
          )}
        </div>

      </div>

      {/* Main Services Table or Grid */}
      <div className="luxury-card p-6 overflow-hidden">
        
        {filteredServices.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300" />
            <p className="font-display text-sm text-neutral-500 italic">
              Aucun soin répertorié ne correspond à vos filtres de recherche.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="text-[10px] font-bold text-luxury-accent uppercase tracking-widest border-b border-luxury-accent/50 hover:border-luxury-accent"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <div 
                key={service.id} 
                id={`service-card-${service.id}`}
                className="group border border-luxury-gold/25 rounded-xl p-5 bg-luxury-ivory/20 hover:bg-white hover:border-luxury-accent transition-all duration-300 flex flex-col justify-between shadow-xs hover:shadow-md"
              >
                <div>
                  
                  {/* Category Pill and Action Buttons */}
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[9px] font-bold tracking-widest font-sans px-2.5 py-0.5 rounded-full bg-luxury-gold/25 text-luxury-gold-dark border border-luxury-gold/10">
                      {service.category}
                    </span>
                    
                    {/* Admin Action triggers */}
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        title="Modifier le service"
                        id={`btn-edit-service-${service.id}`}
                        onClick={() => handleOpenEditDrawer(service)}
                        className="p-1.5 text-neutral-500 hover:text-luxury-charcoal hover:bg-luxury-gold/20 rounded transition-colors"
                      >
                        <Edit2 size={12} />
                      </button>
                      
                      <button
                        title="Détruire le service définitivement"
                        id={`btn-delete-service-${service.id}`}
                        onClick={() => handleDeleteClick(service.id, service.name)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Header title */}
                  <h4 className="font-display text-sm font-semibold text-luxury-charcoal mt-4 group-hover:text-luxury-accent transition-colors">
                    {service.name}
                  </h4>

                  {/* Body textual description */}
                  <p className="font-sans text-[11px] text-neutral-500 leading-relaxed mt-2.5">
                    {service.description}
                  </p>

                </div>

                {/* Footer metrics info */}
                <div className="border-t border-luxury-gold/15 mt-5 pt-3.5 flex justify-between items-center text-xs">
                  <span className="flex items-center gap-1.5 text-neutral-600 font-sans font-medium text-[11px]">
                    <Clock size={12} className="text-luxury-gold-dark" />
                    {service.duration} mins
                  </span>

                  <span className="font-sans font-bold text-neutral-800 text-xs bg-neutral-100 px-2.5 py-1 rounded">
                    {service.price} $ USD
                  </span>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
