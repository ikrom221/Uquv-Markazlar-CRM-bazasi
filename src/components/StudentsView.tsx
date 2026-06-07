import React, { useState, useEffect } from 'react';
import { User, Group } from '../data/mock_data.ts';
import { 
  Plus, Search, Archive, RotateCcw, DollarSign, 
  Filter, Trash, Check, X, UserPlus, GraduationCap
} from 'lucide-react';

interface StudentsViewProps {
  users: User[];
  groups: Group[];
  balances: any[];
  onToggleArchive: (userId: number) => void;
  onReceiveQuickPayment: (studentId: number, amount: number) => void;
  onMoveStudentGroup: (studentId: number, groupId: number) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  initialSearchTerm?: string;
  onClearInitialSearch?: () => void;
  onAddStudent?: (name: string, phone: string, groupId?: number, initialBalance?: number) => void;
  onDeleteStudent?: (studentId: number) => void;
}

export default function StudentsView({
  users,
  groups,
  balances,
  onToggleArchive,
  onReceiveQuickPayment,
  onMoveStudentGroup,
  showToast,
  initialSearchTerm = '',
  onClearInitialSearch,
  onAddStudent,
  onDeleteStudent
}: StudentsViewProps) {
  const [activeTab, setActiveTab] = useState<'students' | 'teachers'>('students');
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedStudentForPay, setSelectedStudentForPay] = useState<number | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(400000);

  // Form states for creating a student
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentPhone, setNewStudentPhone] = useState('');
  const [newStudentGroupId, setNewStudentGroupId] = useState<number>(0);
  const [newStudentPrepays, setNewStudentPrepays] = useState<number>(0);

  // Sync initialSearchTerm from outside
  useEffect(() => {
    if (initialSearchTerm) {
      setSearchTerm(initialSearchTerm);
      setActiveTab('students');
    }
  }, [initialSearchTerm]);

  // Filter based on role, is_active, and search term
  const filteredList = users.filter(user => {
    // Check role matches tab
    if (activeTab === 'students' && user.role !== 'student') return false;
    if (activeTab === 'teachers' && user.role !== 'teacher') return false;
    
    // Check archiving filters
    if (!showArchived && !user.is_active) return false;
    if (showArchived && user.is_active) return false;

    // Search query check
    if (searchTerm) {
      const matchName = user.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchPhone = user.phone.includes(searchTerm);
      return matchName || matchPhone;
    }

    return true;
  });

  const handlePaySubmit = (studentId: number) => {
    if (paymentAmount <= 0) return;
    onReceiveQuickPayment(studentId, paymentAmount);
    setSelectedStudentForPay(null);
    showToast(`Muvaffaqiyatli daxldor: Talaba hisobidan +${paymentAmount.toLocaleString()} UZS qabul qilindi!`, 'success');
  };

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentPhone.trim()) return;

    if (onAddStudent) {
      onAddStudent(
        newStudentName,
        newStudentPhone,
        newStudentGroupId || undefined,
        newStudentPrepays
      );
    }

    setNewStudentName('');
    setNewStudentPhone('');
    setNewStudentGroupId(0);
    setNewStudentPrepays(0);
    setIsAddingStudent(false);
  };

  return (
    <div id="students-view-container" className="space-y-6 animate-fade-in font-sans text-[#1c1b18] dark:text-[#edebe5]">
      
      {/* Header bar and Roles Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2.5">
        <div className="flex bg-[#f7f4ec] dark:bg-[#1f1d1b] p-1 rounded-lg border border-[#e5e1d5] dark:border-[#2a2825] w-full sm:w-auto">
          <button
            onClick={() => { setActiveTab('students'); setSearchTerm(''); }}
            className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold font-mono tracking-wider rounded-md transition ${
              activeTab === 'students'
                ? 'bg-white dark:bg-[#161514] text-[#1c1b18] dark:text-[#edebe5] shadow-xs'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            🎓 Talabalar tarkibi
          </button>
          <button
            onClick={() => { setActiveTab('teachers'); setSearchTerm(''); }}
            className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-bold font-mono tracking-wider rounded-md transition ${
              activeTab === 'teachers'
                ? 'bg-white dark:bg-[#161514] text-[#1c1b18] dark:text-[#edebe5] shadow-xs'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            👨‍🏫 Ustoz va Murabbiylar
          </button>
        </div>

        {/* Filters & Direct Actions */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          {activeTab === 'students' && (
            <button
              onClick={() => setIsAddingStudent(!isAddingStudent)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold bg-[#2a4d38] text-white hover:bg-[#1a3d28] rounded-lg transition duration-150 cursor-pointer shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Yangi o'quvchi qo'shish
            </button>
          )}

          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-bold border rounded transition cursor-pointer ${
              showArchived
                ? 'bg-amber-600/10 border-amber-500 text-amber-700 dark:text-amber-400'
                : 'bg-white dark:bg-[#161514] border-[#e5e1d5] dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {showArchived ? 'Aktivlarni ko\'rish' : "Arxivlanganlarni ko'rsatish"}
          </button>
        </div>
      </div>

      {/* Dynamic Inline Student Creation Form */}
      {isAddingStudent && (
        <form
          onSubmit={handleAddStudentSubmit}
          className="p-5 bg-[#fffdfa] dark:bg-[#1a1918] border-2 border-dashed border-[#2a4d38]/40 rounded-xl space-y-4 animate-slide-in font-mono text-xs"
        >
          <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-2">
            <span className="font-extrabold text-[#2a4d38] uppercase flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-700" />
              Yangi o'quvchini tizimga kiritish formasi
            </span>
            <button
              type="button"
              onClick={() => setIsAddingStudent(false)}
              className="text-zinc-400 hover:text-zinc-650 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase">To'liq ismi sharifi</label>
              <input
                type="text"
                placeholder="Masalan: G'ofurov Nodir"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-850 rounded px-3 py-2 text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase">Telefon raqami (Telegram)</label>
              <input
                type="text"
                placeholder="+998 (90) 123-4567"
                value={newStudentPhone}
                onChange={(e) => setNewStudentPhone(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-850 rounded px-3 py-2 text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase">Biriktiruvchi Sinf (Guruh)</label>
              <select
                value={newStudentGroupId}
                onChange={(e) => setNewStudentGroupId(parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-850 rounded px-3 py-2 text-xs cursor-pointer"
              >
                <option value={0}>Hozircha guruhsiz (Zaxira)</option>
                {groups.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase">Dastlabki hisob (UZS)</label>
              <input
                type="number"
                placeholder="0"
                value={newStudentPrepays}
                onChange={(e) => setNewStudentPrepays(parseInt(e.target.value) || 0)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-850 rounded px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
            <button
              type="button"
              onClick={() => setIsAddingStudent(false)}
              className="px-4 py-2 bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 hover:opacity-90 rounded font-semibold cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#2a4d38] text-white hover:opacity-95 rounded font-extrabold cursor-pointer"
            >
              O'quvchini kiritish ✅
            </button>
          </div>
        </form>
      )}

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Ism yoki telefon raqami bo'yicha qidirish..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white dark:bg-[#161514] border border-[#e5e1d5] dark:border-[#2a2825] text-xs pl-10 pr-4 py-2.5 rounded-lg focus:outline-none focus:border-[#2a4d38] font-mono shadow-xs"
        />
      </div>

      {/* Main Table responsive view */}
      <div className="bg-white dark:bg-[#161514] border border-[#e5e1d5] dark:border-[#2a2825] rounded-xl shadow-sm overflow-hidden animate-fade-in">
        <div className="overflow-x-auto border-none">
          <table className="w-full border-collapse text-left text-xs text-[#1c1b18] dark:text-[#edebe5]">
            <thead>
              <tr className="bg-[#f7f4ec] dark:bg-[#1f1d1b] border-b border-[#e5e1d5] dark:border-zinc-805 text-[#5a574e] dark:text-[#9c978f] text-[9px] uppercase tracking-wider font-mono select-none">
                <th className="p-3 w-[60px] text-center">ID</th>
                <th className="p-3">Ism va Telefon</th>
                {activeTab === 'students' && (
                  <>
                    <th className="p-3">Guruh biriktirish</th>
                    <th className="p-3">Kassa hisobi (Balans)</th>
                  </>
                )}
                {activeTab === 'teachers' && (
                  <th className="p-3">Roli & Maqomi</th>
                )}
                <th className="p-3 w-[100px] text-center">Tizim holati</th>
                <th className="p-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e1d5] dark:divide-zinc-805">
              {filteredList.map(user => {
                const userBalance = balances.find(b => b.student_id === user.id);

                return (
                  <tr key={user.id} className="hover:bg-zinc-500/5 align-middle">
                    {/* ID Column */}
                    <td className="p-3 text-center text-zinc-400 font-mono text-[10px]">
                      {user.id}
                    </td>

                    {/* Personal Detail Name */}
                    <td className="p-3">
                      <div className="font-bold text-[#1c1b18] dark:text-[#edebe5] text-xs">{user.name}</div>
                      <div className="text-[10px] text-[#5a574e] dark:text-[#9c978f] font-mono mt-0.5">{user.phone}</div>
                    </td>

                    {/* Students Specific Columns */}
                    {activeTab === 'students' && (
                      <>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            {user.is_active ? (
                              <select
                                value={user.group_id || ''}
                                onChange={(e) => {
                                  const val = e.target.value ? parseInt(e.target.value) : 0;
                                  onMoveStudentGroup(user.id, val);
                                  const gName = groups.find(g => g.id === val)?.name || 'guruhsiz';
                                  showToast(`Guruh almashtirildi: ${user.name} ➔ ${gName}`, 'info');
                                }}
                                className="bg-[#f7f4ec] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] text-[10px] p-1.5 rounded font-semibold cursor-pointer max-w-[130px]"
                              >
                                <option value="">Guruh biriktirish</option>
                                {groups.map(g_opt => (
                                  <option key={g_opt.id} value={g_opt.id}>{g_opt.name}</option>
                                ))}
                              </select>
                            ) : (
                              <span className="text-zinc-500 italic text-[10px]">Arxivlangan (O'chirib bo'lmaydi)</span>
                            )}
                          </div>
                        </td>

                        <td className="p-3 font-mono font-bold">
                          {userBalance ? (
                            <span className={userBalance.balance < 0 ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"}>
                              {userBalance.balance.toLocaleString()} UZS
                            </span>
                          ) : (
                            <span className="text-zinc-500">Hisobingiz yo'q</span>
                          )}
                        </td>
                      </>
                    )}

                    {/* Teachers Specific Column */}
                    {activeTab === 'teachers' && (
                      <td className="p-3 font-mono">
                        <span className="bg-pink-100 dark:bg-pink-500/10 text-pink-800 dark:text-pink-400 border border-pink-200 dark:border-pink-900/60 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                          USTOZ {user.id === 4 ? '(DARSBAY)' : '(% DAROMAD)'}
                        </span>
                      </td>
                    )}

                    {/* Status Toggle Column */}
                    <td className="p-3 text-center">
                      <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded uppercase font-mono ${
                        user.is_active
                          ? 'bg-[#2a4d38]/10 text-[#2a4d38]'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                      }`}>
                        {user.is_active ? 'Faol STATUS' : 'Arxivlandi'}
                      </span>
                    </td>

                    {/* Quick actions triggers */}
                    <td className="p-3 text-right">
                      <div className="flex gap-2 justify-end items-center">
                        
                        {/* Make simulated client billing payment */}
                        {activeTab === 'students' && user.is_active && (
                          <div className="relative">
                            {selectedStudentForPay === user.id ? (
                              <div className="absolute right-0 bottom-full mb-1 bg-[#fbfaf7] dark:bg-[#161514] border border-[#e5e1d5] dark:border-zinc-800 p-2.5 rounded-lg shadow-xl flex flex-col gap-2 z-40 w-[180px] font-mono">
                                <span className="text-[9px] text-[#5a574e] uppercase font-bold text-center">Tushum miqdori (UZS)</span>
                                <input
                                  type="number"
                                  value={paymentAmount}
                                  onChange={(e) => setPaymentAmount(parseInt(e.target.value) || 0)}
                                  className="bg-white dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-zinc-800 text-xs px-2 py-1 rounded w-full"
                                  placeholder="UZS"
                                />
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => handlePaySubmit(user.id)}
                                    className="flex-1 bg-[#2a4d38] text-white py-1 rounded text-[10px] font-extrabold text-center hover:opacity-90 cursor-pointer"
                                  >
                                    OK
                                  </button>
                                  <button
                                    onClick={() => setSelectedStudentForPay(null)}
                                    className="flex-1 bg-zinc-200 dark:bg-zinc-800 text-[#1c1b18] dark:text-[#edebe5] py-1 rounded text-[10px] text-center cursor-pointer"
                                  >
                                    X
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => setSelectedStudentForPay(user.id)}
                                className="bg-[#2a4d38]/10 text-[#2a4d38] dark:text-[#5e8a75] font-extrabold px-2.5 py-1 rounded hover:bg-[#2a4d38] hover:text-white transition duration-150 text-[10px] flex items-center font-mono cursor-pointer"
                              >
                                <DollarSign className="w-3.5 h-3.5 shrink-0" />
                                Kassa Kirim
                              </button>
                            )}
                          </div>
                        )}

                        {/* Soft Archive Action trigger (is_active) */}
                        <button
                          onClick={() => {
                            onToggleArchive(user.id);
                            showToast(
                              user.is_active 
                                ? `Foydalanuvchi muvaffaqiyatli arxivlandi (soft-delete): ${user.name}` 
                                : `Foydalanuvchi hisobi arxivdan qaytarildi: ${user.name}`,
                              user.is_active ? 'warning' : 'success'
                            );
                          }}
                          className={`p-1.5 rounded border transition cursor-pointer ${
                            user.is_active
                              ? 'border-[#e5e1d5] dark:border-[#2a2825] hover:bg-zinc-200/40 text-rose-700 dark:text-rose-400'
                              : 'border-yellow-500/20 bg-yellow-500/10 text-yellow-800 dark:text-yellow-400 hover:bg-yellow-500/20'
                          }`}
                          title={user.is_active ? 'Arxivlash (Soft Delete)' : 'Hisobni tiklash'}
                        >
                          {user.is_active ? <Archive className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                        </button>

                        {/* Hard delete student permanently (Uchirish) */}
                        {activeTab === 'students' && (
                          <button
                            onClick={() => {
                              if (confirm("Rostdan ham ushbu talaba va uning barcha hisob-kitoblarini butunlay o'chirib yuborasizmi?")) {
                                if (onDeleteStudent) onDeleteStudent(user.id);
                              }
                            }}
                            className="p-1.5 rounded border border-rose-350 bg-rose-50/20 text-rose-600 hover:bg-rose-100/50 transition cursor-pointer"
                            title="Butunlay o'chirish"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        )}

                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredList.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center italic text-[#5a574e] dark:text-[#9c978f] py-12 text-xs">
                    Hech qanday ma'lumot topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
