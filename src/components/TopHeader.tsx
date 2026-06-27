import { useState } from 'react';
import { Search, Bell, Settings, Calendar, Plus, MessageCircle, CheckCircle, Clock, Menu } from 'lucide-react';

interface TopHeaderProps {
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onAddButtonClick?: () => void;
  addButtonLabel?: string;
  activeNotificationsCount: number;
  clearNotifications: () => void;
  onMenuClick?: () => void;
}

export default function TopHeader({
  title,
  subtitle = 'Aperçu Quotidien',
  searchPlaceholder = 'Rechercher...',
  searchQuery,
  setSearchQuery,
  onAddButtonClick,
  addButtonLabel,
  activeNotificationsCount,
  clearNotifications,
  onMenuClick,
}: TopHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);


  const notifications = [
    {
      id: 1,
      title: 'Nouvelle réservation',
      desc: 'Mme. Bukasa - Massage Signature 90min de 14:15 - Cabine 02.',
      time: 'Il y a 3 mins',
      unread: true,
    },
    {
      id: 2,
      title: 'Machine optimisée',
      desc: 'LPG Cellu M6 Alliance a terminé son cycle d’auto-calibration.',
      time: 'Il y a 10 mins',
      unread: true,
    },
    {
      id: 3,
      title: 'Planning approuvé',
      desc: 'Le planning hebdomadaire de Marie-Solange K. a été validé.',
      time: 'Il y a 1 heure',
      unread: false,
    },
  ];

  return (
    <header className="fixed top-0 right-0 w-full lg:w-[calc(100%-16rem)] h-20 bg-white/90 backdrop-blur-md shadow-sm border-b border-luxury-gold/30 flex justify-between items-center px-4 sm:px-10 z-40">
      {/* Brand View Indicator */}
      <div className="flex items-center gap-3 sm:gap-6">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-md hover:bg-luxury-gold/15 text-luxury-charcoal flex items-center justify-center transition-colors"
          title="Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-display text-lg sm:text-2xl font-medium text-luxury-charcoal truncate">
          {title}
        </span>
        <div className="h-6 w-px bg-luxury-gold/50 hidden sm:block"></div>
        <span className="font-sans text-[10px] sm:text-[11px] font-bold text-luxury-gold-dark uppercase tracking-[0.2em] truncate hidden sm:block">
          {subtitle}
        </span>
      </div>


      {/* Utilities Container */}
      <div className="flex items-center gap-8 w-1/2 justify-end">
        {/* Search Bar */}
        <div className="relative w-full max-w-xs group">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-luxury-gold-dark/60 w-4 h-4 transition-colors group-focus-within:text-luxury-accent" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 bg-luxury-ivory/60 border border-luxury-gold/40 hover:border-luxury-gold rounded-full text-xs font-medium placeholder:text-luxury-gold-dark/40 focus:ring-1 focus:ring-luxury-accent focus:border-luxury-accent transition-all outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-luxury-gold-dark/50 hover:text-luxury-charcoal text-[10px] uppercase font-bold tracking-wider"
            >
              Effacer
            </button>
          )}
        </div>

        {/* Buttons and dropdown triggers */}
        <div className="flex items-center gap-4">
          {/* Action Trigger Button */}
          {onAddButtonClick && addButtonLabel && (
            <button
              onClick={onAddButtonClick}
              className="bg-luxury-charcoal text-white px-5 py-2 rounded font-sans text-[11px] font-bold tracking-widest flex items-center gap-2 hover:bg-luxury-gold-dark hover:text-white transition-all transform active:scale-95 shadow-md uppercase"
            >
              <Plus className="w-4 h-4 text-luxury-gold" />
              <span>{addButtonLabel}</span>
            </button>
          )}

          <div className="h-6 w-[1px] bg-luxury-gold/40 mx-1"></div>

          {/* Interactive Custom Notification Bell */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="relative p-2 rounded-full hover:bg-luxury-gold/20 text-luxury-gold-dark hover:text-luxury-charcoal transition-all"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {activeNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-luxury-accent rounded-full border border-white animate-pulse"></span>
              )}
            </button>

            {/* Custom Dropdown Dialog Drawer */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-lg shadow-xl border border-luxury-gold/40 py-3 z-55 overflow-hidden animate-fade-in champagne-glow">
                <div className="flex justify-between items-center px-4 pb-2 border-b border-luxury-gold/20">
                  <h4 className="text-[11px] tracking-wider uppercase font-bold text-luxury-charcoal">
                    Notifications Récentes
                  </h4>
                  {activeNotificationsCount > 0 && (
                    <button
                      onClick={() => {
                        clearNotifications();
                        setDropdownOpen(false);
                      }}
                      className="text-[9px] font-semibold text-luxury-accent hover:underline uppercase"
                    >
                      Tout marquer lu
                    </button>
                  )}
                </div>
                <div className="divide-y divide-luxury-gold/10 max-h-64 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 text-left transition-colors hover:bg-luxury-ivory/50 ${
                        notif.unread && activeNotificationsCount > 0 ? 'bg-luxury-gold/5' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-xs font-semibold text-luxury-charcoal flex items-center gap-1.5">
                          {notif.unread && activeNotificationsCount > 0 && (
                            <span className="w-1.5 h-1.5 rounded-full bg-luxury-accent inline-block"></span>
                          )}
                          {notif.title}
                        </span>
                        <span className="text-[9px] text-luxury-gold-dark/60 font-medium whitespace-nowrap">
                          {notif.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-luxury-gold-dark/80 mt-1 line-clamp-2">
                        {notif.desc}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="px-4 pt-2 border-t border-luxury-gold/20 text-center">
                  <span className="text-[10px] text-luxury-gold-dark font-medium cursor-pointer hover:underline">
                    Voir toutes les alertes de garde
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Chat Bubble simulator inside App header */}
          <button
            onClick={() => setDropdownOpen(false)}
            className="p-2 rounded-full hover:bg-luxury-gold/20 text-luxury-gold-dark hover:text-luxury-charcoal transition-all"
            title="Messages Internes"
          >
            <MessageCircle className="w-5 h-5" />
          </button>

          <div className="h-6 w-[1px] bg-luxury-gold/40 mx-1"></div>

          {/* Connected Administrator Profile Headshot */}
          <div className="flex items-center gap-2">
            <img
              alt="Jeancy Mandjaku Avatar"
              className="w-8 h-8 rounded-full border border-luxury-gold/40 object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCPjBUTN6EQrYyoIRuXtHjbB_tM03SZQ5CN1JgOF_R0eLjHRWCjdx4VGBASRhLhCxX065tNzVJms3CcztEpgE5rDq3okO9d5c_DDnPImIcTgXoKqpOP7U0cGQ_Uv1PnGNhWYduUCz6frhFsrpHgkaJK6dBjrjDp9Lp8lDVFK6ANxIuD5dPT6tIhxxcltnCUHYsXolGbWu-HSFNR86l-r25FCfSwYyt9cq6TEF9bGlDV2NFjfNN2lBPvp5Zks4a8zvvatX4jAkN1AmU"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
