import React, { useState, useMemo } from 'react';
import { Group, Room, User, Lead, StudentBalance, Transaction } from '../data/mock_data.ts';
import { 
  Users, Layers, DollarSign, Sparkles, Calendar, MapPin, 
  AlertTriangle, TrendingUp, Info 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

interface DashboardViewProps {
  selectedCompanyId: number;
  filteredUsers: User[];
  filteredGroups: Group[];
  filteredLeads: Lead[];
  filteredBalances: StudentBalance[];
  filteredTransactions: Transaction[];
  rooms: Room[];
  onMoveGroupRoomAndTime: (groupId: number, roomId: number, startTime: string, endTime: string) => void;
  onReceiveQuickPayment: (studentId: number, amount: number) => void;
  studentsWithAlerts: any[];
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export default function DashboardView({
  selectedCompanyId,
  filteredUsers,
  filteredGroups,
  filteredLeads,
  filteredBalances,
  filteredTransactions,
  rooms,
  onMoveGroupRoomAndTime,
  onReceiveQuickPayment,
  studentsWithAlerts,
  showToast
}: DashboardViewProps) {
  const [dayStream, setDayStream] = useState<'odd' | 'even'>('odd');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<{ index: number; type: 'revenue' | 'expenses' } | null>(null);
  const [isActionSidebarOpen, setIsActionSidebarOpen] = useState(true);
  const [chartTab, setChartTab] = useState<'current_month' | 'six_months'>('current_month');

  // Overdue notification states
  const [selectedStudentForMsg, setSelectedStudentForMsg] = useState<any | null>(null);
  const [notificationChannel, setNotificationChannel] = useState<'sms' | 'telegram'>('telegram');
  const [notificationDraft, setNotificationDraft] = useState('');
  const [isSendingNotification, setIsSendingNotification] = useState(false);
  const [isBulkSendingActive, setIsBulkSendingActive] = useState(false);

  // Auto update notification template draft depending on chosen target student and channel
  React.useEffect(() => {
    if (selectedStudentForMsg) {
      const balanceVal = Math.abs(selectedStudentForMsg.balance || 0).toLocaleString();
      const companyTemp = selectedCompanyId === 1 ? 'Ilm Imkon Academy' : 'Smart Learning';
      const isAttendanceAlert = selectedStudentForMsg.consecutiveAbsences >= 3;
      
      let text = '';
      if (isAttendanceAlert) {
        text = notificationChannel === 'sms'
          ? `SMS Xabarnoma: Farzandingiz ${selectedStudentForMsg.name} o'quv darslarini ketma-ket ${selectedStudentForMsg.consecutiveAbsences} marta qatnashmay sababsiz qoldirdi. Iltimos bog'laning.`
          : `💬 Assalomu alaykum!\n\nFarzandingiz ${selectedStudentForMsg.name} "${companyTemp}" darslarini ketma-ket ${selectedStudentForMsg.consecutiveAbsences} martadan beri sababsiz qoldirmoqda.\n\nIltimos, dars qatnovini nazorat qilishingizni so'raymiz.\n\n📞 Tel: ${selectedStudentForMsg.phone}`;
      } else {
        text = notificationChannel === 'sms'
          ? `SMS Xabarnoma: Hurmatli ${selectedStudentForMsg.name}, "${companyTemp}" darslari bo'yicha to'lov muddati tugadi. Qarzdorlik miqdori: ${balanceVal} so'm. Iltimos to'lovni vaqtida kiriting.`
          : `🎓 Assalomu alaykum, hurmatli ota-ona!\n\nFarzandingiz ${selectedStudentForMsg.name} ning "${companyTemp}" darslari bo'yicha hisobida qarzdorlik yuzaga keldi: ${balanceVal} UZS.\n\nDars qatnovlari uzluksiz bo'lishi uchun to'lovni tez orada amalga oshirishingizni so'raymiz.\n\n📞 Bog'lanish: ${selectedStudentForMsg.phone}`;
      }
      setNotificationDraft(text);
    }
  }, [selectedStudentForMsg, notificationChannel, selectedCompanyId]);

  // Current Month Line Chart Data (grouped by June 2026 days)
  const lineChartData = useMemo(() => {
    const days = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15"];
    return days.map(dayText => {
      const formattedDate = `2026-06-${dayText}`;
      
      // Sum real income for this day
      const dayIncome = filteredTransactions
        .filter(t => t.created_at === formattedDate && t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      // Sum real expense + salary for this day
      const dayExpense = filteredTransactions
        .filter(t => {
          const tDate = t.created_at || t.date || "";
          return tDate === formattedDate && (t.type === 'expense' || t.type === 'salary');
        })
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        name: `${parseInt(dayText)}`,
        "Daromad (Kirim)": dayIncome,
        "Xarajat (Chiqim)": dayExpense,
      };
    });
  }, [filteredTransactions]);

  // Recharts Custom Tooltip Inline Helper
  const LineChartTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1c1b18] dark:bg-[#161514] text-white p-2.5 rounded-lg text-[10px] font-mono shadow-xl border border-zinc-700/60 leading-relaxed font-sans">
          <p className="font-extrabold text-[#bca280] mb-1.5 pb-1 border-b border-zinc-800 uppercase tracking-wider">{label}-Iyun</p>
          <p className="text-emerald-400 font-bold flex justify-between gap-4">
            <span>📈 Kirim:</span> 
            <span>{payload[0].value.toLocaleString()} UZS</span>
          </p>
          {payload[1] && (
            <p className="text-red-400 font-bold flex justify-between gap-4 mt-0.5">
              <span>📉 Chiqim:</span>
              <span>{payload[1].value.toLocaleString()} UZS</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Stats calculation
  const totalStudents = useMemo(() => filteredUsers.filter(u => u.role === 'student' && u.is_active).length, [filteredUsers]);
  const activeGroups = useMemo(() => filteredGroups.length, [filteredGroups]);
  const leadsCount = useMemo(() => filteredLeads.filter(l => l.status !== 'converted' && l.status !== 'rejected').length, [filteredLeads]);
  const tillBalance = useMemo(() => {
    return filteredTransactions.reduce((acc, t) => {
      if (t.type === 'income') return acc + t.amount;
      if (t.type === 'expense' || t.type === 'salary') return acc - t.amount;
      return acc;
    }, 0);
  }, [filteredTransactions]);

  // SVG Bar Chart Data over standard last 6 months
  // If company is 1 (Ilm Imkon), use larger numbers. If 2 (Smart Learn) or other, use scale relative.
  const chartData = useMemo(() => {
    const scale = selectedCompanyId === 1 ? 1 : 0.52;
    return [
      { month: "Yanvar", revenue: Math.round(34000000 * scale), expenses: Math.round(14000000 * scale) },
      { month: "Fevral", revenue: Math.round(38000000 * scale), expenses: Math.round(15500000 * scale) },
      { month: "Mart", revenue: Math.round(41000000 * scale), expenses: Math.round(18000000 * scale) },
      { month: "Aprel", revenue: Math.round(39000000 * scale), expenses: Math.round(16200000 * scale) },
      { month: "May", revenue: Math.round(45000000 * scale), expenses: Math.round(19500000 * scale) },
      { month: "Iyun", revenue: Math.round(48000000 * scale), expenses: Math.round(22000000 * scale) },
    ];
  }, [selectedCompanyId]);

  const maxVal = 55000000; // max scale 55M
  const chartHeight = 160;
  const chartWidth = 500;

  // Calendar timetable definitions
  const TIME_SLOTS = [
    { label: "Ertalabki dars (09:00 - 10:30)", start: "09:00", end: "10:30" },
    { label: "Tushlik dars (11:00 - 12:30)", start: "11:00", end: "12:30" },
    { label: "Kundan keyingi (14:00 - 15:30)", start: "14:00", end: "15:30" },
    { label: "Kechki dars 1 (16:00 - 17:30)", start: "16:00", end: "17:30" },
    { label: "Kechki dars 2 (18:30 - 20:00)", start: "18:30", end: "20:00" },
  ];

  return (
    <div id="dashboard-view-container" className="space-y-6 animate-fade-in">
      
      {/* 4 Beautiful Widgets Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Widget 1: Pupils */}
        <div id="widget-students" className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex items-center justify-between group transition-all hover:translate-y-[-2px] hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono block">Jami O'quvchilar</span>
            <span className="text-2xl font-bold text-[#1c1b18] dark:text-[#edebe5] font-sans tracking-tight block">
              {totalStudents} ta
            </span>
          </div>
          <div className="p-3 bg-[#f7f4ec] dark:bg-[#1f1d1b] text-[#2a4d38] dark:text-[#5e8a75] rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] transition-transform duration-300 group-hover:scale-105">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Widget 2: Groups */}
        <div id="widget-groups" className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex items-center justify-between group transition-all hover:translate-y-[-2px] hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono block">Aktiv Guruhlar</span>
            <span className="text-2xl font-bold text-[#1c1b18] dark:text-[#edebe5] font-sans tracking-tight block">
              {activeGroups} ta
            </span>
          </div>
          <div className="p-3 bg-[#f7f4ec] dark:bg-[#1f1d1b] text-indigo-700 dark:text-blue-400 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] transition-transform duration-300 group-hover:scale-105">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Widget 3: Cash balance */}
        <div id="widget-balance" className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex items-center justify-between group transition-all hover:translate-y-[-2px] hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono block">Kassa (Sof Balans)</span>
            <span className="text-2xl font-bold text-[#2a4d38] dark:text-emerald-400 font-sans tracking-tight block">
              {tillBalance.toLocaleString('uz-UZ')}
              <span className="text-xs font-normal text-[#5a574e] dark:text-[#9c978f] ml-1">UZS</span>
            </span>
          </div>
          <div className="p-3 bg-[#f7f4ec] dark:bg-[#1f1d1b] text-[#835332] dark:text-[#bca280] rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] transition-transform duration-300 group-hover:scale-105">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Widget 4: Active Leads */}
        <div id="widget-leads" className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex items-center justify-between group transition-all hover:translate-y-[-2px] hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider text-[#5a574e] dark:text-[#9c978f] font-mono block">Faol Lidlar Soni</span>
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-sans tracking-tight block">
              {leadsCount} ta
            </span>
          </div>
          <div className="p-3 bg-[#f7f4ec] dark:bg-[#1f1d1b] text-amber-600 dark:text-amber-400 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Collapsible Action Required Toggle Button Row */}
      <div className="flex justify-end">
        <button
          onClick={() => setIsActionSidebarOpen(!isActionSidebarOpen)}
          className="flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold bg-[#2a4d38]/10 text-[#2a4d38] rounded-lg hover:bg-[#2a4d38] hover:text-white transition duration-150 cursor-pointer shadow-xs border border-[#2a4d38]/20"
        >
          {isActionSidebarOpen ? "✕ Sidebar-ni yopish (Declutter)" : "☰ Action Required (Zarur Amallar) panelini ochish"}
        </button>
      </div>

      {/* Main Stats Graph Widget and Collapsible Sidebar Container */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* Left Side: Revenue trends space - adapts dynamically based on sidebar state */}
        <div className={`w-full flex flex-col justify-between transition-all duration-300 ${
          isActionSidebarOpen ? 'lg:w-[68%]' : 'lg:w-full'
        }`}>
          {/* Revenue Trends Bar Chart */}
          <div id="dashboard-bar-chart" className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex flex-col justify-between min-h-[340px] w-full">
            <div className="border-b border-[#e5e1d5] dark:border-[#2a2825] pb-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#1c1b18] dark:text-[#edebe5] flex items-center gap-1.5 uppercase tracking-wide">
                  📊 Markaz Moliya Dinamikasi
                </h3>
                <p className="text-[11px] text-[#5a574e] dark:text-[#9c978f] mt-1 select-none">
                  {chartTab === 'current_month' 
                    ? "Joriy oydagi kunlik kassa tushumi va xarajatlar tahlili (Recharts)"
                    : "Oxirgi 6 oydagi yalpi muloqotli dinamika tahlili (SVG)"}
                </p>
              </div>

              {/* Chart Selector Tab Buttons */}
              <div className="flex bg-[#f7f4ec] dark:bg-[#1f1d1b] p-1 rounded-lg border border-[#e5e1d5] dark:border-[#2a2825] self-start sm:self-auto font-mono text-[9px]">
                <button
                  onClick={() => setChartTab('current_month')}
                  className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                    chartTab === 'current_month'
                      ? 'bg-[#2a4d38] text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  📈 JORIY OY (LINE)
                </button>
                <button
                  onClick={() => setChartTab('six_months')}
                  className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                    chartTab === 'six_months'
                      ? 'bg-[#2a4d38] text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  📊 6-OYLIK (BAR)
                </button>
              </div>
            </div>

            {/* Render selected chart type */}
            {chartTab === 'current_month' ? (
              <div className="w-full h-[220px] pr-2 pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#a39f93" opacity={0.15} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#a39f93" 
                      fontSize={9} 
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                    />
                    <YAxis 
                      stroke="#a39f93" 
                      fontSize={9} 
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                    />
                    <Tooltip content={<LineChartTooltip />} />
                    <Legend 
                      verticalAlign="top" 
                      height={32} 
                      iconType="circle"
                      iconSize={6}
                      wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }} 
                    />
                    <Line 
                      name="Kirim (Daromad)" 
                      type="monotone" 
                      dataKey="Daromad (Kirim)" 
                      stroke="#16a34a" 
                      strokeWidth={2.5}
                      activeDot={{ r: 5 }} 
                      dot={{ r: 1.5 }}
                    />
                    <Line 
                      name="Chiqim (Xarajat)" 
                      type="monotone" 
                      dataKey="Xarajat (Chiqim)" 
                      stroke="#dc2626" 
                      strokeWidth={2.5}
                      activeDot={{ r: 5 }}
                      dot={{ r: 1.5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              /* SVG D3-Style Responsive Bar Chart */
              <div className="w-full h-[200px] flex items-center justify-center relative justify-between">
                <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                  {/* Grid Lines */}
                  {[0, 1, 2, 3, 4].map((grid, idx) => {
                    const y = chartHeight - (grid * (chartHeight / 4));
                    const valueLabel = `${((grid * (maxVal / 4)) / 1000000).toFixed(0)} mln`;
                    return (
                      <g key={grid} className="opacity-45 dark:opacity-20">
                        <line x1="40" y1={y} x2={chartWidth} y2={y} stroke="#a39f93" strokeWidth="0.5" strokeDasharray="3 3" />
                        <text x="5" y={y + 4} className="text-[8px] font-mono fill-[#1c1b18] dark:fill-[#9c978f]">{valueLabel}</text>
                      </g>
                    );
                  })}

                  {/* Draw Bars */}
                  {chartData.map((data, idx) => {
                    const barSpacing = (chartWidth - 50) / 6;
                    const originX = 50 + idx * barSpacing;
                    
                    const revHeight = (data.revenue / maxVal) * chartHeight;
                    const expHeight = (data.expenses / maxVal) * chartHeight;
                    
                    const revY = chartHeight - revHeight;
                    const expY = chartHeight - expHeight;

                    const barWidth = 14;

                    const isHoveredRevenue = hoveredBarIndex?.index === idx && hoveredBarIndex?.type === 'revenue';
                    const isHoveredExpenses = hoveredBarIndex?.index === idx && hoveredBarIndex?.type === 'expenses';

                    return (
                      <g key={idx}>
                        {/* Revenue Bar */}
                        <rect
                          x={originX}
                          y={revY}
                          width={barWidth}
                          height={revHeight}
                          rx="3"
                          fill={isHoveredRevenue ? "#22c55e" : "#16a34a"}
                          className="cursor-pointer transition-colors duration-200"
                          onMouseEnter={() => setHoveredBarIndex({ index: idx, type: 'revenue' })}
                          onMouseLeave={() => setHoveredBarIndex(null)}
                        />

                        {/* Expense Bar */}
                        <rect
                          x={originX + barWidth + 3}
                          y={expY}
                          width={barWidth}
                          height={expHeight}
                          rx="3"
                          fill={isHoveredExpenses ? "#f59e0b" : "#dc2626"}
                          className="cursor-pointer transition-colors duration-200"
                          onMouseEnter={() => setHoveredBarIndex({ index: idx, type: 'expenses' })}
                          onMouseLeave={() => setHoveredBarIndex(null)}
                        />

                        {/* Month Label */}
                        <text
                          x={originX + barWidth}
                          y={chartHeight + 15}
                          textAnchor="middle"
                          className="text-[9px] font-mono fill-[#5a574e] dark:fill-[#9c978f] font-semibold"
                        >
                          {data.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Hover Tooltip display */}
                {hoveredBarIndex !== null && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-[#1c1b18] text-white p-2 rounded-lg text-[10px] font-mono shadow-xl border border-zinc-700 animate-fade-in flex flex-col gap-0.5 pointer-events-none border-zinc-700/60 leading-relaxed z-10">
                    <span className="font-bold text-[#bca280]">{chartData[hoveredBarIndex.index].month} hisoboti</span>
                    <span>
                      {hoveredBarIndex.type === 'revenue' ? (
                        <span className="text-emerald-400 font-bold">📈 Kirim: {chartData[hoveredBarIndex.index].revenue.toLocaleString()} UZS</span>
                      ) : (
                        <span className="text-red-400 font-bold">📉 Chiqim: {chartData[hoveredBarIndex.index].expenses.toLocaleString()} UZS</span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-4 items-center justify-center mt-3 pt-3 border-t border-[#e5e1d5] dark:border-[#2a2825] text-[10px] font-semibold uppercase tracking-wider font-mono text-[#5a574e] dark:text-[#9c978f]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#16a34a] rounded"></span>
                <span>Oylik daromad (Revenue)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-[#dc2626] rounded"></span>
                <span>Operatsion Xarajatlar (Expenses)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Collapsible 'Action Required' Sidebar */}
        {isActionSidebarOpen && (
          <div className="w-full lg:w-[32%] shrink-0 bg-white dark:bg-[#161514] p-5 rounded-xl border border-dashed border-amber-600 dark:border-amber-605 shadow-md flex flex-col self-stretch animate-slide-in">
            <div className="border-b border-[#e5e1d5] dark:border-[#2a2825] pb-3 mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" />
                  E'tibor Talab Ishlar (Action Required)
                </h3>
                <p className="text-[10px] text-[#5a574e] dark:text-[#9c978f] mt-0.5 select-none">
                  Kritik masalalar tezkor tahlili
                </p>
              </div>
              <button
                onClick={() => setIsActionSidebarOpen(false)}
                className="text-zinc-400 hover:text-zinc-650 p-1 text-[10px] bg-zinc-100 dark:bg-zinc-850 rounded-full w-5 h-5 flex items-center justify-center cursor-pointer"
                title="Sidebar-ni yopish"
              >
                ✕
              </button>
            </div>

            {/* Alert Categories */}
            <div className="space-y-4 flex-1">
              {/* Category 1: Students with 3+ Absences */}
              <div className="space-y-2">
                <span className="text-[9px] font-mono font-bold text-red-700 bg-red-100/60 dark:bg-red-500/10 dark:text-red-400 px-2.5 py-0.5 rounded tracking-wider block uppercase">
                  ⚠️ 3+ dars qoldirgan o'quvchilar
                </span>
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                  {studentsWithAlerts.filter(s => s.consecutiveAbsences >= 3).length > 0 ? (
                    studentsWithAlerts.filter(s => s.consecutiveAbsences >= 3).map(stu => (
                      <div
                        key={`abs-${stu.id}`}
                        className="bg-[#fffdfa] dark:bg-[#1a1918] p-2 rounded-lg border border-red-200 dark:border-red-950/60 text-[11px] space-y-1.5 shadow-xs"
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-[#1c1b18] dark:text-[#edebe5]">{stu.name}</span>
                          <span className="text-[8px] font-mono text-rose-600 bg-rose-500/10 px-1 py-0.2 rounded font-bold">
                            {stu.consecutiveAbsences} dars sababsiz yo'q
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-mono border-t border-zinc-100 dark:border-zinc-800/60 pt-1.5">
                          <span className="text-zinc-550">{stu.phone}</span>
                          <button
                            onClick={() => {
                              setSelectedStudentForMsg(stu);
                            }}
                            className="bg-amber-600 text-white text-[8px] font-bold font-mono px-2 py-0.5 rounded hover:opacity-95 cursor-pointer"
                          >
                            Xabar Yuborish ✉️
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-[10px] text-zinc-400 italic py-2 text-center">3+ dars qoldirganlar yo'q! ✅</div>
                  )}
                </div>
              </div>

              {/* Category 2: Pending Payments (unpaid/warning balances) */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-amber-700 bg-amber-100/60 dark:bg-amber-500/10 dark:text-amber-400 px-2.5 py-0.5 rounded tracking-wider block uppercase">
                    💸 To'lovi kutilayotganlar (Qarzdorlik)
                  </span>
                  {studentsWithAlerts.filter(s => s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning').length > 0 && (
                    <button
                      onClick={() => setIsBulkSendingActive(true)}
                      className="px-2 py-0.5 text-[8px] bg-red-600 hover:bg-red-700 text-white rounded transition font-mono uppercase font-black cursor-pointer shadow-xs"
                      title="Barcha qarzdorlarga ommaviy avtomatlashtirilgan xabar yuborish"
                    >
                      Ommaviy 📢
                    </button>
                  )}
                </div>
                <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                  {studentsWithAlerts.filter(s => s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning').length > 0 ? (
                    studentsWithAlerts.filter(s => s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning').map(stu => (
                      <div
                        key={`b-pay-${stu.id}`}
                        className="bg-[#fffdfa] dark:bg-[#1a1918] p-2 rounded-lg border border-amber-200 dark:border-amber-950/60 text-[11px] space-y-1.5 shadow-xs"
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-[#1c1b18] dark:text-[#edebe5]">{stu.name}</span>
                          <span className={`text-[9px] font-mono font-bold ${
                            stu.balance < 0 ? 'text-red-600' : 'text-amber-600'
                          }`}>
                            {stu.balance.toLocaleString()} UZS
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-mono border-t border-zinc-100 dark:border-zinc-800/60 pt-1.5">
                          <span className="text-zinc-550">{stu.phone}</span>
                          <div className="flex items-center gap-1.5 select-none">
                            <button
                              onClick={() => {
                                setSelectedStudentForMsg(stu);
                              }}
                              className="bg-amber-600 text-white text-[8px] font-bold font-mono px-2 py-0.5 rounded hover:opacity-95 cursor-pointer"
                            >
                              Xabar ✉️
                            </button>
                            <button
                              onClick={() => {
                                onReceiveQuickPayment(stu.id, 500000);
                                showToast(`Qabul qilindi: ${stu.name} hisobidan +500,000 UZS qabul qilindi`, 'success');
                              }}
                              className="bg-[#2a4d38] text-white text-[8px] font-bold font-mono px-2 py-0.5 rounded hover:opacity-95 cursor-pointer"
                            >
                              +500K 💵
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-[10px] text-zinc-400 italic py-2 text-center">To'lovi kutilayotgan talabalar hozircha yo'q! ✅</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Classroom Scheduler / Grid View with drag simulation drop drop */}
      <div className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#e5e1d5] dark:border-[#2a2825] pb-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#1c1b18] dark:text-[#edebe5] flex items-center gap-1.5 uppercase tracking-wide">
              🗓️ Xonalar Bandligi va Dars Kunlari Jadvali
            </h3>
            <p className="text-[10px] text-[#5a574e] dark:text-[#9c978f] mt-1 select-none">
              Dars o'tish kunlarini tanlang va har bir xonalarning vaqt bandligini vizual tartibda boshqaring.
            </p>
          </div>

          {/* Odd/Even toggle block */}
          <div className="flex gap-1.5 self-stretch sm:self-auto font-mono">
            <button
              onClick={() => setDayStream('odd')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded text-[10px] font-bold border transition ${
                dayStream === 'odd'
                  ? 'bg-[#2a4d38] border-[#2a4d38]/50 text-white'
                  : 'bg-white dark:bg-[#1f1d1b] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              Toq kunlar (Dsh/Chsh/Jm)
            </button>
            <button
              onClick={() => setDayStream('even')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded text-[10px] font-bold border transition ${
                dayStream === 'even'
                  ? 'bg-[#2a4d38] border-[#2a4d38]/50 text-white'
                  : 'bg-white dark:bg-[#1f1d1b] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              Juft kunlar (Ssh/Ph/Sh)
            </button>
          </div>
        </div>

        {/* Timetable spreadsheet layout */}
        <div className="overflow-x-auto rounded-lg border border-[#e5e1d5] dark:border-zinc-800">
          <table className="w-full border-collapse text-left min-w-[600px] bg-white dark:bg-[#161514] text-xs">
            <thead>
              <tr className="bg-[#f7f4ec] dark:bg-[#1f1d1b] border-b border-[#e5e1d5] dark:border-zinc-805 text-[#5a574e] dark:text-[#9c978f] font-mono text-[9px] uppercase tracking-wider">
                <th className="p-3 border-r border-[#e5e1d5] dark:border-zinc-805 w-[140px]">Dars vaqti</th>
                {rooms.map(room => (
                  <th key={room.id} className="p-3 border-r border-[#e5e1d5] dark:border-zinc-850 text-center">
                    <span className="text-[#1c1b18] dark:text-zinc-200 font-bold block">{room.name}</span>
                    <span className="text-[9px] text-[#5a574e] dark:text-[#9c978f] font-normal block mt-0.5">Maks: {room.capacity} o'quvchi</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e1d5] dark:divide-zinc-805">
              {TIME_SLOTS.map(slot => (
                <tr key={slot.label} className="hover:bg-zinc-500/5 h-[80px]">
                  <td className="p-2.5 font-mono text-[10px] text-[#5a574e] dark:text-[#9c978f] border-r border-[#e5e1d5] dark:border-[#2a2825] align-middle font-bold bg-[#fcfbf7] dark:bg-[#1f1d1b]/30">
                    <span className="block text-[#1c1b18] dark:text-[#edebe5]">{slot.start} - {slot.end}</span>
                    <span className="font-normal text-[8px] text-[#5a574e] dark:text-[#9c978f] block mt-0.5">Faol oraliq</span>
                  </td>

                  {rooms.map(room => {
                    const groupInSlot = filteredGroups.find(g => 
                      g.room_id === room.id && 
                      g.schedule_type === dayStream && 
                      g.start_time === slot.start
                    );

                    return (
                      <td
                        key={room.id}
                        className="p-2 border-r border-[#e5e1d5] dark:border-[#2a2825] relative align-middle text-center"
                      >
                        {groupInSlot ? (
                          <div
                            className="p-2.5 bg-[#fcfbf7] dark:bg-zinc-900 border border-[#e5e1d5] dark:border-[#2a2825] rounded-lg text-left shadow-sm space-y-1 hover:border-[#16a34a] transition duration-150 inline-block w-full max-w-[150px]"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-[#1c1b18] dark:text-[#edebe5] text-[11px] truncate block">{groupInSlot.name}</span>
                              <span className="text-[7px] bg-[#2a4d38]/10 text-[#2a4d38] dark:bg-[#2a4d38]/20 dark:text-[#5e8a75] font-bold px-1 rounded font-mono">
                                ID:{groupInSlot.id}
                              </span>
                            </div>
                            <div className="text-[9px] text-[#5a574e] dark:text-[#9c978f] flex justify-between font-mono">
                              <span>O'quvchi: <strong>{groupInSlot.student_count} ta</strong></span>
                            </div>
                            
                            {/* Fast Reschedule Selector as fallback */}
                            <div className="pt-1.5 border-t border-[#e5e1d5] dark:border-zinc-800 flex items-center justify-between">
                              <span className="text-[8px] text-zinc-400 italic font-mono">{groupInSlot.start_time}</span>
                              <select
                                value={groupInSlot.room_id}
                                onChange={(e) => {
                                  onMoveGroupRoomAndTime(groupInSlot.id, parseInt(e.target.value), slot.start, slot.end);
                                  showToast(`Klass xonasi o'zgartirildi: ${groupInSlot.name} ➔ Xona ${e.target.value}`, 'info');
                                }}
                                className="text-[8px] bg-white dark:bg-zinc-950 border border-[#e5e1d5] dark:border-[#2a2825] text-zinc-650 dark:text-zinc-350 rounded focus:outline-none focus:border-zinc-500 p-0.5 cursor-pointer max-w-[65px]"
                                title="Xonani o'zgartirish"
                              >
                                {rooms.map(r_opt => (
                                  <option key={r_opt.id} value={r_opt.id}>{r_opt.name}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[9px] text-[#5a574e] dark:text-[#9c978f] select-none font-mono">Bo'sh xona</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic SMS / Telegram Template Dispatch Modal */}
      {selectedStudentForMsg && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-mono text-xs">
          <div className="bg-white dark:bg-[#161514] border-2 border-[#e5e1d5] dark:border-[#2a2825] rounded-xl max-w-md w-full p-5 space-y-4 animate-slide-in relative text-[#1c1b18] dark:text-[#edebe5]">
            <button
              onClick={() => setSelectedStudentForMsg(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-650 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-full w-5 h-5 flex items-center justify-center cursor-pointer font-bold font-mono"
            >
              ✕
            </button>

            <div>
              <span className="text-[9px] font-bold text-amber-700 bg-amber-100/60 dark:bg-amber-500/10 dark:text-amber-400 px-2.5 py-0.5 rounded uppercase tracking-wider">
                SMS / Telegram Xabarnoma Shlyuzi
              </span>
              <h3 className="text-xs font-black uppercase text-[#1c1b18] dark:text-[#edebe5] mt-2">
                ✉️ {selectedStudentForMsg.name} uchun avtomatik ogohlantirish
              </h3>
            </div>

            {/* Channel Choose */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase">Yuborish Kanali (Yo'nalish)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNotificationChannel('sms')}
                  className={`p-2 rounded-lg border text-center font-bold tracking-wide cursor-pointer transition ${
                    notificationChannel === 'sms'
                      ? 'bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-400 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-[#e5e1d5] dark:border-[#2a2825] text-zinc-500'
                  }`}
                >
                  📱 Rasmiy SMS shlyuzi
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationChannel('telegram')}
                  className={`p-2 rounded-lg border text-center font-bold tracking-wide cursor-pointer transition ${
                    notificationChannel === 'telegram'
                      ? 'bg-sky-500/10 border-sky-500 text-sky-700 dark:text-sky-400 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-[#e5e1d5] dark:border-[#2a2825] text-zinc-500'
                  }`}
                >
                  💬 Telegram-Bot Xizmati
                </button>
              </div>
            </div>

            {/* Message Draft Textarea */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase font-mono">Shablon tahrirlash (Xabar matni)</label>
              <textarea
                value={notificationDraft}
                onChange={(e) => setNotificationDraft(e.target.value)}
                className="w-full h-32 bg-zinc-50 dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-2.5 py-2 text-[11px] leading-relaxed focus:outline-none focus:border-[#2a4d38] font-mono"
              />
            </div>

            {/* Action buttons with nice loading spinner */}
            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-150 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setSelectedStudentForMsg(null)}
                className="px-3.5 py-2 bg-zinc-100 dark:bg-zinc-805 text-zinc-650 dark:text-zinc-350 rounded font-semibold cursor-pointer font-mono"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                disabled={isSendingNotification}
                onClick={async () => {
                  setIsSendingNotification(true);
                  // Simulating network request (loading state)
                  await new Promise(res => setTimeout(res, 1200));
                  setIsSendingNotification(false);
                  
                  const channelLabel = notificationChannel === 'sms' ? "SMS provayder" : "Telegram-Bot API";
                  showToast(`Muvaffaqiyatli jo'natildi! [${channelLabel}] orqali ${selectedStudentForMsg.phone} raqamiga yuborildi.`, 'success');
                  setSelectedStudentForMsg(null);
                }}
                className="px-4 py-2 bg-[#2a4d38] text-white hover:opacity-95 rounded font-black cursor-pointer flex items-center gap-1.5 font-mono"
              >
                {isSendingNotification ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Uzatilmoqda...
                  </>
                ) : (
                  <>Xabarni jo'natish ✅</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Notifications Modal */}
      {isBulkSendingActive && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 font-mono text-xs">
          <div className="bg-white dark:bg-[#161514] border-2 border-amber-600 dark:border-amber-605 rounded-xl max-w-lg w-full p-5 space-y-4 animate-slide-in relative text-[#1c1b18] dark:text-[#edebe5]">
            <button
              onClick={() => setIsBulkSendingActive(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-650 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-full w-5 h-5 flex items-center justify-center cursor-pointer font-bold font-mono"
            >
              ✕
            </button>

            <div>
              <span className="text-[9px] font-bold text-red-700 bg-red-100/60 dark:bg-red-500/10 dark:text-red-400 px-2.5 py-0.5 rounded uppercase tracking-wider">
                Ommaviy Avtomatlashtirilgan Xabar Tizimi
              </span>
              <h3 className="text-xs font-black uppercase text-[#1c1b18] dark:text-[#edebe5] mt-2">
                📢 Barcha qarzdorlarga avtomatik telegram / sms yuborish (MOCK)
              </h3>
              <p className="text-[10px] text-zinc-400 mt-1 font-mono">
                Tizim avtomatik ravishda barcha {studentsWithAlerts.filter(s => s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning').length} ta qarzdor talabalarga daxldor ogohlantirishlarni shakllantiradi.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase text-zinc-500 font-mono">Uzatiladigan talabalar ro'yxati:</span>
              <div className="max-h-[100px] overflow-y-auto bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 p-2 rounded-lg space-y-1.5 font-mono">
                {studentsWithAlerts.filter(s => s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning').map(s => (
                  <div key={s.id} className="flex justify-between items-center text-[10px]">
                    <span className="font-bold">{s.name} ({s.phone})</span>
                    <span className="text-rose-600 dark:text-rose-405 font-bold">{Math.abs(s.balance).toLocaleString()} UZS</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Choice */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase font-mono">Ogohlantirish Kanali</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNotificationChannel('sms')}
                  className={`p-2 rounded-lg border text-center font-bold tracking-wide cursor-pointer transition ${
                    notificationChannel === 'sms'
                      ? 'bg-blue-500/10 border-blue-500 text-blue-700 dark:text-blue-400 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-[#e5e1d5] dark:border-[#2a2825] text-zinc-500'
                  }`}
                >
                  📱 SMS Shlyuzi (Avtomat)
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationChannel('telegram')}
                  className={`p-2 rounded-lg border text-center font-bold tracking-wide cursor-pointer transition ${
                    notificationChannel === 'telegram'
                      ? 'bg-sky-500/10 border-sky-500 text-sky-700 dark:text-sky-400 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-[#e5e1d5] dark:border-[#2a2825] text-zinc-500'
                  }`}
                >
                  💬 Telegram-Bot (Guruh xabari)
                </button>
              </div>
            </div>

            {/* Action buttons for bulk processing */}
            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-150 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsBulkSendingActive(false)}
                className="px-3.5 py-2 bg-zinc-100 dark:bg-zinc-805 text-zinc-650 dark:text-zinc-350 rounded font-semibold cursor-pointer font-mono"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                disabled={isSendingNotification}
                onClick={async () => {
                  setIsSendingNotification(true);
                  // Simulating queue upload and sending loop
                  await new Promise(res => setTimeout(res, 2000));
                  setIsSendingNotification(false);
                  
                  const count = studentsWithAlerts.filter(s => s.balanceStatus === 'unpaid' || s.balanceStatus === 'warning').length;
                  const channelLabel = notificationChannel === 'sms' ? "SMS orqali" : "Telegram bot orqali";
                  showToast(`Muvaffaqiyatli! Jami ${count} ta qarzdor talabalarga ${channelLabel} daxldor ogohlantirish xabari jo'natildi!`, 'success');
                  setIsBulkSendingActive(false);
                }}
                className="px-4 py-2 bg-amber-600 text-white hover:opacity-95 rounded font-black cursor-pointer flex items-center gap-1.5 shadow-md font-mono"
              >
                {isSendingNotification ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Ommaviy jo'natilmoqda...
                  </>
                ) : (
                  <>Ommaviy Xabarlarni jo'natish 🚀</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
