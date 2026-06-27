export interface WeeklySchedule {
  day: string;
  hours: string;
  isOff: boolean;
}

export interface Review {
  id: string;
  author: string;
  relativeTime: string;
  text: string;
  rating: number;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  hireDate: string;
  subtitle: string;
  location: string;
  avatar: string;
  score: number;
  roles: string[];
  status: 'Actif' | 'En Pause' | 'Inactif';
  weeklySchedule: WeeklySchedule[];
  reviews: Review[];
}

export interface Cabin {
  id: string;
  code: string;
  name: string;
  location: 'Kinshasa' | 'Lubumbashi';
  type: 'cabin' | 'machine' | 'suite';
  icon: string; // 'face' | 'sparkles' | 'bath' | 'bolt' etc represented as string
  isAvailable: boolean;
}

export interface Asset {
  id: string;
  category: string;
  name: string;
  serial: string;
  status: string;
  healthPercent: number;
  icon: string;
}

export interface Activity {
  id: string;
  staffName: string;
  staffInitials: string;
  serviceName: string;
  clientName: string;
  time: string;
  status: 'EN COURS' | 'TERMINÉ';
}

export interface Appointment {
  id: string;
  clientName: string;
  serviceName: string;
  staffId: string;
  cabinId: string;
  date: string; // 'YYYY-MM-DD'
  time: string; // 'HH:MM'
  duration: number; // minutes
  status: 'Confirmé' | 'En attente' | 'Annulé';
}

export interface StockItem {
  id: string;
  name: string;
  brand: string;
  category: 'Soin Visage' | 'Huiles' | 'Onglerie' | 'Consommables' | 'Coiffure';
  quantity: number;
  minThreshold: number;
  unit: string;
  location: 'Kinshasa' | 'Lubumbashi';
  price: number;
  lastSuppliedDate: string;
}

export interface StockLog {
  id: string;
  date: string;
  itemId: string;
  itemName: string;
  cabinId?: string;
  cabinName?: string;
  staffName: string;
  quantityUsed: number;
  unit: string;
}

export interface Service {
  id: string;
  name: string;
  category: 'Soin Visage' | 'Massage' | 'Onglerie' | 'Coiffure' | 'Épilation' | 'Soins Signature';
  duration: number; // minutes
  price: number; // USD
  description: string;
}

