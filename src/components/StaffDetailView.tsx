import { useState, FormEvent } from 'react';
import { MapPin, Mail, Phone, Calendar, User, Star, Plus, ShieldCheck, Check } from 'lucide-react';
import { StaffMember } from '../types';

interface StaffDetailViewProps {
  staff: StaffMember;
  onBack: () => void;
  onUpdateSkills: (staffId: string, updatedSkills: string[]) => void;
}

export default function StaffDetailView({
  staff,
  onBack,
  onUpdateSkills,
}: StaffDetailViewProps) {
  const [newSkillMode, setNewSkillMode] = useState(false);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [successIndicator, setSuccessIndicator] = useState(false);

  // Add dynamic skill to roles array inside parent state
  const handleAddSkill = (e: FormEvent) => {
    e.preventDefault();
    if (!newSkillInput.trim()) return;

    const formattedSkill = newSkillInput.trim().toUpperCase();
    if (!staff.roles.includes(formattedSkill)) {
      const updatedRoles = [...staff.roles, formattedSkill];
      onUpdateSkills(staff.id, updatedRoles);
    }
    
    setNewSkillInput('');
    setNewSkillMode(false);
    
    // Quick luxurious check trigger
    setSuccessIndicator(true);
    setTimeout(() => setSuccessIndicator(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in relative">
      
      {/* Back button breadcrumb link */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-sans text-[10px] tracking-widest font-semibold uppercase text-luxury-gold-dark/70">
          <button onClick={onBack} className="hover:text-luxury-accent transition-colors">
            STAFF LIST
          </button>
          <span>/</span>
          <span className="text-luxury-charcoal">{staff.name}</span>
        </div>
        
        <button
          onClick={onBack}
          className="text-xs font-semibold text-luxury-accent hover:underline uppercase"
        >
          Retourner à la liste
        </button>
      </div>

      {/* Profile Header Block */}
      <header className="flex flex-col md:flex-row gap-8 items-start relative pb-6 border-b border-luxury-gold/30">
        
        {/* Large portrait image with overlaid 4.9 Score badge */}
        <div className="relative w-44 h-52 shadow-md border border-luxury-gold rounded-lg overflow-hidden shrink-0 self-center md:self-auto bg-luxury-gold/5">
          <img
            alt={staff.name}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            referrerPolicy="no-referrer"
            src={staff.avatar}
          />
          {/* Overlaid rating score tag matching screen layout exactly */}
          <div className="absolute bottom-0 right-0 bg-luxury-charcoal text-white p-3 font-display flex flex-col items-center justify-center min-w-[50px] shadow-lg border-tl border-luxury-gold/40">
            <span className="text-xs font-bold leading-none tracking-tight text-glow text-luxury-gold">
              {staff.score}
            </span>
            <span className="text-[7px] uppercase tracking-wider font-sans font-bold text-luxury-gold/60 mt-0.5">
              Score
            </span>
          </div>
        </div>

        {/* Name and general details in horizontal layout */}
        <div className="flex-1 space-y-4 md:pt-4 text-center md:text-left">
          <div className="space-y-2">
            <h2 className="font-display text-4xl text-luxury-charcoal tracking-tight font-medium">
              {staff.name}
            </h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-luxury-gold-dark/80">
              <span className="flex items-center gap-1">
                <ShieldCheck size={14} className="text-luxury-accent inline" />
                <span>{staff.subtitle}</span>
              </span>
              <span className="hidden md:inline text-luxury-gold/60">•</span>
              <span className="flex items-center gap-1.5 font-bold">
                <MapPin size={14} className="text-luxury-gold-dark inline" />
                <span>{staff.location}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 md:pt-4">
            <button className="bg-luxury-charcoal text-white px-8 py-2.5 rounded font-sans text-[11px] font-bold tracking-widest hover:bg-luxury-gold-dark transition-all transform active:scale-95 shadow border border-luxury-charcoal uppercase">
              Modifier le Profil
            </button>
            <button className="bg-white text-luxury-charcoal border border-luxury-gold px-8 py-2.5 rounded font-sans text-[11px] font-bold tracking-widest hover:bg-luxury-ivory transition-colors uppercase">
              Voir l'agenda
            </button>
          </div>
        </div>
      </header>

      {/* Two columns details structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column blocks */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Personal detailed details */}
          <div className="luxury-card p-6 space-y-4">
            <h3 className="font-display text-base text-luxury-charcoal border-b border-luxury-gold/30 pb-3 font-semibold">
              Informations Personnelles
            </h3>
            
            <div className="space-y-4 pt-1">
              <div>
                <p className="font-sans text-[9px] font-bold text-luxury-gold-dark opacity-50 uppercase tracking-widest">
                  EMAIL
                </p>
                <p className="font-sans text-xs text-luxury-charcoal font-semibold mt-1">
                  {staff.email}
                </p>
              </div>

              <div>
                <p className="font-sans text-[9px] font-bold text-luxury-gold-dark opacity-50 uppercase tracking-widest">
                  TÉLÉPHONE
                </p>
                <p className="font-sans text-xs text-luxury-charcoal font-semibold mt-1">
                  {staff.phone}
                </p>
              </div>

              <div>
                <p className="font-sans text-[9px] font-bold text-luxury-gold-dark opacity-50 uppercase tracking-widest">
                  DATE D'EMBAUCHE
                </p>
                <p className="font-sans text-xs text-luxury-charcoal font-semibold mt-1">
                  {staff.hireDate}
                </p>
              </div>
            </div>
          </div>

          {/* Competences layout containing "+" add capability */}
          <div className="luxury-card p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-luxury-gold/30 pb-3">
              <h3 className="font-display text-base text-luxury-charcoal font-semibold">
                Compétences
              </h3>
              <button
                onClick={() => setNewSkillMode(!newSkillMode)}
                className="p-1 hover:bg-luxury-gold/25 rounded-full text-luxury-gold-dark transition-all hover:rotate-90"
                title="Ajouter une compétence"
              >
                <Plus size={16} />
              </button>
            </div>

            {/* Quick alert indicator matching design parameters */}
            {successIndicator && (
              <div className="p-2.5 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded flex items-center gap-1 animate-fade-in border border-emerald-200">
                <Check size={14} /> Compétence ajoutée avec succès
              </div>
            )}

            {/* Dynamic entry form field */}
            {newSkillMode && (
              <form onSubmit={handleAddSkill} className="space-y-3 pt-1 animate-fade-in">
                <input
                  type="text"
                  required
                  placeholder="ex: CRYOTHÉRAPIE"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  className="w-full bg-luxury-ivory border border-luxury-gold py-1.5 px-3 rounded text-xs outline-none focus:ring-1 focus:ring-luxury-accent"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setNewSkillMode(false);
                      setNewSkillInput('');
                    }}
                    className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 hover:underline"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="text-[9px] font-bold uppercase tracking-wider bg-luxury-charcoal text-white px-2 py-1 rounded hover:bg-luxury-gold-dark"
                  >
                    Ajouter
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col gap-2 pt-1">
              {staff.roles.map((tag) => (
                <div
                  key={tag}
                  className="px-3 py-1.5 bg-luxury-gold/15 text-luxury-gold-dark border border-luxury-gold/30 rounded font-sans text-[10px] font-bold tracking-wider uppercase text-center hover:border-luxury-accent transition-colors"
                >
                  {tag}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column blocks */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Weekly Schedule layout */}
          <div className="luxury-card p-6 space-y-6">
            <h3 className="font-display text-base text-luxury-charcoal border-b border-luxury-gold/30 pb-3 font-semibold">
              Planning Hebdomadaire
            </h3>

            {/* Daily column rows matching mockup visual parameters */}
            <div className="grid grid-cols-7 gap-1.5 pt-1 text-center font-sans">
              {staff.weeklySchedule.map((sched) => (
                <div key={sched.day} className="space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-luxury-gold-dark">
                    {sched.day}
                  </p>
                  
                  {/* Visual block bar graph representation */}
                  <div
                    className={`h-24 rounded border flex flex-col items-center justify-center p-1.5 transition-all text-ellipsis overflow-hidden ${
                      sched.isOff
                        ? 'bg-transparent border-dashed border-luxury-gold/30 opacity-40'
                        : 'bg-luxury-gold/15 border-luxury-gold'
                    }`}
                  >
                    {sched.isOff ? (
                      <span className="text-[9px] font-bold text-luxury-accent tracking-widest uppercase">
                        OFF
                      </span>
                    ) : (
                      <div className="space-y-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-luxury-gold-dark mx-auto"></div>
                        <p className="text-[8px] font-bold leading-tight text-luxury-gold-dark/95">
                          {sched.hours.split(' - ')[0]}
                        </p>
                        <p className="text-[8px] font-bold leading-tight text-luxury-gold-dark/95">
                          {sched.hours.split(' - ')[1]}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance reviews cards (Screen 1 details verbatims) */}
          <div className="luxury-card p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-luxury-gold/30 pb-3">
              <h3 className="font-display text-base text-luxury-charcoal font-semibold">
                Performance &amp; Avis
              </h3>
              
              <div className="flex text-luxury-accent gap-0.5" title="Avis Global">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={13} fill="currentColor" stroke="none" />
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-1 divide-y divide-luxury-gold/15">
              {staff.reviews.map((review, rIdx) => (
                <div key={review.id} className={`pt-4 first:pt-0`}>
                  <p className="italic font-sans text-xs text-luxury-gold-dark/90 leading-relaxed font-medium">
                    "{review.text}"
                  </p>
                  <div className="flex justify-between items-center mt-3 font-sans text-[10px] uppercase font-semibold text-luxury-gold-dark">
                    <span className="font-bold text-luxury-charcoal tracking-wider">
                      {review.author}
                    </span>
                    <span className="opacity-60 font-medium">
                      {review.relativeTime}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
