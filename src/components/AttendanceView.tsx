import React, { useState, useMemo } from 'react';
import { User, Group, AttendanceRecord } from '../data/mock_data.ts';
import { AlertCircle, CheckCircle2, XCircle, ShieldAlert, Sparkles } from 'lucide-react';

interface AttendanceViewProps {
  users: User[];
  groups: Group[];
  attendance: AttendanceRecord[];
  onToggleAttendance: (studentId: number, groupId: number, status: AttendanceRecord['status'], date: string) => void;
  getConsecutiveAbsencesCount: (studentId: number) => number;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export default function AttendanceView({
  users,
  groups,
  attendance,
  onToggleAttendance,
  getConsecutiveAbsencesCount,
  showToast
}: AttendanceViewProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>('2026-06-06');

  // Groups checklist
  const groupOptions = useMemo(() => groups, [groups]);
  
  // Set default group if not selected
  React.useEffect(() => {
    if (selectedGroupId === 0 && groupOptions.length > 0) {
      setSelectedGroupId(groupOptions[0].id);
    }
  }, [groupOptions, selectedGroupId]);

  const activeGroup = useMemo(() => groups.find(g => g.id === selectedGroupId), [groups, selectedGroupId]);

  // Students belonging to the selected group
  const groupStudents = useMemo(() => {
    if (!selectedGroupId) return [];
    return users.filter(u => u.role === 'student' && u.group_id === selectedGroupId && u.is_active);
  }, [users, selectedGroupId]);

  return (
    <div id="attendance-view-container" className="space-y-6 animate-fade-in font-sans text-[#1c1b18] dark:text-[#edebe5]">
      
      {/* Parameter selections widgets */}
      <div className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-end justify-between">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {/* Select o'quv guruhi */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#5a574e] dark:text-[#9c978f] block">Mavjud o'quv guruhi:</label>
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(parseInt(e.target.value))}
              className="w-full bg-[#fcfbf7] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] text-xs px-3 py-2.5 rounded text-[#1c1b18] dark:text-zinc-200 focus:outline-none focus:border-[#2a4d38] font-bold cursor-pointer"
            >
              {groupOptions.map(g => (
                <option key={g.id} value={g.id}>{g.name} (ID: {g.id})</option>
              ))}
            </select>
          </div>

          {/* Select dars sanasi */}
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-[#5a574e] dark:text-[#9c978f] block">Dars mashg'uloti sanasi:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-[#fcfbf7] dark:bg-[#1f1d1b] border border-[#e5e1d5] dark:border-[#2a2825] text-xs px-3 py-2.5 rounded text-[#1c1b18] dark:text-zinc-200 focus:outline-none focus:border-[#2a4d38] font-mono cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-center bg-[#fcfbf7] dark:bg-[#1f1d1b] border border-[#e5e1d5] px-4 py-2.5 rounded-lg text-xs font-mono font-bold">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Elektron Jurnal: {activeGroup?.name || 'Guruh'}</span>
        </div>
      </div>

      {/* Roster of Students Grid layout */}
      <div className="bg-white dark:bg-[#161514] border border-[#e5e1d5] dark:border-[#2a2825] rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#e5e1d5] dark:border-[#2a2825] bg-[#f7f4ec] dark:bg-[#1f1d1b]/40 flex justify-between items-center text-[10px] uppercase font-bold tracking-wide font-mono text-[#5a574e] dark:text-[#9c978f]">
          <span>Guruh Talabalari jurnali ({groupStudents.length} ta)</span>
          <span>Dars sanasi: {selectedDate}</span>
        </div>

        <div className="divide-y divide-[#e5e1d5] dark:divide-zinc-805">
          {groupStudents.map(student => {
            // Find active record in simulation context
            const activeRecord = attendance.find(a => 
              a.student_id === student.id && 
              a.group_id === selectedGroupId && 
              a.date === selectedDate
            );

            // Check warning consecutive absences
            const consecCount = getConsecutiveAbsencesCount(student.id);
            const showAbsenceWarning = consecCount >= 3;

            return (
              <div
                key={student.id}
                id={`attendance-row-${student.id}`}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-500/5 duration-100"
              >
                
                {/* Student Personal identifier */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-[#1c1b18] dark:text-[#edebe5]">{student.name}</span>
                    {showAbsenceWarning && (
                      <span className="bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400 text-[8px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-0.5 animate-pulse uppercase">
                        <ShieldAlert className="w-3 h-3" />
                        XAVF: Ketma-ket {consecCount} dars kelmadi
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#5a574e] dark:text-[#9c978f] font-mono">
                    Tel: {student.phone} &bull; Davomat statusi: <strong className="text-indigo-600 dark:text-blue-400 capitalize">{activeRecord ? activeRecord.status : 'Belgilanmagan'}</strong>
                  </div>
                </div>

                {/* Radio toggles */}
                <div className="flex items-center gap-3 self-start sm:self-center">
                  
                  {/* PRESENT */}
                  <button
                    onClick={() => {
                      onToggleAttendance(student.id, selectedGroupId, 'present', selectedDate);
                      showToast(`Davomat: ${student.name} - Keldi ✅`, 'success');
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold font-mono transition flex items-center gap-1.5 cursor-pointer ${
                      activeRecord?.status === 'present'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                        : 'bg-white dark:bg-[#1f1d1b] border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Keldi
                  </button>

                  {/* ABSENT */}
                  <button
                    onClick={() => {
                      onToggleAttendance(student.id, selectedGroupId, 'absent', selectedDate);
                      showToast(`Davomat: ${student.name} - Kelmadi ❌`, 'error');
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold font-mono transition flex items-center gap-1.5 cursor-pointer ${
                      activeRecord?.status === 'absent'
                        ? 'bg-rose-500/10 border-rose-500 text-rose-800 dark:text-rose-300'
                        : 'bg-white dark:bg-[#1f1d1b] border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Kelmadi
                  </button>

                  {/* EXCUSED */}
                  <button
                    onClick={() => {
                      onToggleAttendance(student.id, selectedGroupId, 'excused', selectedDate);
                      showToast(`Davomat: ${student.name} - Sababli 📝`, 'warning');
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold font-mono transition flex items-center gap-1.5 cursor-pointer ${
                      activeRecord?.status === 'excused'
                        ? 'bg-amber-500/10 border-amber-500 text-amber-800 dark:text-amber-300'
                        : 'bg-white dark:bg-[#1f1d1b] border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                    }`}
                  >
                    Sababli
                  </button>

                </div>

              </div>
            );
          })}
          {groupStudents.length === 0 && (
            <div className="text-center py-12 italic text-[#5a574e] dark:text-[#9c978f] text-xs">
              Ushbu guruhda faol talabalar mavjud emas.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
