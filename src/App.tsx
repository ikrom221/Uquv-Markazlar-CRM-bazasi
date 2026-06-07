import React, { useState, useEffect, useMemo } from 'react';
import { 
  SIMULATED_COMPANIES, SIMULATED_USERS, SIMULATED_LEADS, 
  SIMULATED_COURSES, SIMULATED_ROOMS, SIMULATED_GROUPS, 
  SIMULATED_ATTENDANCE, SIMULATED_BALANCES, SIMULATED_TRANSACTIONS,
  Company, User, Lead, Course, Room, Group, AttendanceRecord, 
  StudentBalance, Transaction 
} from './data/mock_data.ts';

// Component imports
import ToastNotification, { Toast } from './components/ToastNotification.tsx';
import DashboardView from './components/DashboardView.tsx';
import LeadsView from './components/LeadsView.tsx';
import GroupsView from './components/GroupsView.tsx';
import StudentsView from './components/StudentsView.tsx';
import AttendanceView from './components/AttendanceView.tsx';
import FinanceView from './components/FinanceView.tsx';

// Icons
import { 
  Building2, Sliders, Database, Menu, Moon, Sun, 
  Terminal, UserCheck, ShieldAlert, Sparkles, HelpCircle,
  Search, X, LogOut, Key, UserPlus, BookOpen, AlertCircle, ChevronRight, Keyboard
} from 'lucide-react';

