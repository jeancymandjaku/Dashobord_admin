import { useState, FormEvent } from 'react';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import DashboardView from './components/DashboardView';
import StaffView from './components/StaffView';
import StaffDetailView from './components/StaffDetailView';
import CabinsView from './components/CabinsView';
import PlanningView from './components/PlanningView';
import StockView from './components/StockView';
import ServicesView from './components/ServicesView';

import {
  INITIAL_STAFF,
  INITIAL_CABINS,
  INITIAL_ASSETS,
  INITIAL_ACTIVITIES,
  INITIAL_APPOINTMENTS,
  INITIAL_STOCK,
  INITIAL_STOCK_LOGS,
  INITIAL_SERVICES,
} from './data';
import { StaffMember, Cabin, Asset, Activity, Appointment, StockItem, StockLog, Service } from './types';

import { Sparkles, ArrowRight, Lock, Key, Mail, Landmark } from 'lucide-react';

export default function App() {
  // Core application tab and selection state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  // Authentication access states: 'logged_in', 'logged_out_portal', 'logging_in'
  const [authState, setAuthState] = useState<'logged_in' | 'logged_out_portal' | 'logging_in'>(() => {
    const savedSession = localStorage.getItem('siiou_session_user');
    return savedSession ? 'logged_in' : 'logging_in';
  });
  const [showLogoutOverlay, setShowLogoutOverlay] = useState<boolean>(false);

  // Login & Registration form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  // Core reactive data tables (in-memory state persistence)
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [cabins, setCabins] = useState<Cabin[]>(INITIAL_CABINS);
  const [assets, setAssets] = useState<Asset[]>(INITIAL_ASSETS);
  const [activities, setActivities] = useState<Activity[]>(INITIAL_ACTIVITIES);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [stockList, setStockList] = useState<StockItem[]>(INITIAL_STOCK);
  const [stockLogs, setStockLogs] = useState<StockLog[]>(INITIAL_STOCK_LOGS);
  const [services, setServices] = useState<Service[]>(INITIAL_SERVICES);

  // Global utilities
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsCount, setNotificationsCount] = useState(2);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);


  // ----------------------------------------------------
  // Handlers & Business Logic API Proxies
  // ----------------------------------------------------

  const handleToggleCabinAvailability = (cabinId: string) => {
    setCabins((prevCabins) =>
      prevCabins.map((cabin) =>
        cabin.id === cabinId ? { ...cabin, isAvailable: !cabin.isAvailable } : cabin
      )
    );
  };

  const handleAddCabin = (newCabin: Omit<Cabin, 'id'>) => {
    const freshCabin: Cabin = {
      ...newCabin,
      id: `cab_${Date.now()}`,
    };
    setCabins((prev) => [...prev, freshCabin]);
  };

  const handleUpdateSkills = (staffId: string, updatedSkills: string[]) => {
    setStaffList((prevList) =>
      prevList.map((member) =>
        member.id === staffId ? { ...member, roles: updatedSkills } : member
      )
    );
    // Sync detailed view reference if matching selected staff
    if (selectedStaff && selectedStaff.id === staffId) {
      setSelectedStaff((prev) => (prev ? { ...prev, roles: updatedSkills } : null));
    }
  };

  const handleAddStaffInstance = (newStaff: StaffMember) => {
    setStaffList((prev) => [...prev, newStaff]);
  };

  const handleAddAppointment = (newApp: Omit<Appointment, 'id'>) => {
    const appointmentObj: Appointment = {
      ...newApp,
      id: `app_${Date.now()}`,
    };
    setAppointments((prev) => [...prev, appointmentObj]);

    // Also optionally append to "Dernières Activités" table
    const assocStaff = staffList.find((s) => s.id === newApp.staffId);
    const activityObj: Activity = {
      id: `act_${Date.now()}`,
      staffName: assocStaff ? assocStaff.name : 'Thérapeute',
      staffInitials: assocStaff
        ? assocStaff.name
            .split(' ')
            .map((item) => item[0])
            .join('')
        : 'TH',
      serviceName: newApp.serviceName,
      clientName: newApp.clientName,
      time: newApp.time,
      status: 'EN COURS',
    };
    setActivities((prev) => [activityObj, ...prev]);
  };

  const handleCancelAppointment = (appId: string) => {
    setAppointments((prev) => prev.filter((app) => app.id !== appId));
  };

  // Stock Management Handlers
  const handleAddStockProduct = (newProd: Omit<StockItem, 'id' | 'lastSuppliedDate'>) => {
    const product: StockItem = {
      ...newProd,
      id: `st-${Date.now()}`,
      lastSuppliedDate: '2026-06-12', // Current date matching metadata
    };
    setStockList((prev) => [product, ...prev]);
  };

  const handleReplenishStockProduct = (id: string, amount: number) => {
    setStockList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + amount,
              lastSuppliedDate: '2026-06-12',
            }
          : item
      )
    );
  };

  const handleRecordStockUsage = (itemId: string, qty: number, staffName: string, cabinId: string) => {
    const targetItem = stockList.find((item) => item.id === itemId);
    if (!targetItem) return false;

    if (targetItem.quantity < qty) return false;

    // Deduct stock quantity reactive state
    setStockList((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: item.quantity - qty } : item
      )
    );

    // Create a new stock log
    const assocCabin = cabins.find((c) => c.id === cabinId);
    const newLog: StockLog = {
      id: `log-${Date.now()}`,
      date: '2026-06-12',
      itemId,
      itemName: targetItem.name,
      cabinId,
      cabinName: assocCabin ? `${assocCabin.code} - ${assocCabin.name}` : undefined,
      staffName,
      quantityUsed: qty,
      unit: targetItem.unit,
    };
    setStockLogs((prev) => [newLog, ...prev]);

    // Increment admin navigation bell alerts if product quantity hits or falls deep under critical threshold
    if (targetItem.quantity - qty <= targetItem.minThreshold) {
      setNotificationsCount((c) => c + 1);
    }

    return true;
  };

  // Service Catalog Handlers
  const handleAddService = (newService: Omit<Service, 'id'>) => {
    const service: Service = {
      ...newService,
      id: `ser-${Date.now()}`,
    };
    setServices((prev) => [service, ...prev]);
  };

  const handleUpdateService = (updatedService: Service) => {
    setServices((prev) =>
      prev.map((s) => (s.id === updatedService.id ? updatedService : s))
    );
  };

  const handleDeleteService = (serviceId: string) => {
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
  };


  // Cross-page navigation: select staff-member from dashboard log activities
  const handleSelectStaffByName = (name: string) => {
    const matchingStaff = staffList.find(
      (m) => m.name.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(m.name.toLowerCase())
    );
    if (matchingStaff) {
      setSelectedStaff(matchingStaff);
      setActiveTab('staff');
    }
  };

  // Login handler
  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Veuillez compléter tous les champs.');
      return;
    }

    const emailClean = loginEmail.toLowerCase().trim();
    
    // Check local storage registered users
    const registeredUsersStr = localStorage.getItem('siiou_users');
    let registeredUsers = [];
    try {
      registeredUsers = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];
    } catch (err) {
      registeredUsers = [];
    }
    
    // Find matching user
    const foundUser = registeredUsers.find(
      (u: any) => u.email.toLowerCase() === emailClean && u.password === loginPassword
    );

    const isDefaultAdmin = emailClean === 'admin@siiou.cd' && (loginPassword === 'admin' || loginPassword === 'siiou2026');

    if (foundUser || isDefaultAdmin) {
      const activeUser = foundUser || { name: 'Jeancy Mandjaku', email: 'admin@siiou.cd', role: 'Directeur Opérations' };
      localStorage.setItem('siiou_session_user', JSON.stringify(activeUser));
      setAuthState('logged_in');
      setLoginError('');
      setLoginEmail('');
      setLoginPassword('');
    } else {
      setLoginError('Identifiants incorrects. Réessayez avec admin@siiou.cd / admin, ou créez un compte.');
    }
  };

  // Register handler
  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!registerName.trim() || !registerEmail.trim() || !registerPassword) {
      setLoginError('Veuillez remplir tous les champs du formulaire.');
      return;
    }

    const emailClean = registerEmail.toLowerCase().trim();

    // Check if user already exists or matches default admin
    if (emailClean === 'admin@siiou.cd') {
      setLoginError('Cet email est réservé pour la Direction Générale.');
      return;
    }

    const registeredUsersStr = localStorage.getItem('siiou_users');
    let registeredUsers = [];
    try {
      registeredUsers = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];
    } catch (err) {
      registeredUsers = [];
    }

    if (registeredUsers.some((u: any) => u.email.toLowerCase() === emailClean)) {
      setLoginError('Un compte administratif existe déjà avec cette adresse email.');
      return;
    }

    // Add new administrative user
    const newUser = {
      name: registerName.trim(),
      email: emailClean,
      password: registerPassword,
      role: 'Administrateur Siiou'
    };

    const updatedUsers = [...registeredUsers, newUser];
    localStorage.setItem('siiou_users', JSON.stringify(updatedUsers));

    setRegisterSuccess(`Compte créé pour ${registerName.trim()} ! Connectez-vous.`);
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
    setIsRegisterMode(false);
    setLoginEmail(emailClean); // pre-fill email
    setLoginError('');
  };

  // Resource Usage rate computation
  const computeResourceUsagePercent = () => {
    const availableCabins = cabins.filter((c) => c.isAvailable).length;
    return Math.round((availableCabins / cabins.length) * 100) || 0;
  };

  // ----------------------------------------------------
  // Dynamic Views Router Switchboard
  // ----------------------------------------------------

  const renderActiveView = () => {
    // If selectedStaff is defined, override current tab and show deep detailed profile
    if (selectedStaff) {
      return (
        <StaffDetailView
          staff={selectedStaff}
          onBack={() => setSelectedStaff(null)}
          onUpdateSkills={handleUpdateSkills}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            staffCount={staffList.length}
            resourceUsagePercent={computeResourceUsagePercent()}
            cabins={cabins}
            activities={activities}
            stockLogs={stockLogs}
            onSelectStaffByName={handleSelectStaffByName}
            onNavigateToTab={(tab) => {
              setSelectedStaff(null);
              setActiveTab(tab);
            }}
          />
        );
      case 'planning':
        return (
          <PlanningView
            appointments={appointments}
            staffList={staffList}
            cabins={cabins}
            onAddAppointment={handleAddAppointment}
            onCancelAppointment={handleCancelAppointment}
          />
        );
      case 'staff':
        return (
          <StaffView
            staffList={staffList}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSelectStaff={(staff) => setSelectedStaff(staff)}
            onOpenAddStaffModal={() => {
              // Quick helper triggers mock user creation
              const mockTherapist: StaffMember = {
                id: `st_${Date.now()}`,
                name: 'Jeannette M.',
                email: 'j.mand@siiou.cd',
                phone: '+243 85 990 1234',
                hireDate: '12 Juin 2026',
                subtitle: 'Thérapeute Bien-Être & Cosmétiques',
                location: 'Lubumbashi Golf',
                avatar:
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuCPjBUTN6EQrYyoIRuXtHjbB_tM03SZQ5CN1JgOF_R0eLjHRWCjdx4VGBASRhLhCxX065tNzVJms3CcztEpgE5rDq3okO9d5c_DDnPImIcTgXoKqpOP7U0cGQ_Uv1PnGNhWYduUCz6frhFsrpHgkaJK6dBjrjDp9Lp8lDVFK6ANxIuD5dPT6tIhxxcltnCUHYsXolGbWu-HSFNR86l-r25FCfSwYyt9cq6TEF9bGlDV2NFjfNN2lBPvp5Zks4a8zvvatX4jAkN1AmU',
                score: 4.7,
                roles: ['AROMATHÉRAPIE', 'SOIN PIEDS ÉLITE'],
                status: 'Actif',
                weeklySchedule: [
                  { day: 'LUN', hours: '09:00 - 18:00', isOff: false },
                  { day: 'MAR', hours: '09:00 - 18:00', isOff: false },
                  { day: 'MER', hours: '09:00 - 18:00', isOff: false },
                  { day: 'JEU', hours: '09:00 - 18:00', isOff: false },
                  { day: 'VEN', hours: '09:00 - 18:00', isOff: false },
                  { day: 'SAM', hours: 'OFF', isOff: true },
                  { day: 'DIM', hours: 'OFF', isOff: true },
                ],
                reviews: [],
              };
              handleAddStaffInstance(mockTherapist);
            }}
          />
        );
      case 'cabins':
        return (
          <CabinsView
            cabins={cabins}
            assets={assets}
            onToggleCabinAvailability={handleToggleCabinAvailability}
            onAddCabin={handleAddCabin}
          />
        );
      case 'stock':
        return (
          <StockView
            stockList={stockList}
            stockLogs={stockLogs}
            cabins={cabins}
            staffList={staffList}
            onAddProduct={handleAddStockProduct}
            onReplenishProduct={handleReplenishStockProduct}
            onRecordUsage={handleRecordStockUsage}
          />
        );
      case 'services':
        return (
          <ServicesView
            services={services}
            onAddService={handleAddService}
            onUpdateService={handleUpdateService}
            onDeleteService={handleDeleteService}
          />
        );
      default:
        return (
          <div className="text-center py-20 text-neutral-500 italic">
            Sélectionnez une option de navigation dans le menu de gauche.
          </div>
        );
    }
  };

  // Determine current readable title and subtitling for header indicators
  const getHeaderMeta = () => {
    if (selectedStaff) {
      return {
        title: selectedStaff.name,
        subtitle: 'Fiche Talent Ébène',
        placeholder: 'Rechercher compétences (ex: Massage)',
      };
    }

    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'Tableau de Bord',
          subtitle: 'Aperçu Gombe Siiou',
          placeholder: 'Filtrer collaborateurs ou cabines',
        };
      case 'planning':
        return {
          title: 'Planning & Agendas',
          subtitle: 'Coordination journalière',
          placeholder: 'Rechercher client ou cabine',
        };
      case 'staff':
        return {
          title: 'Gestion du Personnel',
          subtitle: 'Salons & Intervenants',
          placeholder: 'Rechercher collaborateurs...',
        };
      case 'cabins':
        return {
          title: 'Configuration Cabines',
          subtitle: 'Actifs matériels & chambres',
          placeholder: 'Trouver cabine...',
        };
      case 'stock':
        return {
          title: 'Gestion de Stocks',
          subtitle: 'Produits & Alertes cabines',
          placeholder: 'Trouver produit ou marque...',
        };
      case 'services':
        return {
          title: 'Prestations de Prestige',
          subtitle: 'Catalogue des services & rituels de soin',
          placeholder: 'Trouver un soin ou une catégorie ...',
        };
      default:
        return {
          title: 'Maison de Beauté Siiou',
          subtitle: 'Opérations de Prestige',
          placeholder: 'Rechercher...',
        };
    }
  };

  const headerMeta = getHeaderMeta();

  // ----------------------------------------------------
  // Root Level Auth Screens Router
  // ----------------------------------------------------

  // 1. Session Ended page (Screen 5) with atmospheric starry floaters
  if (authState === 'logged_out_portal') {
    return (
      <div className="relative min-h-screen bg-luxury-darken text-white flex flex-col justify-center items-center px-6 overflow-hidden">
        {/* Stellar floating bubbles inside background - Screen 5 */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute w-3 h-3 bg-luxury-gold rounded-full top-1/4 left-1/5 animate-float opacity-10"></div>
          <div className="absolute w-2 h-2 bg-white rounded-full top-2/3 left-3/4 animate-float opacity-15"></div>
          <div className="absolute w-4 h-4 bg-luxury-gold rounded-full top-1/3 left-2/3 animate-float opacity-10"></div>
          <div className="absolute w-2 h-2 bg-luxury-gold rounded-full top-4/5 left-1/3 animate-float opacity-5"></div>
        </div>

        <div className="text-center max-w-sm space-y-8 z-10">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-luxury-charcoal border border-luxury-gold/30 rounded-full flex items-center justify-center shadow-lg">
              <Lock className="text-luxury-gold w-6 h-6" />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl font-light tracking-wide text-luxury-gold">
              Session Terminée
            </h1>
            <p className="font-sans text-xs text-luxury-gold/60 uppercase tracking-[0.2em] font-bold">
              Sécurité Maison Siiou
            </p>
          </div>

          <p className="font-sans text-xs text-neutral-400 leading-relaxed font-semibold">
            Votre session s'est terminée en toute sécurité. reconnectez-vous pour continuer la gestion des cabines et collaborateurs.
          </p>

          <button
            onClick={() => setAuthState('logging_in')}
            className="w-full bg-luxury-gold text-luxury-charcoal hover:bg-white hover:text-black py-3 rounded font-sans text-[11px] font-bold tracking-[0.2em] transition-all transform active:scale-95 shadow-lg uppercase"
          >
            Se Reconnecter
          </button>
        </div>
      </div>
    );
  }

  // 2. Authentication Login Page (Screen 7) with dynamic entries validation
  if (authState === 'logging_in') {
    return (
      <div className="min-h-screen bg-luxury-ivory text-luxury-charcoal flex items-center justify-center p-6 relative overflow-hidden">
        {/* Visual atmospheric stars inside page margins */}
        <div className="absolute top-10 left-10 text-luxury-gold/20 pointer-events-none select-none">
          <Sparkles size={60} />
        </div>
        <div className="absolute bottom-10 right-10 text-luxury-gold/20 pointer-events-none select-none">
          <Sparkles size={45} className="animate-pulse" />
        </div>

        <div className="w-full max-w-md bg-white p-10 rounded-xl shadow-xl border border-luxury-gold/50 space-y-6 relative z-10">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-1">
              <Landmark className="text-luxury-accent w-8 h-8" />
            </div>
            <h2 className="font-display text-2xl text-luxury-charcoal tracking-wide">
              Maison Siiou
            </h2>
            <p className="font-sans text-[10px] text-luxury-gold-dark uppercase tracking-widest font-bold">
              Système de Gestion Opérationnelle de Prestige
            </p>
          </div>

          {/* Toggle Tab between Sign In & Sign Up */}
          <div className="flex border-b border-luxury-gold/20 pb-1">
            <button
              id="tab-signin-trigger"
              type="button"
              onClick={() => {
                setIsRegisterMode(false);
                setLoginError('');
                setRegisterSuccess('');
              }}
              className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
                !isRegisterMode
                  ? 'border-luxury-accent text-luxury-charcoal'
                  : 'border-transparent text-neutral-400 hover:text-luxury-charcoal'
              }`}
            >
              Se Connecter
            </button>
            <button
              id="tab-signup-trigger"
              type="button"
              onClick={() => {
                setIsRegisterMode(true);
                setLoginError('');
                setRegisterSuccess('');
              }}
              className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
                isRegisterMode
                  ? 'border-luxury-accent text-luxury-charcoal'
                  : 'border-transparent text-neutral-400 hover:text-luxury-charcoal'
              }`}
            >
              S'enregistrer
            </button>
          </div>

          {/* Quick error popup alert */}
          {loginError && (
            <div className="p-3.5 bg-rose-50 text-rose-700 font-sans text-xs font-semibold rounded border border-rose-200 animate-fade-in text-center">
              {loginError}
            </div>
          )}

          {/* Quick success registration message */}
          {registerSuccess && (
            <div className="p-3.5 bg-emerald-50 text-emerald-800 font-sans text-xs font-semibold rounded border border-emerald-200 animate-fade-in text-center">
              {registerSuccess}
            </div>
          )}

          {!isRegisterMode ? (
            /* Sign In form */
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-luxury-gold-dark block">
                  Adresse Email Professionnelle
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-luxury-gold-dark/50 w-4 h-4" />
                  <input
                    type="email"
                    required
                    id="login-email-input"
                    placeholder="admin@siiou.cd"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 hover:border-luxury-gold rounded pl-10 pr-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-luxury-accent font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-luxury-gold-dark block">
                  Mot de passe de Sécurité
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 text-luxury-gold-dark/50 w-4 h-4" />
                  <input
                    type="password"
                    required
                    id="login-password-input"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 hover:border-luxury-gold rounded pl-10 pr-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-luxury-accent font-sans"
                  />
                </div>
              </div>

              {/* Demo Credentials quick auto-filler badge */}
              <div className="p-3 bg-luxury-ivory/50 rounded border border-luxury-gold/20 flex flex-col gap-1 text-center">
                <span className="text-[9px] font-bold text-luxury-gold-dark uppercase tracking-wider">
                  Accès Démo Rapide (Un clic)
                </span>
                <button
                  id="btn-autofill-demo-credentials"
                  type="button"
                  onClick={() => {
                    setLoginEmail('admin@siiou.cd');
                    setLoginPassword('admin');
                    setLoginError('');
                    setRegisterSuccess('');
                  }}
                  className="text-xs text-luxury-accent hover:text-luxury-charcoal font-semibold underline decoration-luxury-accent/30 transition-colors"
                >
                  Remplir avec admin@siiou.cd / admin
                </button>
              </div>

              <button
                type="submit"
                id="btn-login-submit"
                className="w-full bg-luxury-charcoal hover:bg-luxury-gold-dark text-white py-3.5 rounded font-sans text-[11px] font-bold tracking-widest transition-all uppercase flex items-center justify-center gap-2"
              >
                <span>Accéder à l'Espace</span>
                <ArrowRight size={14} className="text-luxury-gold" />
              </button>
            </form>
          ) : (
            /* Sign Up form */
            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-luxury-gold-dark block">
                  Nom Complet du Collaborateur
                </label>
                <input
                  type="text"
                  required
                  id="register-name-input"
                  placeholder="ex: Marie-Sophie Kabongo"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 hover:border-luxury-gold rounded px-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-luxury-accent font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-luxury-gold-dark block">
                  Adresse Email d'Accès
                </label>
                <input
                  type="email"
                  required
                  id="register-email-input"
                  placeholder="sophie@siiou.cd"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 hover:border-luxury-gold rounded px-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-luxury-accent font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-sans text-[10px] font-bold uppercase tracking-wider text-luxury-gold-dark block">
                  Choisir un Mot de passe
                </label>
                <input
                  type="password"
                  required
                  id="register-password-input"
                  placeholder="Minimum 4 caractères"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold/40 hover:border-luxury-gold rounded px-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-luxury-accent font-sans"
                />
              </div>

              <div className="p-3 bg-neutral-50 rounded border border-neutral-200 text-center">
                <p className="text-[10px] text-neutral-500 font-sans leading-relaxed">
                  Le compte créé sera enregistré localement dans ce navigateur de manière permanente.
                </p>
              </div>

              <button
                type="submit"
                id="btn-register-submit"
                className="w-full bg-luxury-charcoal hover:bg-luxury-gold-dark text-white py-3.5 rounded font-sans text-[11px] font-bold tracking-widest transition-all uppercase flex items-center justify-center gap-2"
              >
                <span>Créer mon Compte Administrateur</span>
                <ArrowRight size={14} className="text-luxury-gold" />
              </button>
            </form>
          )}

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setAuthState('logged_out_portal')}
              className="text-[10px] text-neutral-400 hover:text-luxury-accent uppercase font-semibold tracking-wider"
            >
              Retourner au portail de veille
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Normal Authenticated workspace dashboard view
  return (
    <div className="min-h-screen bg-luxury-ivory text-luxury-charcoal flex relative overflow-x-hidden">
      {/* Mobile Sidebar click-away backdrop overlay */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-luxury-darken/60 backdrop-blur-xs z-45 lg:hidden"
        />
      )}

      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setSelectedStaff(null);
          setActiveTab(tab);
        }}
        selectedStaffId={selectedStaff ? selectedStaff.id : null}
        clearSelectedStaff={() => setSelectedStaff(null)}
        onLogoutClick={() => setShowLogoutOverlay(true)}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* Top action header indicator */}
      <TopHeader
        title={headerMeta.title}
        subtitle={headerMeta.subtitle}
        searchPlaceholder={headerMeta.placeholder}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeNotificationsCount={notificationsCount}
        clearNotifications={() => setNotificationsCount(0)}
        onMenuClick={() => setMobileSidebarOpen(true)}
      />

      {/* Main active layout viewport scroll area */}
      <main className="flex-1 ml-0 lg:ml-64 pt-20 px-4 sm:px-10 pb-16 min-h-screen">
        <div className="max-w-7xl mx-auto pt-8">{renderActiveView()}</div>
      </main>

      {/* Sleek confirmation logout backdrop overlay modal - Screen 6 */}
      {showLogoutOverlay && (
        <div className="fixed inset-0 bg-luxury-darken/80 backdrop-blur-md z-[200] flex justify-center items-center p-6 animate-fade-in">
          <div className="w-full max-w-sm bg-white p-8 rounded-lg shadow-2xl border border-luxury-gold text-center space-y-6">
            <div className="space-y-2">
              <h3 className="font-display text-xl text-luxury-charcoal font-semibold">
                Souhaitez-vous quitter votre session ?
              </h3>
              <p className="font-sans text-[10px] text-luxury-gold-dark uppercase tracking-widest font-bold">
                Maison Siiou Sûreté
              </p>
            </div>

            <p className="font-sans text-xs text-neutral-500 leading-relaxed font-semibold">
              Cela bloquera l'accès à l'agenda et réinitialisera temporairement le tableau de bord local.
            </p>

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => setShowLogoutOverlay(false)}
                className="flex-1 bg-white border border-luxury-gold py-3 rounded font-sans text-[10px] font-bold tracking-widest hover:bg-luxury-ivory text-neutral-700 transition-colors uppercase"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setShowLogoutOverlay(false);
                  localStorage.removeItem('siiou_session_user');
                  setAuthState('logged_out_portal');
                }}
                className="flex-1 bg-[#b86f7a] hover:bg-luxury-charcoal text-white py-3 rounded font-sans text-[10px] font-bold tracking-widest transition-all uppercase"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
