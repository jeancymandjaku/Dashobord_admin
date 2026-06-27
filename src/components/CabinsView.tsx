import { useState, FormEvent } from 'react';
import { Sliders, Wrench, ShieldCheck, HeartPulse, Sparkles, Plus, CheckCircle2, AlertCircle, X, Moon, Sun } from 'lucide-react';
import { Cabin, Asset } from '../types';

interface CabinsViewProps {
  cabins: Cabin[];
  assets: Asset[];
  onToggleCabinAvailability: (cabinId: string) => void;
  onAddCabin: (newCabin: Omit<Cabin, 'id'>) => void;
}

export default function CabinsView({
  cabins,
  assets,
  onToggleCabinAvailability,
  onAddCabin,
}: CabinsViewProps) {
  // Slide drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formLocation, setFormLocation] = useState<'Kinshasa' | 'Lubumbashi'>('Kinshasa');
  const [formType, setFormType] = useState<'cabin' | 'suite' | 'machine'>('cabin');
  const [formAvailable, setFormAvailable] = useState(true);

  // Ambiance level theme toggler
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim()) return;

    onAddCabin({
      code: formCode.trim().toUpperCase(),
      name: formName.trim(),
      location: formLocation,
      type: formType,
      isAvailable: formAvailable,
      icon: formType === 'suite' ? 'droplets' : formType === 'machine' ? 'zap' : 'smile',
    });

    // Reset Form values and close
    setFormCode('');
    setFormName('');
    setFormLocation('Kinshasa');
    setFormType('cabin');
    setFormAvailable(true);
    setDrawerOpen(false);
  };

  return (
    <div className={`space-y-12 animate-fade-in relative transition-all duration-300 p-4 sm:p-8 rounded-2xl ${
      isDarkTheme 
        ? 'bg-zinc-950 text-white border border-zinc-900 shadow-2xl' 
        : 'bg-transparent text-luxury-charcoal'
    }`}>
      
      {/* Visual background overlay sidebar / Slide form drawer */}
      {drawerOpen && (
        <>
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-neutral-950/40 backdrop-blur-sm z-50 transition-opacity"
          ></div>
          <div className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl z-55 border-l border-luxury-gold flex flex-col p-8 animate-slide-in">
            <div className="flex justify-between items-center border-b border-luxury-gold/30 pb-4">
              <h3 className="font-display text-lg font-medium text-luxury-charcoal">
                Nouvel Actif / Cabine
              </h3>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1 hover:bg-luxury-gold/25 rounded-full text-luxury-gold-dark transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 space-y-6 pt-6">
              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  Identifiant Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: SUITE 03 ou LUB-02"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  Nom de l'espace ou machine
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Cabine Cryo Éclat"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  Localisation
                </label>
                <select
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value as 'Kinshasa' | 'Lubumbashi')}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800"
                >
                  <option value="Kinshasa">Complexe Gombe (Kinshasa)</option>
                  <option value="Lubumbashi">Filiale Golf (Lubumbashi)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-wider block">
                  Catégorie
                </label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as 'cabin' | 'suite' | 'machine')}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent text-neutral-800"
                >
                  <option value="cabin">Cabine de traitement standard</option>
                  <option value="suite">Suite Royale Premium</option>
                  <option value="machine">Technologie / Machine Autonome</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="formAvailable"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                  className="w-4 h-4 text-luxury-accent border-luxury-gold rounded focus:ring-luxury-accent"
                />
                <label
                  htmlFor="formAvailable"
                  className="font-sans text-xs text-luxury-charcoal font-semibold select-none cursor-pointer"
                >
                  Rendre disponible immédiatement
                </label>
              </div>

              <div className="pt-8 border-t border-luxury-gold/20 flex gap-4">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 bg-white border border-luxury-gold py-2.5 rounded font-sans text-[10px] font-bold tracking-widest hover:bg-luxury-ivory transition-colors uppercase text-neutral-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-luxury-charcoal hover:bg-luxury-gold-dark text-white py-2.5 rounded font-sans text-[10px] font-bold tracking-widest transition-all uppercase"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Main Title Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-luxury-gold/20 pb-6">
        <div>
          <h2 className={`font-display text-2xl transition-colors ${isDarkTheme ? 'text-white' : 'text-luxury-charcoal'}`}>
            Configuration Cabines
          </h2>
          <p className={`font-sans text-xs mt-1 transition-colors ${isDarkTheme ? 'text-luxury-gold/80' : 'text-luxury-gold-dark/85'}`}>
            Visualisez et gérez l'état opérationnel des cabines de soins et des machines esthétiques de pointe.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Ambient Lighting Theme Toggle Switch */}
          <button
            id="toggle-cabin-dark-theme"
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            className={`px-4 py-2 rounded-full font-sans text-[10px] font-bold tracking-widest flex items-center gap-2 border transition-all ${
              isDarkTheme
                ? 'bg-amber-400 text-neutral-900 border-amber-300 hover:bg-amber-300'
                : 'bg-luxury-charcoal text-white border-transparent hover:bg-black/90'
            }`}
            title="Bascule de theme de lumiere"
          >
            {isDarkTheme ? <Sun size={14} className="animate-spin-slow" /> : <Moon size={14} />}
            <span>{isDarkTheme ? 'AMBIANCE NORMALE' : 'AMBIANCE TAMISÉE'}</span>
          </button>

          <button
            id="btn-add-cabin-trigger"
            onClick={() => setDrawerOpen(true)}
            className="bg-luxury-gold text-luxury-charcoal px-5 py-2 rounded-full font-sans text-[10px] font-bold tracking-widest flex items-center gap-2 hover:bg-luxury-charcoal hover:text-white transition-all transform active:scale-95 shadow-md uppercase"
          >
            <Plus className="w-4 h-4 text-luxury-charcoal group-hover:text-white" />
            <span>AJOUTER UN ACTIF</span>
          </button>
        </div>
      </div>

      {/* Grid Layout representing locations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column representing Kinshasa location cabins - Screen 2 */}
        <section className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-2 border-b pb-2 border-luxury-gold/10">
            <span className={`w-2.5 h-2.5 rounded-full inline-block ${isDarkTheme ? 'bg-luxury-gold' : 'bg-luxury-gold-dark'}`}></span>
            <h3 className={`font-display text-base font-bold uppercase tracking-wider transition-colors ${isDarkTheme ? 'text-white' : 'text-luxury-charcoal'}`}>
              Complexe Kinshasa Gombe
            </h3>
          </div>

          <div className="space-y-4">
            {cabins
              .filter((c) => c.location === 'Kinshasa')
              .map((cabin) => (
                <div
                  key={cabin.id}
                  className={`p-5 flex justify-between items-center group transition-all duration-300 rounded-lg border ${
                    isDarkTheme 
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-100 hover:border-luxury-gold shadow-md' 
                      : 'bg-white border-luxury-gold/30 hover:border-luxury-accent shadow-xs'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded flex items-center justify-center font-bold text-xs border transition-colors ${
                      isDarkTheme 
                        ? 'bg-zinc-800 text-luxury-gold border-zinc-700' 
                        : 'bg-luxury-ivory text-luxury-gold-dark border-luxury-gold/30'
                    }`}>
                      {cabin.code.replace('CABINE ', 'C')}
                    </div>
                    <div>
                      <h4 className={`font-sans text-xs font-bold transition-colors ${isDarkTheme ? 'text-zinc-100' : 'text-luxury-charcoal'}`}>
                        {cabin.name}
                      </h4>
                      <p className={`font-sans text-[11px] transition-colors mt-0.5 ${isDarkTheme ? 'text-luxury-gold/80' : 'text-luxury-gold-dark/80'}`}>
                        {cabin.type === 'suite' ? 'Suite Royale Premium' : 'Cabine de traitement'}
                      </p>
                    </div>
                  </div>

                  {/* Elegant active toggler switch */}
                  <div className="flex items-center gap-3">
                    <span className={`font-sans text-[9px] font-bold uppercase tracking-wider transition-colors ${isDarkTheme ? 'text-luxury-gold' : 'text-luxury-gold-dark'}`}>
                      {cabin.isAvailable ? 'ACTIF' : 'HS'}
                    </span>
                    <button
                      onClick={() => onToggleCabinAvailability(cabin.id)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                        cabin.isAvailable 
                          ? (isDarkTheme ? 'bg-amber-400' : 'bg-luxury-charcoal') 
                          : (isDarkTheme ? 'bg-zinc-700' : 'bg-neutral-300')
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          cabin.isAvailable ? 'translate-x-[1.25rem]' : 'translate-x-0'
                        }`}
                      ></span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>

        {/* Right column representing technologies - Screen 2 */}
        <section className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-2 border-b pb-2 border-luxury-gold/10">
            <span className="w-2.5 h-2.5 rounded-full bg-luxury-accent inline-block"></span>
            <h3 className={`font-display text-base font-bold uppercase tracking-wider transition-colors ${isDarkTheme ? 'text-white' : 'text-luxury-charcoal'}`}>
              Flotte d'Actifs Premium
            </h3>
          </div>

          <div className="space-y-4">
            {assets.map((asset) => {
              const statusIsOk = asset.status === 'Prêt' || asset.status === 'Optimisé';
              return (
                <div 
                  key={asset.id} 
                  className={`p-5 space-y-4 transition-all duration-300 rounded-lg border ${
                    isDarkTheme 
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-100 hover:border-luxury-gold shadow-md' 
                      : 'bg-white border-luxury-gold/30 hover:border-luxury-accent shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`text-[9px] font-bold tracking-[0.15em] px-2 py-0.5 rounded border ${
                        isDarkTheme 
                          ? 'bg-luxury-accent/15 text-rose-300 border-luxury-accent/30' 
                          : 'bg-luxury-accent/5 text-luxury-accent border-luxury-accent/10'
                      }`}>
                        {asset.category}
                      </span>
                      <h4 className={`font-sans text-xs font-bold mt-2.5 transition-colors ${isDarkTheme ? 'text-zinc-100' : 'text-luxury-charcoal'}`}>
                        {asset.name}
                      </h4>
                      <p className={`font-sans text-[10px] font-mono mt-0.5 transition-colors ${isDarkTheme ? 'text-luxury-gold/75' : 'text-luxury-gold-dark/80'}`}>
                        Sér: {asset.serial}
                      </p>
                    </div>
                    
                    <span
                      className={`font-sans text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded inline-flex items-center gap-1 border ${
                        statusIsOk
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                      }`}
                    >
                      {statusIsOk ? (
                        <CheckCircle2 size={12} className="text-emerald-500" />
                      ) : (
                        <Wrench size={12} className="text-amber-500" />
                      )}
                      {asset.status}
                    </span>
                  </div>

                  {/* Asset Health percentage bar progress indicator */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider transition-colors">
                      <span className={`flex items-center gap-1 text-[9px] ${isDarkTheme ? 'text-luxury-gold' : 'text-luxury-gold-dark'}`}>
                        <HeartPulse size={12} className="text-luxury-accent" />
                        Niveau Fonctionnel
                      </span>
                      <span className={isDarkTheme ? 'text-zinc-300' : 'text-neutral-600'}>{asset.healthPercent}%</span>
                    </div>
                    <div className={`w-full h-1 rounded-full overflow-hidden ${isDarkTheme ? 'bg-zinc-800' : 'bg-luxury-gold/25'}`}>
                      <div
                        className={`h-full transition-all duration-1000 ${
                          isDarkTheme 
                            ? 'bg-amber-400' 
                            : (statusIsOk ? 'bg-luxury-gold-dark' : 'bg-luxury-accent')
                        }`}
                        style={{ width: `${asset.healthPercent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sub block: Lubumbashi region branch */}
          <div className="pt-6 space-y-4">
            <div className="flex items-center gap-2 border-b pb-2 border-luxury-gold/10">
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-400 inline-block"></span>
              <h3 className={`font-display text-base font-bold uppercase tracking-wider transition-colors ${isDarkTheme ? 'text-white' : 'text-luxury-charcoal'}`}>
                Filiale Lubumbashi Golf
              </h3>
            </div>
            
            <div className="space-y-4">
              {cabins
                .filter((c) => c.location === 'Lubumbashi')
                .map((cabin) => (
                  <div
                    key={cabin.id}
                    className={`p-5 flex justify-between items-center group transition-all duration-300 rounded-lg border ${
                      isDarkTheme 
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-100 hover:border-luxury-gold shadow-md' 
                        : 'bg-white border-luxury-gold/30 hover:border-luxury-accent shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded flex items-center justify-center font-bold text-xs border transition-colors ${
                        isDarkTheme 
                          ? 'bg-zinc-800 text-luxury-gold border-zinc-700' 
                          : 'bg-luxury-ivory text-luxury-gold-dark border-luxury-gold/30'
                      }`}>
                        {cabin.code}
                      </div>
                      <div>
                        <h4 className={`font-sans text-xs font-bold transition-colors ${isDarkTheme ? 'text-zinc-100' : 'text-luxury-charcoal'}`}>
                          {cabin.name}
                        </h4>
                        <span className={`text-[10px] font-medium tracking-wide transition-colors ${isDarkTheme ? 'text-luxury-gold/80' : 'text-luxury-gold-dark'}`}>
                          Lubumbashi Golf
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`font-sans text-[9px] font-bold uppercase tracking-wider transition-colors ${isDarkTheme ? 'text-luxury-gold' : 'text-luxury-gold-dark'}`}>
                        {cabin.isAvailable ? 'ACTIF' : 'HS'}
                      </span>
                      <button
                        onClick={() => onToggleCabinAvailability(cabin.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                          cabin.isAvailable 
                            ? (isDarkTheme ? 'bg-amber-400' : 'bg-luxury-charcoal') 
                            : (isDarkTheme ? 'bg-zinc-700' : 'bg-neutral-300')
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            cabin.isAvailable ? 'translate-x-[1.25rem]' : 'translate-x-0'
                          }`}
                        ></span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>

      </div>

    </div>
  );
}
