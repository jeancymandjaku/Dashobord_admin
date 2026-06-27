import { useState } from 'react';
import { CalendarCheck, Award, Users, Search, MoreVertical, Plus, UserCheck } from 'lucide-react';
import { StaffMember } from '../types';

interface StaffViewProps {
  staffList: StaffMember[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectStaff: (staff: StaffMember) => void;
  onOpenAddStaffModal: () => void;
}

export default function StaffView({
  staffList,
  searchQuery,
  setSearchQuery,
  onSelectStaff,
  onOpenAddStaffModal,
}: StaffViewProps) {
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<'Tous' | 'Kinshasa Gombe' | 'Lubumbashi Golf'>('Tous');

  // Multi-tier filtering
  const filteredStaff = staffList.filter((staff) => {
    // 1. Filter by location
    if (selectedRegionFilter !== 'Tous' && staff.location !== selectedRegionFilter) {
      return false;
    }
    // 2. Filter by name search
    return staff.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           staff.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-display text-2xl text-luxury-charcoal">
            Gestion du Personnel
          </h2>
          <p className="font-sans text-xs text-luxury-gold-dark/85 mt-1 max-w-2xl">
            Gérez vos talents, coordonnez les plannings et assurez l'excellence opérationnelle de vos maisons.
          </p>
        </div>
        
        <button
          onClick={onOpenAddStaffModal}
          className="bg-luxury-charcoal text-white px-5 py-2.5 rounded-full font-sans text-[11px] font-bold tracking-widest flex items-center gap-2 hover:bg-luxury-gold-dark hover:text-white transition-all transform active:scale-95 shadow-md uppercase"
        >
          <Plus className="w-4 h-4 text-luxury-gold" />
          <span>Ajouter un Collaborateur</span>
        </button>
      </div>

      {/* Filter Tabs & Search section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        
        {/* Region filter hubs */}
        <div className="flex bg-luxury-gold/25 p-1 rounded-full border border-luxury-gold/50 text-glow">
          {(['Tous', 'Kinshasa Gombe', 'Lubumbashi Golf'] as const).map((region) => (
            <button
              key={region}
              onClick={() => setSelectedRegionFilter(region)}
              className={`px-5 py-2 rounded-full font-sans text-[11px] font-semibold tracking-wider transition-all duration-300 ${
                selectedRegionFilter === region
                  ? 'bg-luxury-charcoal text-white shadow-sm font-bold'
                  : 'text-luxury-gold-dark hover:text-luxury-charcoal'
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Name level filtering */}
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-luxury-gold-dark/60 w-4 h-4 transition-colors group-focus-within:text-luxury-accent" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrer par nom..."
            className="w-full bg-white border border-luxury-gold/40 hover:border-luxury-gold rounded-lg pl-12 pr-4 py-3 text-xs outline-none transition-all placeholder:text-luxury-gold-dark/40 focus:ring-1 focus:ring-luxury-accent focus:border-luxury-accent"
          />
        </div>
      </div>

      {/* Staff lists Grid */}
      <div className="bg-white rounded-xl shadow-lg border border-luxury-gold/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-luxury-ivory text-luxury-gold-dark">
              <tr className="border-b border-luxury-gold/30">
                <th className="px-8 py-5 font-sans text-[10px] font-bold uppercase tracking-widest">
                  Collaborateur
                </th>
                <th className="px-8 py-5 font-sans text-[10px] font-bold uppercase tracking-widest">
                  Rôles &amp; Compétences
                </th>
                <th className="px-8 py-5 font-sans text-[10px] font-bold uppercase tracking-widest">
                  Localisation
                </th>
                <th className="px-8 py-5 font-sans text-[10px] font-bold uppercase tracking-widest">
                  Statut
                </th>
                <th className="px-8 py-5 font-sans text-[10px] font-bold uppercase tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-gold/20">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-luxury-gold-dark italic">
                    Aucun collaborateur trouvé correspondant à ces filtres.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => (
                  <tr
                    key={staff.id}
                    onClick={() => onSelectStaff(staff)}
                    className="hover:bg-luxury-ivory/35 transition-colors group cursor-pointer"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full overflow-hidden border border-luxury-gold/40 shadow-sm">
                          <img
                            alt={staff.name}
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                            src={staff.avatar}
                          />
                        </div>
                        <div>
                          <h4 className="font-sans text-xs font-bold text-luxury-charcoal group-hover:text-luxury-accent transition-colors">
                            {staff.name}
                          </h4>
                          <p className="font-sans text-[11px] text-luxury-gold-dark/80">
                            {staff.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {staff.roles.slice(0, 2).map((role) => (
                          <span
                            key={role}
                            className="px-2 py-0.5 bg-luxury-gold/15 text-luxury-gold-dark border border-luxury-gold/30 rounded-full text-[9px] font-bold uppercase tracking-wide"
                          >
                            {role.toLowerCase()}
                          </span>
                        ))}
                        {staff.roles.length > 2 && (
                          <span className="text-[9px] font-bold text-luxury-gold-dark/60 self-center">
                            +{staff.roles.length - 2} autres
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5 font-sans text-xs text-luxury-charcoal/90">
                      {staff.location}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            staff.status === 'Actif'
                              ? 'bg-emerald-500'
                              : staff.status === 'En Pause'
                              ? 'bg-amber-400 animate-pulse'
                              : 'bg-neutral-300'
                          }`}
                        ></span>
                        <span
                          className={`font-sans text-[11px] font-bold uppercase tracking-wide ${
                            staff.status === 'Actif'
                              ? 'text-emerald-700'
                              : staff.status === 'En Pause'
                              ? 'text-amber-700'
                              : 'text-neutral-500'
                          }`}
                        >
                          {staff.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button className="p-2 hover:bg-luxury-gold/20 rounded-full transition-colors text-luxury-gold-dark/80 hover:text-luxury-charcoal">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom metrics stat cards (Bento Grid model mirroring image 3) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        <div className="bg-luxury-charcoal text-luxury-gold p-6 rounded-xl flex flex-col justify-between min-h-[160px] relative overflow-hidden shadow-lg border-t-2 border-luxury-gold">
          <CalendarCheck className="text-luxury-gold/20 absolute -right-4 -bottom-4 w-28 h-28 pointer-events-none" />
          <p className="font-sans text-[10px] uppercase tracking-widest opacity-60 font-bold mb-4">
            Taux de Présence
          </p>
          <h3 className="font-display text-4xl text-white font-medium text-glow">98.2%</h3>
        </div>

        <div className="bg-white border border-luxury-gold/50 p-6 rounded-xl flex flex-col justify-between min-h-[160px] relative overflow-hidden transition-all hover:border-luxury-accent shadow-md">
          <Award className="text-luxury-gold/6 absolute -right-4 -bottom-4 w-28 h-28 pointer-events-none" />
          <p className="font-sans text-[10px] uppercase tracking-widest text-luxury-gold-dark/80 font-bold mb-4">
            Performance Moyenne
          </p>
          <h3 className="font-display text-4xl text-luxury-charcoal font-medium">4.9/5</h3>
        </div>

        <div className="bg-luxury-gold/60 text-luxury-gold-dark p-6 rounded-xl flex flex-col justify-between min-h-[160px] relative overflow-hidden shadow-md">
          <UserCheck className="text-luxury-gold-dark/10 absolute -right-4 -bottom-4 w-28 h-28 pointer-events-none" />
          <p className="font-sans text-[10px] uppercase tracking-widest opacity-70 font-bold mb-4">
            Total Collaborateurs
          </p>
          <h3 className="font-display text-4xl text-luxury-charcoal font-medium">24 Actifs</h3>
        </div>
      </section>
    </div>
  );
}
