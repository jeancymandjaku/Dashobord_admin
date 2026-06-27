import { LayoutDashboard, Calendar, Users, Sliders, LogOut, HelpCircle, Landmark, Package, X, Scissors } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogoutClick: () => void;
  selectedStaffId: string | null;
  clearSelectedStaff: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  onLogoutClick,
  selectedStaffId,
  clearSelectedStaff,
  isOpen,
  onClose,
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
    { id: 'planning', label: 'Planning & Agendas', icon: Calendar },
    { id: 'staff', label: 'Gestion du Personnel', icon: Users },
    { id: 'cabins', label: 'Configuration Cabines', icon: Sliders },
    { id: 'stock', label: 'Gestion de Stocks', icon: Package },
    { id: 'services', label: 'Services Prestige', icon: Scissors },
  ];

  const handleTabClick = (itemId: string) => {
    if (itemId === 'staff') {
      clearSelectedStaff();
    }
    setActiveTab(itemId);
    onClose(); // Automatically close side navigation panel on mobile touch / click
  };

  return (
    <aside className={`fixed left-0 top-0 h-full w-64 bg-luxury-darken flex flex-col py-8 px-6 border-r border-luxury-gold/25 z-50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      {/* Brand Identity */}
      <div className="mb-12 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Landmark className="text-luxury-gold w-6 h-6" />
            <h1 className="font-display text-lg tracking-widest uppercase text-white font-medium">
              Siiou DRC
            </h1>
          </div>
          <p className="font-sans text-[10px] tracking-[0.2em] text-luxury-gold/50 uppercase font-bold mt-1.5">
            Maison de Beauté
          </p>
        </div>
        {/* Mobile close button drawer trigger */}
        <button
          onClick={onClose}
          className="lg:hidden p-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-white/70 hover:text-white"
          title="Fermer"
        >
          <X size={16} />
        </button>
      </div>


      {/* Navigation Menu */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id || (item.id === 'staff' && selectedStaffId !== null);
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-4 py-3 px-4 rounded transition-all duration-300 text-left group ${
                isActive
                  ? 'text-luxury-charcoal font-semibold border-r-2 border-luxury-accent bg-luxury-gold/90 scale-[0.99] shadow-inner'
                  : 'text-luxury-gold/63 hover:text-white hover:bg-neutral-800/40'
              }`}
            >
              <IconComponent
                className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${
                  isActive ? 'text-luxury-charcoal' : 'text-luxury-gold/50'
                }`}
              />
              <span className="text-xs uppercase tracking-wider font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions & User Profile */}
      <div className="mt-auto space-y-6 pt-6 border-t border-white/10">
        <div className="space-y-2">
          <button className="w-full flex items-center gap-3 py-2 px-3 text-luxury-gold/60 hover:text-white text-xs tracking-wider transition-colors text-left font-medium">
            <HelpCircle className="w-4 h-4 text-luxury-gold/40" />
            <span>Aide</span>
          </button>
          
          <button
            onClick={onLogoutClick}
            className="w-full flex items-center gap-3 py-2 px-3 text-red-400 hover:text-red-300 text-xs tracking-wider transition-colors text-left font-medium"
          >
            <LogOut className="w-4 h-4 text-red-400/60" />
            <span>Déconnexion</span>
          </button>
        </div>

        {/* Current Admin User Profile card */}
        {(() => {
          const savedSession = localStorage.getItem('siiou_session_user');
          let loggedUser = { name: 'Jeancy Mandjaku', role: 'Directeur Opérations' };
          if (savedSession) {
            try {
              loggedUser = JSON.parse(savedSession);
            } catch (e) {
              // Ignore and keep fallback
            }
          }
          const isDefaultJeancy = loggedUser.name === 'Jeancy Mandjaku';
          const initials = loggedUser.name
            ? loggedUser.name
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()
            : 'AD';

          return (
            <div className="flex items-center gap-3 p-2 bg-neutral-900/60 rounded border border-white/5">
              <div className="w-10 h-10 rounded-full border border-luxury-gold/20 overflow-hidden bg-luxury-gold-dark/40 flex items-center justify-center shrink-0">
                {isDefaultJeancy ? (
                  <img
                    alt="Jeancy Mandjaku"
                    className="w-full h-full object-cover"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3qEClfTgxYQcSS-iaOE3uGfXLOhXbjfJ6DcYGkfkzpDZM9Ox-YKIwsfYZaFdXtp80bk7Cp7pMgvWey7wkoPkauxQD1c80pXYWSUcrxPVQVbINvfGPD5DOvCHb7mfYLp7gwJjfG1MucpeYNwA5pZiQgEVCl8DONrEoKcBs5K_X3itbs_qMpjihVpumTMkrW19jWsxLkpCfok0Lnqvk7rzDBQEftwL7J78rz2ClN6mfRlHN5KsQMT5fY0WhcZlsbkqGJXhr79a32Jg"
                  />
                ) : (
                  <span className="font-display text-xs font-semibold text-luxury-gold uppercase tracking-wider">
                    {initials}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate text-glow">{loggedUser.name}</p>
                <p className="text-[9px] uppercase tracking-wider text-luxury-gold/50 truncate">
                  {loggedUser.role || 'Administrateur Siiou'}
                </p>
              </div>
            </div>
          );
        })()}
      </div>
    </aside>
  );
}
