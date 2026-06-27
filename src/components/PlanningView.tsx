import { useState, FormEvent } from 'react';
import { Plus, Calendar, Clock, User, Check, X, ShieldAlert, Sparkles, MapPin } from 'lucide-react';
import { Appointment, StaffMember, Cabin } from '../types';

interface PlanningViewProps {
  appointments: Appointment[];
  staffList: StaffMember[];
  cabins: Cabin[];
  onAddAppointment: (newApp: Omit<Appointment, 'id'>) => void;
  onCancelAppointment: (appId: string) => void;
}

export default function PlanningView({
  appointments,
  staffList,
  cabins,
  onAddAppointment,
  onCancelAppointment,
}: PlanningViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  
  // New appointment form elements
  const [clientName, setClientName] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [selectedCabinId, setSelectedCabinId] = useState('');
  const [selectedTime, setSelectedTime] = useState('14:00');
  const [duration, setDuration] = useState(60);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !serviceName.trim() || !selectedStaffId || !selectedCabinId) return;

    onAddAppointment({
      clientName: clientName.trim(),
      serviceName: serviceName.trim(),
      staffId: selectedStaffId,
      cabinId: selectedCabinId,
      date: '2026-06-12', // Static active system date matching mockup day
      time: selectedTime,
      duration: Number(duration),
      status: 'Confirmé',
    });

    // Reset Form and close
    setClientName('');
    setServiceName('');
    setSelectedStaffId('');
    setSelectedCabinId('');
    setSelectedTime('14:00');
    setDuration(60);
    setModalOpen(false);
  };

  return (
    <div className="space-y-10 animate-fade-in relative">
      
      {/* Visual Add Appointment Modal */}
      {modalOpen && (
        <>
          <div
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-neutral-950/40 backdrop-blur-sm z-55 transition-opacity"
          ></div>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl shadow-2xl p-8 border border-luxury-gold z-[100] animate-fade-in">
            <div className="flex justify-between items-center border-b border-luxury-gold/30 pb-4">
              <h3 className="font-display text-lg font-bold text-luxury-charcoal">
                Planifier une Cabine &amp; Soin
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 hover:bg-luxury-gold/25 rounded-full text-luxury-gold-dark"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 pt-4">
              
              <div className="space-y-1">
                <label className="font-sans text-[10px] uppercase tracking-wider text-luxury-gold-dark font-bold block">
                  Nom Client
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Mme. Bukasa"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                />
              </div>

              <div className="space-y-1">
                <label className="font-sans text-[10px] uppercase tracking-wider text-luxury-gold-dark font-bold block">
                  Cure / Traitement
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Soin Visage Éclat"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-sans text-[10px] uppercase tracking-wider text-luxury-gold-dark font-bold block">
                    Heure début
                  </label>
                  <input
                    type="time"
                    required
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-sans text-[10px] uppercase tracking-wider text-luxury-gold-dark font-bold block">
                    Durée (mins)
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none"
                  >
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>60 min</option>
                    <option value={75}>75 min</option>
                    <option value={90}>90 min</option>
                    <option value={120}>120 min</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-sans text-[10px] uppercase tracking-wider text-luxury-gold-dark font-bold block">
                  Thérapeute en Charge
                </label>
                <select
                  required
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                >
                  <option value="">-- Choisir --</option>
                  {staffList.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.subtitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-sans text-[10px] uppercase tracking-wider text-luxury-gold-dark font-bold block">
                  Cabine de Soin
                </label>
                <select
                  required
                  value={selectedCabinId}
                  onChange={(e) => setSelectedCabinId(e.target.value)}
                  className="w-full bg-luxury-ivory/60 border border-luxury-gold py-2 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                >
                  <option value="">-- Choisir --</option>
                  {cabins.map((cb) => (
                    <option key={cb.id} value={cb.id}>
                      {cb.code} - {cb.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-luxury-gold/20 flex gap-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-white border border-luxury-gold py-2 rounded font-sans text-[10px] font-bold tracking-widest hover:bg-luxury-ivory transition-colors uppercase"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-luxury-charcoal hover:bg-luxury-gold-dark text-white py-2 rounded font-sans text-[10px] font-bold tracking-widest transition-all uppercase"
                >
                  Confirmer
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Header section representing daily calendars */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="font-display text-2xl text-luxury-charcoal">
            Planning &amp; Agendas
          </h2>
          <div className="flex items-center gap-2 mt-1.5">
            <Calendar size={14} className="text-luxury-accent" />
            <p className="font-sans text-xs text-luxury-gold-dark/95 font-bold uppercase tracking-wide">
              VENDREDI 12 JUIN 2026
            </p>
          </div>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="bg-luxury-charcoal text-white px-5 py-2.5 rounded-full font-sans text-[11px] font-bold tracking-widest flex items-center gap-2 hover:bg-luxury-gold-dark hover:text-white transition-all transform active:scale-95 shadow-md uppercase"
        >
          <Plus className="w-4.5 h-4.5 text-luxury-gold" />
          <span>Planifier un Soin</span>
        </button>
      </div>

      {/* Main Agenda timelines layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Active Bookings columns timeline block */}
        <section className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center bg-luxury-charcoal p-4 rounded-lg text-white font-sans text-xs border border-luxury-gold/20 shadow-md">
            <span className="font-bold uppercase tracking-wider">Timeline des Cabines</span>
            <span className="text-[10px] opacity-70">Heure Système: 15h00 Kinshasa</span>
          </div>

          <div className="space-y-4">
            {appointments.length === 0 ? (
              <div className="luxury-card p-12 text-center text-xs text-luxury-gold-dark italic">
                Aucun soin planifié pour cette journée.
              </div>
            ) : (
              appointments.map((app) => {
                const companionStaff = staffList.find((s) => s.id === app.staffId);
                const associatedCabin = cabins.find((c) => c.id === app.cabinId);
                return (
                  <div
                    key={app.id}
                    className="luxury-card p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-luxury-accent group transition-all duration-300"
                  >
                    <div className="flex items-start gap-4">
                      {/* Interactive Time display badge */}
                      <div className="bg-luxury-ivory text-luxury-charcoal font-sans px-3.5 py-2 rounded border border-luxury-gold text-center shrink-0 min-w-[70px]">
                        <p className="text-xs font-extrabold flex items-center gap-1 justify-center">
                          <Clock size={12} className="text-luxury-accent inline" />
                          {app.time}
                        </p>
                        <p className="text-[9px] text-luxury-gold-dark font-semibold tracking-wider mt-0.5 uppercase">
                          {app.duration} MIN
                        </p>
                      </div>

                      {/* Main client + service detailed row */}
                      <div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-luxury-accent bg-luxury-accent/5 px-1.5 py-0.5 rounded border border-luxury-accent/10 inline-block font-sans">
                          {app.status}
                        </span>
                        <h4 className="font-sans text-xs font-bold text-luxury-charcoal mt-1.5">
                          {app.clientName}
                        </h4>
                        <p className="font-sans text-[11px] text-luxury-gold-dark/80 font-medium mt-0.5">
                          {app.serviceName}
                        </p>
                      </div>
                    </div>

                    {/* Associated Cabin and assigned Staff row */}
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                      <div className="text-left py-1 text-xs">
                        <p className="text-[9px] font-bold text-luxury-gold-dark/60 uppercase select-none">
                          ESPACE / CABINE
                        </p>
                        <p className="font-semibold text-luxury-charcoal/95 mt-0.5 text-[11px]">
                          {associatedCabin ? associatedCabin.name : 'Non assignée'}
                        </p>
                      </div>

                      <div className="text-left py-1 text-xs">
                        <p className="text-[9px] font-bold text-luxury-gold-dark/60 uppercase select-none">
                          COORDINATEUR
                        </p>
                        <p className="font-semibold text-luxury-accent mt-0.5 text-[11px] group-hover:underline cursor-pointer">
                          {companionStaff ? companionStaff.name : 'Non assigné'}
                        </p>
                      </div>

                      {/* Cancel actions trigger */}
                      <button
                        onClick={() => onCancelAppointment(app.id)}
                        className="text-[9px] font-bold text-neutral-400 hover:text-red-500 uppercase tracking-widest border border-dashed border-neutral-300 hover:border-red-200 rounded px-2.5 py-1.5 transition-all text-glow"
                        title="Annuler le soin"
                      >
                        Retirer
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Side summary info box card */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="luxury-card p-6 bg-luxury-ivory/50 space-y-4">
            <h3 className="font-display text-base text-luxury-charcoal border-b border-luxury-gold/30 pb-3 font-semibold flex items-center gap-2">
              <Sparkles size={16} className="text-luxury-accent" />
              Récapitulatif Cabines
            </h3>

            <div className="divide-y divide-luxury-gold/20 text-xs text-luxury-gold-dark space-y-3.5">
              <div className="flex justify-between items-center pt-3">
                <span className="font-sans font-medium">Cabines Occupées</span>
                <span className="font-mono font-bold text-luxury-charcoal">
                  {appointments.length}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3.5">
                <span className="font-sans font-medium">Thérapeutes Actifs</span>
                <span className="font-mono font-bold text-luxury-charcoal">
                  {staffList.filter((s) => s.status === 'Actif').length}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3.5">
                <span className="font-sans font-medium">Filiale Directe</span>
                <span className="font-sans font-bold text-luxury-accent text-glow">
                  Gombe Central
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-luxury-charcoal rounded-xl text-white space-y-4 shadow-md relative overflow-hidden">
            <MapPin className="text-luxury-gold/10 absolute -right-6 -bottom-6 w-24 h-24 pointer-events-none" />
            <span className="bg-luxury-gold text-luxury-charcoal text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded">
              AIDE PLANNING
            </span>
            <p className="font-display text-sm text-luxury-gold leading-relaxed">
              Pour ajuster ou modifier une assignation, veuillez éditer la cabine directement dans la Configuration Cabines.
            </p>
          </div>
        </aside>

      </div>

    </div>
  );
}
