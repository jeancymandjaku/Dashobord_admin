import { useState } from 'react';
import { Users, Sliders, TrendingUp, Sparkles, AlertCircle, Award, CheckCircle, Clock } from 'lucide-react';
import { Activity, Cabin, StockLog } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DashboardViewProps {
  staffCount: number;
  resourceUsagePercent: number;
  cabins: Cabin[];
  activities: Activity[];
  stockLogs: StockLog[];
  onSelectStaffByName: (name: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export default function DashboardView({
  staffCount,
  resourceUsagePercent,
  cabins,
  activities,
  stockLogs,
  onSelectStaffByName,
  onNavigateToTab,
}: DashboardViewProps) {
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly'>('monthly');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // Chart data according to simulated screen metrics
  const weeklyData = [
    { label: 'LUN', kinshasa: 550, lubumbashi: 380 },
    { label: 'MAR', kinshasa: 690, lubumbashi: 450 },
    { label: 'MER', kinshasa: 780, lubumbashi: 510 },
    { label: 'JEU', kinshasa: 420, lubumbashi: 330 },
    { label: 'VEN', kinshasa: 890, lubumbashi: 620 },
    { label: 'SAM', kinshasa: 920, lubumbashi: 710 },
    { label: 'DIM', kinshasa: 210, lubumbashi: 150 },
  ];

  const monthlyData = [
    { label: 'SEM 1', kinshasa: 2750, lubumbashi: 1840 },
    { label: 'SEM 2', kinshasa: 3100, lubumbashi: 2150 },
    { label: 'SEM 3', kinshasa: 3450, lubumbashi: 2380 },
    { label: 'SEM 4', kinshasa: 3820, lubumbashi: 2610 },
  ];

  const chartData = chartMode === 'weekly' ? weeklyData : monthlyData;

  const handleRowClick = (staffName: string) => {
    onSelectStaffByName(staffName);
  };

  // Generate the last 7 calendar days dynamically ending on the current date: 2026-06-12
  const getLast7DaysData = () => {
    const daysData = [];
    const baseDate = new Date('2026-06-12'); // matching the current context date
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - i);
      const dateStr = d.toISOString().split('T')[0]; // e.g. "2026-06-12"
      
      const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      const dayLabel = `${dayNames[d.getDay()]} ${d.getDate()}`;
      
      const dayLogs = (stockLogs || []).filter(log => log.date === dateStr);
      const totalUsedQuantity = dayLogs.reduce((acc, current) => acc + current.quantityUsed, 0);
      const uniqueProductsCount = new Set(dayLogs.map(log => log.itemId)).size;

      daysData.push({
        date: dateStr,
        label: dayLabel,
        "Produits Utilisés": totalUsedQuantity || 0,
        "Prélèvements": dayLogs.length,
        "Produits distincts": uniqueProductsCount,
      });
    }
    return daysData;
  };

  const stockUsageHistoryData = getLast7DaysData();

  return (
    <div className="space-y-12 animate-fade-in">
      {/* operational metric cards layout (bento-grid model) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total active personnel */}
        <div className="luxury-card p-6 flex flex-col justify-between h-48 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-luxury-gold/5 opacity-20 pointer-events-none group-hover:opacity-40 group-hover:scale-105 transition-all duration-500">
            <Users size={140} />
          </div>
          <div>
            <p className="font-sans text-[10px] text-luxury-gold-dark uppercase tracking-widest font-bold mb-2">
              Staff Actif Total
            </p>
            <h2 className="font-display text-4xl text-luxury-charcoal flex items-baseline gap-2 mt-4">
              {staffCount}{' '}
              <span className="text-xs text-luxury-gold-dark/70 font-sans font-normal lowercase">
                Collaborateurs
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-2 text-luxury-accent mt-auto">
            <TrendingUp size={14} />
            <span className="font-sans text-[11px] font-bold">+4 cette semaine</span>
          </div>
        </div>

        {/* Resources utilization */}
        <div className="luxury-card p-6 flex flex-col justify-between h-48 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-luxury-gold/5 opacity-20 pointer-events-none group-hover:opacity-40 group-hover:scale-105 transition-all duration-500">
            <Sliders size={140} />
          </div>
          <div>
            <p className="font-sans text-[10px] text-luxury-gold-dark uppercase tracking-widest font-bold mb-2">
              Utilisation Ressources
            </p>
            <h2 className="font-display text-4xl text-luxury-charcoal mt-4">
              {resourceUsagePercent}
              <span className="text-2xl font-light text-luxury-gold-dark">%</span>
            </h2>
          </div>
          <div className="w-full mt-auto">
            <div className="w-full h-1 bg-luxury-gold/20 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-luxury-gold-dark transition-all duration-1000"
                style={{ width: `${resourceUsagePercent}%` }}
              ></div>
            </div>
            <p className="font-sans text-[10px] text-luxury-gold-dark font-medium uppercase tracking-wider">
              Cabines &amp; Machines en service
            </p>
          </div>
        </div>

        {/* Operational live locations */}
        <div className="luxury-card p-6 bg-luxury-charcoal text-white flex flex-col justify-between h-48 transition-all hover:bg-black group border-none relative overflow-hidden">
          <p className="font-sans text-[10px] opacity-60 uppercase tracking-widest font-bold">
            Sites Opérationnels
          </p>
          <div className="flex flex-col gap-3.5 my-3">
            <div className="flex justify-between items-center group/loc cursor-pointer">
              <span className="font-sans text-xs group-hover/loc:text-luxury-gold transition-colors font-semibold">
                Kinshasa Gombe
              </span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-luxury-gold opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-luxury-gold"></span>
              </span>
            </div>
            <div className="flex justify-between items-center group/loc cursor-pointer">
              <span className="font-sans text-xs group-hover/loc:text-luxury-gold transition-colors font-semibold">
                Lubumbashi Golf
              </span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-luxury-gold opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-luxury-gold"></span>
              </span>
            </div>
          </div>
          <button
            onClick={() => onNavigateToTab('cabins')}
            className="font-sans text-[10px] font-bold uppercase tracking-widest border-b border-luxury-gold w-max hover:text-luxury-gold transition-colors text-luxury-gold text-glow"
          >
            Voir TOUTES LES FILIALES
          </button>
        </div>
      </section>

      {/* Main analytics columns visual grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Comparative Revenue analytic chart */}
        <section className="lg:col-span-8 space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <h3 className="font-display text-xl text-luxury-charcoal">
                Performance des Salons
              </h3>
              <p className="font-sans text-xs text-luxury-gold-dark/85 mt-1">
                Revenus et fréquentation comparés par métropole.
              </p>
            </div>
            {/* Elegant luxury toggle buttons */}
            <div className="flex bg-luxury-gold/25 p-1 rounded-full border border-luxury-gold/50 text-glow">
              <button
                onClick={() => setChartMode('weekly')}
                className={`px-4 py-1.5 rounded-full font-sans text-[9px] font-bold uppercase tracking-wider transition-all duration-300 ${
                  chartMode === 'weekly'
                    ? 'bg-luxury-charcoal text-white shadow-sm'
                    : 'text-luxury-gold-dark hover:text-luxury-charcoal'
                }`}
              >
                HEBDOMADAIRE
              </button>
              <button
                onClick={() => setChartMode('monthly')}
                className={`px-4 py-1.5 rounded-full font-sans text-[9px] font-bold uppercase tracking-wider transition-all duration-300 ${
                  chartMode === 'monthly'
                    ? 'bg-luxury-charcoal text-white shadow-sm'
                    : 'text-luxury-gold-dark hover:text-luxury-charcoal'
                }`}
              >
                MENSUEL
              </button>
            </div>
          </div>

          <div className="luxury-card p-6 h-96 flex flex-col justify-between">
            {/* Dynamic CSS Responsive Column graph simulation */}
            <div className="flex-1 relative flex items-end gap-6 px-4 pt-10 pb-2">
              {chartData.map((data, idx) => {
                // Calculate percentages based on hardcoded max
                const maxVal = chartMode === 'weekly' ? 1000 : 4500;
                const kinshasaPercent = (data.kinshasa / maxVal) * 100;
                const lubumbashiPercent = (data.lubumbashi / maxVal) * 100;

                return (
                  <div
                    key={data.label}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer"
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {/* Visual columns overlay wrapper */}
                    <div className="w-full flex items-end justify-center gap-1.5 h-[230px] relative">
                      
                      {/* Interactive Custom Floating Currency Popup Tooltip */}
                      {hoveredBarIndex === idx && (
                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-luxury-charcoal text-white text-[9px] font-mono p-2 rounded shadow-xl z-10 whitespace-nowrap border border-luxury-gold/20 flex flex-col gap-0.5 pointer-events-none text-center champagne-glow">
                          <span className="font-bold">Kinshasa: {data.kinshasa}$</span>
                          <span className="opacity-70">L'bashi: {data.lubumbashi}$</span>
                        </div>
                      )}

                      {/* Lubumbashi pale column (champagne tone) */}
                      <div
                        className="w-1/2 bg-luxury-gold/40 hover:bg-luxury-gold/60 transition-all rounded-t-sm"
                        style={{ height: `${lubumbashiPercent}%` }}
                      ></div>
                      
                      {/* Kinshasa dark column */}
                      <div
                        className="w-1/2 bg-luxury-charcoal hover:bg-luxury-gold-dark transition-all rounded-t-sm"
                        style={{ height: `${kinshasaPercent}%` }}
                      ></div>
                    </div>
                    <span className="font-sans text-[10px] font-bold text-luxury-gold-dark/80 uppercase">
                      {data.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Legend row */}
            <div className="pt-4 border-t border-luxury-gold/30 flex justify-center gap-10">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-luxury-charcoal rounded-sm"></div>
                <span className="font-sans text-[10px] tracking-wider uppercase font-bold text-luxury-gold-dark">
                  KINSHASA
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-luxury-gold/50 rounded-sm"></div>
                <span className="font-sans text-[10px] tracking-wider uppercase font-bold text-luxury-gold-dark">
                  LUBUMBASHI
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Side Widget Section: Cabins real-time states */}
        <aside className="lg:col-span-4 space-y-8">
          <div>
            <h3 className="font-display text-xl text-luxury-charcoal">
              État des Cabines
            </h3>
            <p className="font-sans text-xs text-luxury-gold-dark/85 mt-1">
              Disponibilité temps réel à Gombe.
            </p>
          </div>

          <div className="space-y-3">
            {cabins.slice(0, 3).map((cabin, idx) => {
              // Custom colors matching states of Screen 3
              const iconMap = [
                { title: 'Chambre Spécialisée', styles: 'text-luxury-charcoal', badge: 'Occupé', badgeStyles: 'bg-luxury-accent/10 text-luxury-accent border border-luxury-accent/20' },
                { title: 'Espace Cosmétique Élite', styles: 'text-luxury-charcoal', badge: 'Disponible', badgeStyles: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
                { title: 'Suite Laser Clinique', styles: 'text-red-400 opacity-60', badge: 'Hors Service', badgeStyles: 'bg-red-50 text-red-500 border border-red-200' }
              ];
              const meta = iconMap[idx] || iconMap[0];

              return (
                <div key={cabin.id} className="luxury-card p-4 flex items-center gap-4 hover:border-luxury-accent">
                  <div className="w-10 h-10 bg-luxury-ivory border border-luxury-gold/30 rounded flex items-center justify-center font-bold text-luxury-gold-dark text-xs">
                    {cabin.code.replace('CABINE ', 'C')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-sans text-xs font-bold text-luxury-charcoal truncate`}>
                      {cabin.name}
                    </p>
                    <p className="text-[10px] text-luxury-gold-dark/80 truncate">
                      Lieu: {cabin.location}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase tracking-wider ${meta.badgeStyles}`}>
                    {idx === 0 ? 'Occupé' : idx === 1 ? 'Libre' : 'Inactif'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Premium visual Lounge visual image container */}
          <div className="relative h-48 rounded-lg overflow-hidden group shadow-md border border-luxury-gold/30">
            <img
              alt="Maison de Beauté Luxury Spa Interior"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAtaAmxBQvjWbp-iT5ALFSYdfJLvnD9sNf0rEdvpur-CwD3UPxxu_N6IHwNIlc8Nab0ks7i-6Bbwca5kIO19ROWp5WGzKSa7ZuvJRITxbNtu7QK76kvbTO5wQ3rAF75_2QiaAoZ4aOC1xH-BfCpt6RprefhnVJ_Acd5kP-DnDm48F4HuD76vbDeI4ZjrE1Pnyp5JRvldmuoUa0IAOL9DNVA4rjPyYO2KNtK50LevQC0EpYczu3XzgFQ5GLFMB2mbFzjO0kH78YAStA"
            />
            {/* Soft backdrop dark layer */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5">
              <p className="font-display text-base text-luxury-gold tracking-wide">
                L'Excellence Siiou
              </p>
              <p className="font-sans text-[10px] text-luxury-gold/70 uppercase tracking-widest font-bold mt-1">
                Gestion des standards de luxe.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Stock Usage Analytics Chart (7 Days evolution) */}
      <section className="space-y-6 pt-2">
        <div>
          <h3 className="font-display text-xl text-luxury-charcoal">
            Consommation des Produits de Stock
          </h3>
          <p className="font-sans text-xs text-luxury-gold-dark/85 mt-1">
            Évolution glissante de l'utilisation des consommables de soins (flacons, huiles, pots) sur les 7 derniers jours.
          </p>
        </div>

        <div className="luxury-card p-6 min-h-[320px] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-luxury-gold/15 pb-4 mb-4">
            <span className="font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-widest block">
              Indicateur de débit des cabines
            </span>
            <div className="flex gap-4 text-xs font-mono font-bold text-luxury-charcoal">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-luxury-accent inline-block" />
                Volume total prélevé : {stockUsageHistoryData.reduce((acc, d) => acc + d["Produits Utilisés"], 0)} unités
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stockUsageHistoryData}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorStockUsage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#b86f7a" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#b86f7a" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3ebe1" />
                <XAxis 
                  dataKey="label" 
                  stroke="#a3896b" 
                  style={{ fontSize: '10px', fontFamily: 'Inter', fontWeight: 600 }}
                />
                <YAxis 
                  stroke="#a3896b" 
                  style={{ fontSize: '10px', fontFamily: 'Inter' }}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1c1c1c', 
                    borderColor: '#a3896b',
                    borderRadius: '6px',
                    color: '#ffffff'
                  }}
                  itemStyle={{ color: '#fed7aa', fontSize: '11px' }}
                  labelStyle={{ fontSize: '11px', fontWeight: 'bold', color: '#ffffff', borderBottom: '1px solid #3f3f46', paddingBottom: '4px', marginBottom: '4px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="Produits Utilisés" 
                  stroke="#b86f7a" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorStockUsage)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Activities table logs logs */}
      <section className="space-y-6 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl text-luxury-charcoal">
              Dernières Activités
            </h3>
            <p className="font-sans text-xs text-luxury-gold-dark/85 mt-1">
              Historique des soins en cours et finalisés.
            </p>
          </div>
          <button className="font-sans text-[10px] font-bold text-luxury-gold-dark hover:text-luxury-charcoal flex items-center gap-1.5 uppercase tracking-widest border-b border-luxury-gold/60 pb-0.5">
            Télécharger le rapport
          </button>
        </div>

        <div className="luxury-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-luxury-ivory border-b border-luxury-gold/30">
                  <th className="py-4 px-6 font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-widest">
                    Collaborateur
                  </th>
                  <th className="py-4 px-6 font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-widest">
                    Service
                  </th>
                  <th className="py-4 px-6 font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-widest">
                    Client
                  </th>
                  <th className="py-4 px-6 font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-widest">
                    Heure
                  </th>
                  <th className="py-4 px-6 font-sans text-[10px] font-bold text-luxury-gold-dark uppercase tracking-widest">
                    Statut
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-gold/20">
                {activities.map((act) => (
                  <tr
                    key={act.id}
                    onClick={() => handleRowClick(act.staffName)}
                    className="group hover:bg-luxury-ivory/40 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-luxury-gold-dark/25 text-luxury-charcoal flex items-center justify-center font-sans text-[10px] font-bold border border-luxury-gold/30 group-hover:scale-105 transition-transform">
                          {act.staffInitials}
                        </div>
                        <span className="font-sans text-xs font-semibold text-luxury-charcoal group-hover:text-luxury-accent transition-colors">
                          {act.staffName}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-sans text-xs text-luxury-gold-dark/90 font-medium">
                      {act.serviceName}
                    </td>
                    <td className="py-4 px-6 font-sans text-xs text-luxury-charcoal/90 font-medium">
                      {act.clientName}
                    </td>
                    <td className="py-4 px-6 font-sans text-xs text-luxury-gold-dark/80">
                      {act.time}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 font-sans text-[9px] font-bold uppercase tracking-wider ${
                          act.status === 'EN COURS'
                            ? 'text-luxury-accent font-extrabold'
                            : 'text-luxury-gold-dark/70'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            act.status === 'EN COURS' ? 'bg-luxury-accent animate-pulse' : 'bg-luxury-gold-dark/40'
                          }`}
                        ></span>
                        {act.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