export default function App() {
  // 1. Core database states synced with localStorage for persistent state tracking across reloads
  const [companies, setCompanies] = useState<Company[]>(() => {
    const saved = localStorage.getItem('saas_companies');
    return saved ? JSON.parse(saved) : SIMULATED_COMPANIES;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('saas_users');
    return saved ? JSON.parse(saved) : SIMULATED_USERS;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('saas_leads');
    return saved ? JSON.parse(saved) : SIMULATED_LEADS;
  });

  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('saas_courses');
    return saved ? JSON.parse(saved) : SIMULATED_COURSES;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('saas_rooms');
    return saved ? JSON.parse(saved) : SIMULATED_ROOMS;
  });

  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem('saas_groups');
    return saved ? JSON.parse(saved) : SIMULATED_GROUPS;
  });

  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('saas_attendance');
    return saved ? JSON.parse(saved) : SIMULATED_ATTENDANCE;
  });

  const [balances, setBalances] = useState<StudentBalance[]>(() => {
    const saved = localStorage.getItem('saas_balances');
    return saved ? JSON.parse(saved) : SIMULATED_BALANCES;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('saas_transactions');
    return saved ? JSON.parse(saved) : SIMULATED_TRANSACTIONS;
  });

  // Account portal credentials database (Google-tasdiqlashsiz login qilish uchun)
  const [accounts, setAccounts] = useState<{ email: string; password: string; companyId: number }[]>(() => {
    const saved = localStorage.getItem('saas_accounts');
    if (saved) return JSON.parse(saved);
    return [
      { email: 'support@ilmimkon.uz', password: 'admin', companyId: 1 },
      { email: 'admin@smartlearn.uz', password: 'admin', companyId: 2 },
      { email: 'contact@fastedu.uz', password: 'admin', companyId: 3 }
    ];
  });

  // Active markaz logging session
  const [currentCompanySession, setCurrentCompanySession] = useState<Company | null>(() => {
    const savedId = localStorage.getItem('active_company_id');
    if (savedId) {
      const activeId = parseInt(savedId);
      const savedComps = localStorage.getItem('saas_companies');
      const list: Company[] = savedComps ? JSON.parse(savedComps) : SIMULATED_COMPANIES;
      const found = list.find(c => c.id === activeId);
      if (found) return found;
    }
    return null;
  });

  const [selectedCompanyId, setSelectedCompanyId] = useState<number>(() => {
    const savedId = localStorage.getItem('active_company_id');
    return savedId ? parseInt(savedId) : 1;
  });

  // 2. Active Tab & Prefills
  const [activeTab, setActiveTab] = useState<'dashboard' | 'leads' | 'groups' | 'students' | 'attendance' | 'finance'>('dashboard');
  const [studentSearchPrefill, setStudentSearchPrefill] = useState('');
  const [leadSearchPrefill, setLeadSearchPrefill] = useState('');
  const [groupSearchPrefill, setGroupSearchPrefill] = useState('');

  // 3. Modals and Overlays
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Authentication UI forms state: 'login' | 'register'
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerCenterName, setRegisterCenterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  // 4. Toast Notification Manager
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Sync state mutations to LocalStorage automatically
  useEffect(() => {
    localStorage.setItem('saas_companies', JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem('saas_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('saas_leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('saas_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('saas_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('saas_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('saas_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('saas_balances', JSON.stringify(balances));
  }, [balances]);

  useEffect(() => {
    localStorage.setItem('saas_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('saas_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (currentCompanySession) {
      localStorage.setItem('active_company_id', currentCompanySession.id.toString());
      setSelectedCompanyId(currentCompanySession.id);
    } else {
      localStorage.removeItem('active_company_id');
    }
  }, [currentCompanySession]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K opens Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }

      // 'N' triggers dynamic "Yangi Lid" redirect when not focused on an input element
      if (e.key.toLowerCase() === 'n') {
        const target = e.target as HTMLElement;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
          return;
        }
        e.preventDefault();
        setActiveTab('leads');
        showToast("Noshirlik: Yangi lid (ariza) qo'shish darchasiga o'tildi!", 'info');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Multi-tenant portal session actions
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;

    const found = accounts.find(a => a.email.toLowerCase() === loginEmail.toLowerCase().trim() && a.password === loginPassword);
    if (found) {
      const comp = companies.find(c => c.id === found.companyId);
      if (comp) {
        setCurrentCompanySession(comp);
        showToast(`Xush kelibsiz! ${comp.name} tizimiga kirildi.`, 'success');
        setLoginEmail('');
        setLoginPassword('');
        return;
      }
    }
    showToast("Login yoki parol noto'g'ri!", 'error');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerCenterName.trim() || !registerEmail.trim() || !registerPassword) return;

    const exists = accounts.some(a => a.email.toLowerCase() === registerEmail.toLowerCase().trim());
    if (exists) {
      showToast("Bu email bilan tizimda marka allaqachon ro'yxatdan o'tgan!", 'warning');
      return;
    }

    const newCompanyId = Date.now();
    const newComp: Company = {
      id: newCompanyId,
      name: registerCenterName.trim(),
      subdomain: registerCenterName.toLowerCase().replace(/\s+/g, '-'),
      status: 'active',
      owner_email: registerEmail.trim(),
      subscription_ends_at: '2029-12-31',
      studentCount: 0,
      courseCount: 2,
      revenueThisMonth: 0
    };

    // Auto-seed typical initial structures for their brand so it is immediately interactive
    const seedCourse: Course = { id: Date.now() + 1, company_id: newCompanyId, name: 'General English Standard', price: 450000, duration_months: 4, lessons_count: 12 };
    const seedRoom: Room = { id: Date.now() + 2, company_id: newCompanyId, name: 'Alpha Room 1', capacity: 16 };
    const seedAdmin: User = { id: Date.now() + 3, company_id: newCompanyId, name: 'Bosh Administrator', email: registerEmail.trim(), role: 'center_admin', phone: '+998901234567', is_active: true };

    setCompanies(prev => [...prev, newComp]);
    setCourses(prev => [...prev, seedCourse]);
    setRooms(prev => [...prev, seedRoom]);
    setUsers(prev => [...prev, seedAdmin]);
    setAccounts(prev => [...prev, { email: registerEmail.trim(), password: registerPassword, companyId: newCompanyId }]);

    setCurrentCompanySession(newComp);
    showToast(`Muvaffaqiyatli ro'yxatdan o'tildi! Tizimga xush kelibsiz!`, 'success');
    
    // Clear forms
    setRegisterCenterName('');
    setRegisterEmail('');
    setRegisterPassword('');
  };

  const handleLogout = () => {
    setCurrentCompanySession(null);
    showToast("Akkauntdan chiqildi. Quyida yangi markazingizni kiring.", 'info');
  };

  // Multitenant state selectors filtered down to active logged in session
  const currentCompany = useMemo(() => {
    return currentCompanySession || companies[0];
  }, [companies, currentCompanySession]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => u.company_id === selectedCompanyId);
  }, [users, selectedCompanyId]);

  const filteredLeads = useMemo(() => {
    return leads.filter(l => l.company_id === selectedCompanyId);
  }, [leads, selectedCompanyId]);

  const filteredCourses = useMemo(() => {
    return courses.filter(c => c.company_id === selectedCompanyId);
  }, [courses, selectedCompanyId]);

  const filteredRooms = useMemo(() => {
    return rooms.filter(r => r.company_id === selectedCompanyId);
  }, [rooms, selectedCompanyId]);

  const filteredGroups = useMemo(() => {
    return groups.filter(g => g.company_id === selectedCompanyId);
  }, [groups, selectedCompanyId]);

  const filteredAttendance = useMemo(() => {
    return attendance.filter(a => a.company_id === selectedCompanyId);
  }, [attendance, selectedCompanyId]);

  const filteredBalances = useMemo(() => {
    return balances.filter(b => b.company_id === selectedCompanyId);
  }, [balances, selectedCompanyId]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => t.company_id === selectedCompanyId);
  }, [transactions, selectedCompanyId]);

  // Global search implementation
  const globalSearchResults = useMemo(() => {
    if (!globalSearchTerm.trim()) return { students: [], groups: [], leads: [], totalCount: 0 };
    const query = globalSearchTerm.toLowerCase().trim();

    const matchedStudents = filteredUsers.filter(u => 
      u.role === 'student' && 
      (u.name.toLowerCase().includes(query) || u.phone.includes(query))
    );

    const matchedGroups = filteredGroups.filter(g => 
      g.name.toLowerCase().includes(query)
    );

    const matchedLeads = filteredLeads.filter(l => 
      l.name.toLowerCase().includes(query) || l.phone.includes(query)
    );

    return {
      students: matchedStudents.slice(0, 5),
      groups: matchedGroups.slice(0, 5),
      leads: matchedLeads.slice(0, 5),
      totalCount: matchedStudents.length + matchedGroups.length + matchedLeads.length
    };
  }, [globalSearchTerm, filteredUsers, filteredGroups, filteredLeads]);

  // Consecutive absences counter logic
  const getConsecutiveAbsencesCount = (studentId: number) => {
    const sorted = filteredAttendance
      .filter(a => a.student_id === studentId)
      .sort((a, b) => b.lesson_date.localeCompare(a.lesson_date));

    let count = 0;
    for (const r of sorted) {
      if (r.status === 'absent' || r.status === '0') {
        count++;
      } else {
        break;
      }
    }
    return count;
  };

  // Critical items calculation
  const studentsWithAlerts = useMemo(() => {
    const activeStudents = filteredUsers.filter(u => u.role === 'student' && u.is_active);
    return activeStudents.map(student => {
      const consecutiveAbsences = getConsecutiveAbsencesCount(student.id);
      const studentBalance = filteredBalances.find(b => b.student_id === student.id);
      const isUnpaid = studentBalance ? studentBalance.balance < 0 : false;
      const warningStatus = studentBalance ? studentBalance.status : 'paid';

      return {
        id: student.id,
        name: student.name,
        phone: student.phone,
        consecutiveAbsences,
        balance: studentBalance?.balance || 0,
        balanceStatus: isUnpaid ? 'unpaid' : warningStatus
      };
    }).filter(s => s.consecutiveAbsences >= 3 || s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning');
  }, [filteredUsers, filteredBalances, filteredAttendance]);

  // ===========================================================================
  // CRM STATE MANIPULATION ACTIONS (SYNC WITH LOCAL STORAGE AUTOMATICALLY)
  // ===========================================================================

  const handleToggleArchiveUser = (userId: number) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: !u.is_active } : u));
  };

  const handleReceivePayment = (studentId: number, amount: number) => {
    const payId = Date.now();
    const stdName = users.find(u => u.id === studentId)?.name || "O'quvchi";

    setBalances(prev => prev.map(b => b.student_id === studentId ? { ...b, balance: b.balance + amount, status: 'paid' } : b));

    const newTx: Transaction = {
      id: payId,
      company_id: selectedCompanyId,
      student_id: studentId,
      type: 'income',
      amount,
      payment_method: 'cash',
      category: 'subscription_fee',
      description: `${stdName} - guruh to'lovi uchun kirim`,
      created_at: "2026-06-06"
    };
    setTransactions(prev => [...prev, newTx]);
  };

  const handleMoveStudentGroup = (studentId: number, groupId: number) => {
    setUsers(prev => prev.map(u => u.id === studentId ? { ...u, group_id: groupId || undefined } : u));
  };

  const handleMoveLead = (leadId: number, nextStatus: Lead['status']) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: nextStatus } : l));
  };

  const handleConvertToStudent = (leadObj: Lead) => {
    const stdId = Date.now() + Math.round(Math.random() * 100);

    setLeads(prev => prev.map(l => l.id === leadObj.id ? { ...l, status: 'converted' } : l));

    const newUser: User = {
      id: stdId,
      company_id: selectedCompanyId,
      name: leadObj.name,
      email: `${leadObj.name.toLowerCase().replace(/\s+/g, '')}@saas.uz`,
      role: 'student',
      phone: leadObj.phone,
      is_active: true
    };

    const target = filteredGroups[0];
    if (target) {
      newUser.group_id = target.id;
    }
    setUsers(prev => [...prev, newUser]);

    const newBal: StudentBalance = {
      id: stdId + 5,
      company_id: selectedCompanyId,
      student_id: stdId,
      balance: 0,
      next_payment_date: "2026-07-06",
      status: 'paid'
    };
    setBalances(prev => [...prev, newBal]);
  };

  const handleMoveGroupRoomAndTime = (groupId: number, roomId: number, startTime: string, endTime: string) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, room_id: roomId, start_time: startTime, end_time: endTime } : g));
  };

  const handleAddTransaction = (desc: string, amount: number, type: Transaction['type'], category?: string, date?: string) => {
    const newTx: Transaction = {
      id: Date.now(),
      company_id: selectedCompanyId,
      type,
      amount,
      payment_method: 'cash',
      category: (category as any) || 'other',
      description: desc,
      created_at: date || "2026-06-06"
    };
    setTransactions(prev => [...prev, newTx]);
  };

  const handleDeleteTransaction = (txId: number) => {
    setTransactions(prev => prev.filter(t => t.id !== txId));
  };

  const handleToggleAttendance = (studentId: number, groupId: number, dateStr: string, currentStatus: string) => {
    const nextStatus = (currentStatus === 'present' || currentStatus === '1') ? 'absent' : 'present';
    const existing = filteredAttendance.find(a => a.student_id === studentId && a.group_id === groupId && a.lesson_date === dateStr);

    if (existing) {
      setAttendance(prev => prev.map(a => 
        (a.student_id === studentId && a.group_id === groupId && a.lesson_date === dateStr)
          ? { ...a, status: nextStatus }
          : a
      ));
    } else {
      const newRec: AttendanceRecord = {
        id: Date.now() + Math.round(Math.random() * 100),
        company_id: selectedCompanyId,
        student_id: studentId,
        group_id: groupId,
        lesson_date: dateStr,
        status: nextStatus
      };
      setAttendance(prev => [...prev, newRec]);
    }
  };

  const handleAddLead = (name: string, phone: string, course: string) => {
    const newL: Lead = {
      id: Date.now(),
      company_id: selectedCompanyId,
      name,
      phone,
      course_interest: course,
      status: 'new',
      created_at: "2026-06-06",
      source: 'Telegram Bot',
      notes: 'Aloqa o\'rnatish kutilmoqda.',
      assigned_to: undefined
    };
    setLeads(prev => [...prev, newL]);
  };

  // Direct Student creation via UI ("o'quvchilar qo'shish")
  const handleAddStudent = (name: string, phone: string, groupId?: number, initialBalance: number = 0) => {
    const stdId = Date.now();
    const newUser: User = {
      id: stdId,
      company_id: selectedCompanyId,
      name,
      email: `${name.toLowerCase().replace(/\s+/g, '')}@saas.uz`,
      role: 'student',
      phone,
      is_active: true,
      group_id: groupId || undefined
    };
    setUsers(prev => [...prev, newUser]);

    const newBal: StudentBalance = {
      id: stdId + 10,
      company_id: selectedCompanyId,
      student_id: stdId,
      balance: initialBalance,
      next_payment_date: "2026-07-06",
      status: initialBalance < 0 ? 'unpaid' : 'paid'
    };
    setBalances(prev => [...prev, newBal]);
    showToast(`O'quvchi muvaffaqiyatli daxldor qo'shildi: ${name}`, 'success');
  };

  // Hard Delete student ("o'quvchini o'chirish")
  const handleDeleteStudent = (studentId: number) => {
    const name = users.find(u => u.id === studentId)?.name || 'Talaba';
    setUsers(prev => prev.filter(u => u.id !== studentId));
    setBalances(prev => prev.filter(b => b.student_id !== studentId));
    setAttendance(prev => prev.filter(a => a.student_id !== studentId));
    showToast(`Talaba butunlay tizimdan o'chirildi: ${name}`, 'warning');
  };

  // Dynamic Group Add ("darslar qo'shish, vaqt va ustoz biriktirish")
  const handleAddGroup = (name: string, courseId: number, teacherId: number, roomId: number, scheduleType: 'odd' | 'even' | 'everyday', startTime: string, endTime: string) => {
    const newGr: Group = {
      id: Date.now(),
      company_id: selectedCompanyId,
      course_id: courseId,
      teacher_id: teacherId,
      room_id: roomId,
      name,
      schedule_type: scheduleType,
      start_time: startTime,
      end_time: endTime,
      max_students: 15,
      student_count: 0
    };
    setGroups(prev => [...prev, newGr]);
    showToast(`Yangi o'quv guruhi yaratildi: ${name}`, 'success');
  };

  const handleDeleteGroup = (groupId: number) => {
    const name = groups.find(g => g.id === groupId)?.name || 'Guruh';
    setGroups(prev => prev.filter(g => g.id !== groupId));
    showToast(`Guruh muvaffaqiyatli o'chirildi: ${name}`, 'warning');
  };

  const handleUpdateGroupProperties = (groupId: number, updates: Partial<Group>) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, ...updates } : g));
    showToast(`Guruh sozlamalari yangilandi!`, 'success');
  };

  const handleUpdateCoursePrice = (courseId: number, newPrice: number) => {
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, price: newPrice } : c));
    showToast("Kurs narxi muvaffaqiyatli o'zgartirildi!", 'success');
  };

  // Render Theme and classes helpers
  const themeClassTabBtn = (tabKey: typeof activeTab) => {
    return activeTab === tabKey
      ? 'bg-[#2a4d38] text-white rounded shadow-sm'
      : 'text-zinc-550 dark:text-zinc-400 hover:text-[#1c1b18] dark:hover:text-white hover:bg-[#2a4d38]/5 rounded transition';
  };

  // If there's no active login session yet, display the gorgeous login/registration panel
  if (!currentCompanySession) {
    return (
      <div id="auth-portal" className="min-h-screen bg-[#fcfbf9] text-[#1c1b18] flex flex-col justify-between font-sans relative overflow-hidden">
        {/* Background decorative grids */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none bg-[radial-gradient(#2a4d38_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <header className="border-b border-[#e5e1d5] bg-[#fcfbf9] py-4.5 px-4 z-10 shrink-0">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#2a4d38] flex items-center justify-center text-white font-mono font-black text-sm">
                S
              </div>
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider block leading-none">CRM PLatforma</span>
                <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-widest block mt-0.5">SaaS Boshqaruv Tizimi</span>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-md w-full mx-auto px-4 py-12 flex-1 flex flex-col justify-center">
          <div className="bg-white p-6.5 rounded-2xl border border-[#e5e1d5] shadow-lg space-y-6 animate-fade-in">
            {/* Header branding */}
            <div className="text-center space-y-1.5">
              <h2 className="text-lg font-extrabold uppercase tracking-tight text-[#1c1b18]">O'quv Markazi Kabineti</h2>
              <p className="text-xs text-[#5a574e] font-mono leading-normal">
                Uquv markazini boshqarish uchun profilingizga kiring yoki yangi markaz ro'yxatdan o'tkazing.
              </p>
            </div>

            {/* Tab switch */}
            <div className="flex bg-[#f7f4ec] p-1 rounded-lg border border-[#e5e1d5]">
              <button
                onClick={() => setAuthTab('login')}
                className={`flex-1 py-1.5 text-xs font-mono font-black uppercase rounded ${
                  authTab === 'login' ? 'bg-white shadow-xs text-[#2a4d38]' : 'text-zinc-400'
                }`}
              >
                Kirish (Sign In)
              </button>
              <button
                onClick={() => setAuthTab('register')}
                className={`flex-1 py-1.5 text-xs font-mono font-black uppercase rounded ${
                  authTab === 'register' ? 'bg-white shadow-xs text-[#2a4d38]' : 'text-zinc-400'
                }`}
              >
                Ro'yxatdan o'tish (Sign Up)
              </button>
            </div>

            {authTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4 font-mono text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">Email Manzili (Login)</label>
                  <input
                    type="email"
                    placeholder="Masalan: support@ilmimkon.uz"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">Parol</label>
                  <input
                    type="password"
                    placeholder="Parolni kiriting..."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#2a4d38] text-white hover:opacity-95 font-bold uppercase tracking-wider rounded transition cursor-pointer"
                >
                  Akkauntga Kirish ➔
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4 font-mono text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">O'quv markaz nomi (Filial)</label>
                  <input
                    type="text"
                    placeholder="Masalan: Grand Science"
                    value={registerCenterName}
                    onChange={(e) => setRegisterCenterName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">Administrator emaili</label>
                  <input
                    type="email"
                    placeholder="Masalan: manager@grandscience.uz"
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-500">Kripto-Parol o'rnating</label>
                  <input
                    type="password"
                    placeholder="Kuchli parol yarating..."
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs"
                    required
                  />
                </div>
                <div className="text-[9px] text-[#5a574e] bg-zinc-50 p-2.5 rounded border border-zinc-200">
                  ⚠️ <strong>Eslatma:</strong> Ro'yxatdan o'tish mutlaqo mustaqil (Google tasdiqlashsiz). Barcha saqlanadigan ma'lumotlar ushbu brauzeringiz xotirasida daxldor himoyalanadi.
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#2a4d38] text-white hover:opacity-95 font-bold uppercase tracking-wider rounded transition cursor-pointer"
                >
                  Tizimda Ro'yxatdan O'tish 🚀
                </button>
              </form>
            )}

            {/* Quick-play preassigned credentials audit row */}
            <div className="border-t border-zinc-150 pt-4 space-y-2">
              <span className="text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest block">Demostratsiya uchun Tayyor Kabinetlar:</span>
              <div className="grid grid-cols-1 gap-1.5 text-[10px] font-mono">
                {accounts.slice(0, 3).map(acc => {
                  const compName = companies.find(c => c.id === acc.companyId)?.name || "Noma'lum";
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setLoginEmail(acc.email);
                        setLoginPassword(acc.password);
                        setAuthTab('login');
                        showToast(`Prefill yuklandi: ${compName}`, 'info');
                      }}
                      className="text-left p-2.5 bg-zinc-50 hover:bg-zinc-100 rounded border border-zinc-200/60 flex items-center justify-between text-zinc-650 font-semibold cursor-pointer"
                    >
                      <div className="flex flex-col">
                        <span>🏫 {compName}</span>
                        <span className="text-[9px] text-zinc-400">{acc.email}</span>
                      </div>
                      <span className="text-[8px] bg-[#2a4d38]/10 text-[#2a4d38] px-1.5 py-0.5 rounded font-extrabold font-mono border border-[#2a4d38]/20">Parol: {acc.password} ➔</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-[#e5e1d5] bg-white py-5 text-center text-[10px] text-[#5a574e] font-mono select-none">
          &copy; 2026 SaaS CRM - O'quv Markazlari Portal Boshqaruvi.
        </footer>

        {/* Global systems notification container */}
        <ToastNotification toasts={toasts} onClose={removeToast} />
      </div>
    );
  }

  // Active CRM workflow once logged in
  return (
    <div id="saas-crm-workspace" className="min-h-screen bg-[#fcfbf7] dark:bg-[#111110] text-[#1c1b18] dark:text-[#edebe5] flex flex-col justify-between font-sans select-none antialiased">
      
      {/* Toast systems */}
      <ToastNotification toasts={toasts} onClose={removeToast} />

      {/* HEADER SECTION WITH GLOBAL SEARCH AND USER LOGOUT */}
      <header className="border-b border-[#e5e1d5] dark:border-[#2a2825] bg-white dark:bg-[#161514] sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row md:items-center justify-between py-3 gap-3.5">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2a4d38] flex items-center justify-center text-white font-mono font-black text-sm shadow-xs select-none">
                {currentCompany.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="text-xs font-mono font-black uppercase tracking-wider text-[#2a4d38] dark:text-[#5e8a75]">{currentCompany.name}</span>
                </div>
                <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest block mt-0.5 select-none">
                  KABINET ID: {currentCompany.id} | SUBSCRIPTION
                </p>
              </div>
            </div>
          </div>

          {/* SYSTEM GLOBAL SEARCH ENGINE WITH DROP DOWN RESULTS */}
          <div className="relative flex-1 max-w-xl mx-0 md:mx-6">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Student, Guruh yoki Lidni ismi/telefonidan qidiring (Masalan: Sobir)..."
                value={globalSearchTerm}
                onChange={(e) => {
                  setGlobalSearchTerm(e.target.value);
                  setShowSearchResults(e.target.value.trim().length > 0);
                }}
                className="w-full bg-[#fcfbf7] dark:bg-[#1f1d1b] text-xs pl-11 pr-10 py-2.5 rounded-lg border border-[#e5e1d5] dark:border-zinc-805 focus:outline-none focus:border-[#2a4d38] font-mono shadow-xs"
              />
              {globalSearchTerm && (
                <button
                  onClick={() => {
                    setGlobalSearchTerm('');
                    setShowSearchResults(false);
                  }}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-650 p-1 rounded-full cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>

            {/* Results absolute dropdown list */}
            {showSearchResults && globalSearchTerm.trim().length > 0 && (
              <div className="absolute top-[105%] left-0 w-full bg-white dark:bg-[#161514] border-2 border-[#e5e1d5] dark:border-[#2a2825] rounded-xl shadow-xl z-50 p-4.5 space-y-3 max-h-[350px] overflow-y-auto animate-slide-in font-mono text-xs">
                <div className="flex justify-between items-center text-[10px] text-zinc-400 uppercase font-bold border-b border-zinc-150 pb-1.5">
                  <span>Qidiruv natijalari ({globalSearchResults.totalCount})</span>
                  <button onClick={() => setShowSearchResults(false)} className="text-zinc-400 hover:text-zinc-600">Yopish ✕</button>
                </div>

                {globalSearchResults.totalCount === 0 ? (
                  <div className="text-center py-6 text-zinc-400 italic">Hech qanday daxldor ma'lumot topilmadi...</div>
                ) : (
                  <div className="space-y-3">
                    {/* STUDENTS RESULTS */}
                    {globalSearchResults.students.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[8px] bg-sky-50 dark:bg-sky-500/10 text-sky-800 dark:text-sky-300 font-bold px-1.5 py-0.2 rounded uppercase block w-max">TALABALAR</span>
                        <div className="space-y-1">
                          {globalSearchResults.students.map(std => (
                            <div
                              key={std.id}
                              onClick={() => {
                                setStudentSearchPrefill(std.name);
                                setActiveTab('students');
                                setShowSearchResults(false);
                              }}
                              className="p-1 px-2.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-850 flex justify-between items-center cursor-pointer transition"
                            >
                              <span className="font-bold text-zinc-800 dark:text-zinc-350">{std.name}</span>
                              <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-sans">{std.phone} <ChevronRight className="w-3 h-3" /></span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* GROUPS RESULTS */}
                    {globalSearchResults.groups.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[8px] bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.2 rounded uppercase block w-max">GURUHLAR</span>
                        <div className="space-y-1">
                          {globalSearchResults.groups.map(gr => (
                            <div
                              key={gr.id}
                              onClick={() => {
                                setGroupSearchPrefill(gr.name);
                                setActiveTab('groups');
                                setShowSearchResults(false);
                              }}
                              className="p-1 px-2.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-850 flex justify-between items-center cursor-pointer transition"
                            >
                              <span className="font-bold text-zinc-800 dark:text-zinc-350">{gr.name}</span>
                              <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-sans">{gr.start_time} - {gr.end_time} <ChevronRight className="w-3 h-3" /></span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* LEADS RESULTS */}
                    {globalSearchResults.leads.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[8px] bg-orange-50 dark:bg-orange-500/10 text-orange-850 dark:text-orange-300 font-bold px-1.5 py-0.2 rounded uppercase block w-max">LIDLAR / ARIZALAR</span>
                        <div className="space-y-1">
                          {globalSearchResults.leads.map(ld => (
                            <div
                              key={ld.id}
                              onClick={() => {
                                setLeadSearchPrefill(ld.name);
                                setActiveTab('leads');
                                setShowSearchResults(false);
                              }}
                              className="p-1 px-2.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-850 flex justify-between items-center cursor-pointer transition"
                            >
                              <span className="font-bold text-zinc-800 dark:text-zinc-350">{ld.name}</span>
                              <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-sans">{ld.phone} <ChevronRight className="w-3 h-3" /></span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 justify-end text-xs">
            {/* Keyboard shortcut icon info */}
            <div className="hidden sm:flex items-center gap-1 text-zinc-400 font-mono text-[9px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-2 py-1 leading-none select-none">
              <Keyboard className="w-3 h-3" />
              <span>Shortcuts: Press <strong className="text-zinc-650 bg-zinc-200 px-1 font-extrabold rounded">N</strong> or <strong className="text-zinc-650 bg-zinc-200 px-1 font-extrabold rounded">Ctrl+K</strong></span>
            </div>

            {/* Logout trigger button */}
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 font-mono font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-700 hover:bg-rose-100 dark:hover:bg-rose-900/10 rounded-md transition duration-150 flex items-center gap-1 text-[11px] cursor-pointer"
              title="Tizimdan chiqish (Logout)"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              Chiqish
            </button>
          </div>

        </div>
      </header>

      {/* INNER NAVIGATION WRAPPER BAR */}
      <section className="bg-[#fcfbf7] dark:bg-[#121211] border-b border-zinc-150 dark:border-zinc-850 px-4 py-2 select-none z-30 shadow-subtle shrink-0">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <nav className="flex flex-wrap gap-1">
            <button isActive={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 text-xs font-mono font-bold uppercase ${themeClassTabBtn('dashboard')}`}>
              📊 DEREKTOR DASHBOARD
            </button>
            <button isActive={activeTab === 'leads'} onClick={() => setActiveTab('leads')} className={`px-4 py-2 text-xs font-mono font-bold uppercase ${themeClassTabBtn('leads')}`}>
              🔥 LId & CRM bOARD
            </button>
            <button isActive={activeTab === 'groups'} onClick={() => setActiveTab('groups')} className={`px-4 py-2 text-xs font-mono font-bold uppercase ${themeClassTabBtn('groups')}`}>
              ⚡ KURS & GURUHLAR
            </button>
            <button isActive={activeTab === 'students'} onClick={() => setActiveTab('students')} className={`px-4 py-2 text-xs font-mono font-bold uppercase ${themeClassTabBtn('students')}`}>
              🎓 O'quvchilar & Ustozlar
            </button>
            <button isActive={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} className={`px-4 py-2 text-xs font-mono font-bold uppercase ${themeClassTabBtn('attendance')}`}>
              📝 Davomat jadvallari
            </button>
            <button isActive={activeTab === 'finance'} onClick={() => setActiveTab('finance')} className={`px-4 py-2 text-xs font-mono font-bold uppercase ${themeClassTabBtn('finance')}`}>
              💳 Kassa & Hisob-kitob
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-emerald-100/50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-md text-[10px] font-mono font-black uppercase">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-ping"></span>
              <span>Online CRM DB</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Screen Fluid Content Loader */}
      <main className="max-w-7xl mx-auto px-4 py-8 relative flex-1 w-full">
        <div className="space-y-6">
          
          {/* Suspension Guard */}
          {currentCompany.status === 'suspended' && (
            <div className="bg-rose-500/10 border border-rose-500/35 p-4 rounded-xl flex items-center gap-3.5 text-rose-800 text-xs">
              <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 animate-pulse" />
              <div>
                <h4 className="font-bold uppercase tracking-wider font-mono text-rose-700">Filial Faoliyati To'xtatilgan!</h4>
                <p className="mt-1 leading-normal select-none">
                  Ushbu markaz filialida darslarni davom ettirish va buxgalteriyani yo'lga qo'yish uchun admin daxldor billing to'lovlarini muddatida qiling.
                </p>
              </div>
            </div>
          )}

          {/* TAB CONTENTS CONDITIONAL RENDERED */}
          {activeTab === 'dashboard' && (
            <DashboardView 
              selectedCompanyId={selectedCompanyId}
              filteredUsers={filteredUsers}
              filteredGroups={filteredGroups}
              filteredLeads={filteredLeads}
              filteredBalances={filteredBalances}
              filteredTransactions={filteredTransactions}
              rooms={rooms}
              onMoveGroupRoomAndTime={handleMoveGroupRoomAndTime}
              onReceiveQuickPayment={handleReceivePayment}
              studentsWithAlerts={studentsWithAlerts}
              showToast={showToast}
            />
          )}

          {activeTab === 'leads' && (
            <LeadsView 
              leads={filteredLeads}
              users={filteredUsers}
              onAddLead={handleAddLead}
              onMoveLead={handleMoveLead}
              onConvertToStudent={handleConvertToStudent}
              showToast={showToast}
              initialSearchTerm={leadSearchPrefill}
              onClearInitialSearch={() => setLeadSearchPrefill('')}
            />
          )}

          {activeTab === 'groups' && (
            <GroupsView 
              courses={filteredCourses}
              groups={filteredGroups}
              rooms={filteredRooms}
              teachers={filteredUsers.filter(u => u.role === 'teacher')}
              initialSearchTerm={groupSearchPrefill}
              onClearInitialSearch={() => setGroupSearchPrefill('')}
              onAddGroup={handleAddGroup}
              onDeleteGroup={handleDeleteGroup}
              onUpdateGroup={handleUpdateGroupProperties}
              onUpdateCoursePrice={handleUpdateCoursePrice}
            />
          )}

          {activeTab === 'students' && (
            <StudentsView 
              users={filteredUsers}
              groups={filteredGroups}
              balances={balances}
              onToggleArchive={handleToggleArchiveUser}
              onReceiveQuickPayment={handleReceivePayment}
              onMoveStudentGroup={handleMoveStudentGroup}
              showToast={showToast}
              initialSearchTerm={studentSearchPrefill}
              onClearInitialSearch={() => setStudentSearchPrefill('')}
              onAddStudent={handleAddStudent}
              onDeleteStudent={handleDeleteStudent}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView 
              users={filteredUsers}
              groups={filteredGroups}
              attendance={attendance}
              onToggleAttendance={handleToggleAttendance}
              getConsecutiveAbsencesCount={getConsecutiveAbsencesCount}
              showToast={showToast}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceView 
              transactions={filteredTransactions}
              users={filteredUsers}
              groups={filteredGroups}
              courses={courses}
              onAddTransaction={handleAddTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              showToast={showToast}
              selectedCompanyId={selectedCompanyId}
            />
          )}

        </div>
      </main>

      {/* Global elegant academic custom footer */}
      <footer className="border-t border-[#e5e1d5] dark:border-[#2a2825] bg-[#f7f4ec] dark:bg-[#141312] py-5 px-4 text-center text-xs text-[#5a574e] dark:text-[#9c978f] font-mono leading-normal select-none shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>&copy; 2026 "Ilm Imkon" o'quv markaz daxldor boshqaruv SaaS tizimi. Barcha huquqlar himoyalangan.</span>
          <div className="flex gap-2 items-center text-[10px] font-bold text-[#2a4d38] dark:text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
            <span>Xavfsiz ulanish (SSL Secured)</span>
          </div>
        </div>
      </footer>

      {/* COMMAND PALETTE POPUP MODAL (Cmd+K / Ctrl+K) */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in font-mono">
          <div className="bg-white dark:bg-[#161514] border-2 border-[#e5e1d5] dark:border-[#2a2825] rounded-2xl max-w-lg w-full shadow-2xl p-5 space-y-4 animate-slide-in relative text-xs">
            <button
              onClick={() => setIsCommandPaletteOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-650 bg-zinc-150 dark:bg-zinc-850 p-1 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>

            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-zinc-800 dark:text-[#edebe5] flex items-center gap-1.5 leading-none">
                <Keyboard className="w-4 h-4 text-[#2a4d38]" />
                Tezkor Operatsion Buyruqlar Paneli (Power Mode)
              </h3>
              <p className="text-[10px] text-zinc-400 leading-normal mt-1">Sizga kerakli darchani yoki funksiyani bir zumda faollashtiring.</p>
            </div>

            <div className="border border-zinc-150 dark:border-zinc-850 rounded-lg overflow-hidden divide-y divide-zinc-150 dark:divide-zinc-850">
              <button
                onClick={() => { setActiveTab('dashboard'); setIsCommandPaletteOpen(false); }}
                className="w-full text-left p-3 hover:bg-zinc-50 dark:hover:bg-zinc-850 flex justify-between items-center transition cursor-pointer text-zinc-650 dark:text-zinc-300 hover:text-zinc-900"
              >
                <span>📊 Direktor bosh boshqaruv paneli (Dashboard)</span>
                <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-black font-mono">1</span>
              </button>
              <button
                onClick={() => { setActiveTab('leads'); setIsCommandPaletteOpen(false); }}
                className="w-full text-left p-3 hover:bg-zinc-50 dark:hover:bg-zinc-850 flex justify-between items-center transition cursor-pointer text-zinc-650 dark:text-zinc-300 hover:text-zinc-900"
              >
                <span>🔥 Liddar Kanban taxtasi (Lidz CRM)</span>
                <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-black font-mono">2</span>
              </button>
              <button
                onClick={() => { setActiveTab('groups'); setIsCommandPaletteOpen(false); }}
                className="w-full text-left p-3 hover:bg-zinc-50 dark:hover:bg-zinc-850 flex justify-between items-center transition cursor-pointer text-zinc-650 dark:text-zinc-300 hover:text-zinc-900"
              >
                <span>⚡ O'quv dars jadvallari va guruhlar (Schedules)</span>
                <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-black font-mono">3</span>
              </button>
              <button
                onClick={() => { setActiveTab('students'); setIsCommandPaletteOpen(false); }}
                className="w-full text-left p-3 hover:bg-zinc-50 dark:hover:bg-zinc-850 flex justify-between items-center transition cursor-pointer text-zinc-650 dark:text-zinc-300 hover:text-zinc-900"
              >
                <span>🎓 Talaba va o'qituvchilar billing ro'yxati (Students)</span>
                <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-black font-mono">4</span>
              </button>
              <button
                onClick={() => { setActiveTab('attendance'); setIsCommandPaletteOpen(false); }}
                className="w-full text-left p-3 hover:bg-zinc-50 dark:hover:bg-zinc-850 flex justify-between items-center transition cursor-pointer text-zinc-650 dark:text-zinc-300 hover:text-zinc-900"
              >
                <span>📝 Kundalik davomat o'tish darchasi (Attendance)</span>
                <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-black font-mono">5</span>
              </button>
              <button
                onClick={() => { setActiveTab('finance'); setIsCommandPaletteOpen(false); }}
                className="w-full text-left p-3 hover:bg-zinc-50 dark:hover:bg-zinc-850 flex justify-between items-center transition cursor-pointer text-zinc-650 dark:text-zinc-300 hover:text-zinc-900"
              >
                <span>💳 Kassa, operatsion xarajatlar va daromadlar (Finance)</span>
                <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded font-black font-mono">6</span>
              </button>
            </div>

            <div className="text-[10px] text-zinc-400 font-bold select-none text-center">
              Eslatma: <strong className="text-zinc-600 dark:text-[#edebe5]">Esc</strong> yoki yuqoridagi '✕' orqali panelni yoping.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
