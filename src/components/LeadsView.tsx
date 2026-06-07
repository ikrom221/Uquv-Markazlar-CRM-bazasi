import React, { useState, useMemo, useEffect } from 'react';
import { Lead, User } from '../data/mock_data.ts';
import { Plus, Check, ArrowRight, UserCheck, Sparkles, Phone, Trash, Search, X } from 'lucide-react';

interface LeadsViewProps {
  leads: Lead[];
  users: User[];
  onAddLead: (name: string, phone: string, course: string) => void;
  onMoveLead: (leadId: number, nextStatus: Lead['status']) => void;
  onConvertToStudent: (lead: Lead) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  initialSearchTerm?: string;
  onClearInitialSearch?: () => void;
}

export default function LeadsView({
  leads,
  users,
  onAddLead,
  onMoveLead,
  onConvertToStudent,
  showToast,
  initialSearchTerm = '',
  onClearInitialSearch
}: LeadsViewProps) {
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadCourse, setNewLeadCourse] = useState('IELTS Course');
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);

  useEffect(() => {
    if (initialSearchTerm !== undefined) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  const handleSubmitLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName || !newLeadPhone) return;
    onAddLead(newLeadName, newLeadPhone, newLeadCourse);
    setNewLeadName('');
    setNewLeadPhone('');
    showToast(`Yangi lid qo'shildi: ${newLeadName}`, 'success');
  };

  // Filter based on search term
  const filteredLeadsList = useMemo(() => {
    if (!searchTerm) return leads;
    const q = searchTerm.toLowerCase();
    return leads.filter(l => l.name.toLowerCase().includes(q) || l.phone.includes(q));
  }, [leads, searchTerm]);

  // Kanban status columns arrays
  const newColumn = useMemo(() => filteredLeadsList.filter(l => l.status === 'new'), [filteredLeadsList]);
  const contactedColumn = useMemo(() => filteredLeadsList.filter(l => l.status === 'contacted' || l.status === 'trial_booked' || l.status === 'trial_attended' || l.status === 'trial_missed'), [filteredLeadsList]);
  const convertedColumn = useMemo(() => filteredLeadsList.filter(l => l.status === 'converted'), [filteredLeadsList]);

  return (
    <div id="leads-view-container" className="space-y-6 animate-fade-in font-sans">
      
      {/* Dynamic Inline Add Form */}
      <div className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2">
          <h4 className="text-sm font-bold text-[#1c1b18] dark:text-[#edebe5] uppercase tracking-wide flex items-center gap-1.5 font-mono">
            <Plus className="w-4 h-4 text-emerald-600" />
            Yangi lid (ariza) qo'shish formasi
          </h4>
          <span className="text-[10px] uppercase font-mono font-bold text-[#2a4d38] bg-[#f7f4ec] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] px-2.5 py-0.5 rounded">
            Telegram Bot Integratsiyasi
          </span>
        </div>
        
        <form onSubmit={handleSubmitLead} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono font-bold block">Talabaning To'liq Ismi</label>
            <input
              type="text"
              placeholder="Masalan: Sobirov Javohir"
              value={newLeadName}
              onChange={(e) => setNewLeadName(e.target.value)}
              className="w-full bg-[#fcfbf7] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] text-xs px-3 py-2 rounded focus:outline-none focus:border-[#2a4d38] font-mono"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono font-bold block">Telefon Raqami (Telegram)</label>
            <input
              type="text"
              placeholder="+998 (90) 123-4567"
              value={newLeadPhone}
              onChange={(e) => setNewLeadPhone(e.target.value)}
              className="w-full bg-[#fcfbf7] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] text-xs px-3 py-2 rounded focus:outline-none focus:border-[#2a4d38] font-mono"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono font-bold block">Qiziqayotgan Kursi</label>
            <select
              value={newLeadCourse}
              onChange={(e) => setNewLeadCourse(e.target.value)}
              className="w-full bg-[#fcfbf7] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] text-xs px-3 py-2 rounded focus:outline-none focus:border-[#2a4d38] font-mono cursor-pointer"
            >
              <option value="IELTS Course">IELTS Professional</option>
              <option value="General English">General English (Pre-IELTS)</option>
              <option value="Mental Arifmetika">Mental Arifmetika (Bolalar)</option>
              <option value="Rus Tili">Rus Tili va So'zlashuv</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2 bg-[#2a4d38] text-white hover:bg-[#1f3a2a] rounded transition duration-200 text-xs font-bold font-mono tracking-wide flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Lid Sifatida Qo'shish
            </button>
          </div>
        </form>
      </div>

      {/* Search Input Bar for Leads */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Ism yoki telefon raqami bo'yicha lidlarni qidirish..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (e.target.value === '' && onClearInitialSearch) {
              onClearInitialSearch();
            }
          }}
          className="w-full bg-white dark:bg-[#161514] border border-[#e5e1d5] dark:border-[#2a2825] text-xs pl-10 pr-10 py-2.5 rounded-lg focus:outline-none focus:border-[#2a4d38] font-mono"
        />
        {searchTerm && (
          <button 
            type="button"
            onClick={() => {
              setSearchTerm('');
              if (onClearInitialSearch) onClearInitialSearch();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-650 dark:hover:text-[#edebe5] cursor-pointer p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* CRM Kanban Boards Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Board 1: Yangi arizalar */}
        <div id="kanban-col-new" className="bg-[#fcfbf7] dark:bg-[#121211] p-4 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825]">
          <div className="flex items-center justify-between border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2 mb-3">
            <span className="text-xs font-bold text-sky-800 dark:text-sky-400 font-mono">1. YANGI ARIZALAR</span>
            <span className="text-[10px] bg-sky-100 dark:bg-sky-500/10 text-sky-800 dark:text-sky-300 font-mono font-bold px-2 py-0.5 rounded">
              {newColumn.length} lid
            </span>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {newColumn.map(lead => (
              <div
                key={lead.id}
                id={`lead-card-${lead.id}`}
                className="bg-white dark:bg-[#161514] p-3.5 rounded-lg border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm space-y-2 hover:border-sky-500 dark:hover:border-sky-500/50 transition duration-150"
              >
                <div className="flex justify-between items-start gap-1">
                  <h5 className="font-bold text-[#1c1b18] dark:text-[#edebe5] text-xs leading-tight">{lead.name}</h5>
                  <span className="text-[8px] bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-400 font-mono font-bold px-1.5 rounded uppercase">{lead.source}</span>
                </div>
                
                <div className="text-[10px] text-[#5a574e] dark:text-[#9c978f] flex items-center gap-1 font-mono">
                  <Phone className="w-3 h-3 text-[#5a574e]" />
                  <span>{lead.phone}</span>
                </div>

                <div className="text-[10px] bg-[#f7f4ec] dark:bg-[#191817] text-[#5a574e] dark:text-[#edebe5] px-2 py-0.5 rounded border border-[#e5e1d5]/40 dark:border-zinc-800 font-mono inline-block">
                  Kurs: {lead.course_interest}
                </div>

                <div className="pt-2 border-t border-[#e5e1d5]/60 dark:border-zinc-850 flex justify-between items-center">
                  <span className="text-[9px] text-zinc-400 font-mono">{lead.created_at}</span>
                  <button
                    onClick={() => {
                      onMoveLead(lead.id, 'contacted');
                      showToast(`Lid aloqa bosqichiga o'tkazildi: ${lead.name}`, 'info');
                    }}
                    className="text-[10px] text-[#2a4d38] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    Aloqa qilish <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
            {newColumn.length === 0 && (
              <div className="text-xs text-zinc-400 italic text-center py-12">Yangi arizalar mavjud emas.</div>
            )}
          </div>
        </div>

        {/* Board 2: Aloqa & Sinov o'tilayotganlar */}
        <div id="kanban-col-contacted" className="bg-[#fcfbf7] dark:bg-[#121211] p-4 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825]">
          <div className="flex items-center justify-between border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2 mb-3">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-400 font-mono">2. ALOQA & SINOV DARSI</span>
            <span className="text-[10px] bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 font-mono font-bold px-2 py-0.5 rounded">
              {contactedColumn.length} lid
            </span>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {contactedColumn.map(lead => (
              <div
                key={lead.id}
                id={`lead-card-${lead.id}`}
                className="bg-white dark:bg-[#161514] p-3.5 rounded-lg border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm space-y-2 hover:border-amber-500 dark:hover:border-amber-500/50 transition duration-150"
              >
                <div className="flex justify-between items-start gap-1">
                  <h5 className="font-bold text-[#1c1b18] dark:text-[#edebe5] text-xs leading-tight">{lead.name}</h5>
                  <span className="text-[7px] bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-mono px-1.5 py-0.2 rounded uppercase tracking-wider font-extrabold">{lead.status}</span>
                </div>
                
                <p className="text-[10px] text-[#5a574e] dark:text-[#9c978f] font-sans leading-normal">
                  {lead.notes || 'Aloqa o\'rnatilgan. Sinov darsidan natija kutilmoqda.'}
                </p>

                <div className="text-[10px] text-[#5a574e] dark:text-[#9c978f] flex items-center gap-1 font-mono">
                  <Phone className="w-3 h-3" />
                  <span>{lead.phone}</span>
                </div>

                <div className="pt-2 border-t border-[#e5e1d5]/60 dark:border-zinc-850 flex justify-between items-center gap-2">
                  <span className="text-[9px] text-[#5a574e] dark:text-[#9c978f] font-mono">{lead.created_at}</span>
                  <button
                    onClick={() => {
                      onConvertToStudent(lead);
                      showToast(`Muvaffaqiyatli daxldor: ${lead.name} o'quvchiga aylantirildi va hisobi ochildi!`, 'success');
                    }}
                    className="bg-[#2a4d38]/10 text-[#2a4d38] dark:bg-[#2a4d38]/20 dark:text-[#5e8a75] font-extrabold px-2.5 py-1 rounded text-[10px] transition hover:bg-[#2a4d38] hover:text-white flex items-center gap-0.5 cursor-pointer font-mono"
                  >
                    Guruhga qo'shish ✅
                  </button>
                </div>
              </div>
            ))}
            {contactedColumn.length === 0 && (
              <div className="text-xs text-zinc-400 italic text-center py-12">Muloqotdagi lidlar yo'q.</div>
            )}
          </div>
        </div>

        {/* Board 3: Guruhga qo'shilganlar */}
        <div id="kanban-col-converted" className="bg-[#fcfbf7] dark:bg-[#121211] p-4 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825]">
          <div className="flex items-center justify-between border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2 mb-3">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400 font-mono">3. SINFGA QO'SHILDI</span>
            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 font-mono font-bold px-2 py-0.5 rounded">
              {convertedColumn.length} o'quvchi
            </span>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {convertedColumn.map(lead => (
              <div
                key={lead.id}
                id={`lead-card-converted-${lead.id}`}
                className="bg-white/60 dark:bg-[#161514]/65 p-3.5 rounded-lg border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm space-y-2 opacity-70 border-dashed"
              >
                <div className="font-bold text-[#1c1b18] dark:text-[#edebe5] text-xs line-through">{lead.name}</div>
                
                <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-1 font-bold leading-tight">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>SaaS CRM-da ro'yxatga olindi va Billing hisobi ochildi (+0 UZS)</span>
                </div>
              </div>
            ))}
            {convertedColumn.length === 0 && (
              <div className="text-xs text-zinc-400 italic text-center py-12 text-zinc-550">Sinfga aylanib bitgan talabalar hozircha yo'q.</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
