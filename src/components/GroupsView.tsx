import React, { useState, useEffect, useMemo } from 'react';
import { Course, Group, Room, User } from '../data/mock_data.ts';
import { BookOpen, Calendar, MapPin, Users, Sliders, Search, X, Plus, Trash, Edit2, Check, DollarSign } from 'lucide-react';

interface GroupsViewProps {
  courses: Course[];
  groups: Group[];
  rooms: Room[];
  teachers: User[];
  initialSearchTerm?: string;
  onClearInitialSearch?: () => void;
  onAddGroup?: (name: string, courseId: number, teacherId: number, roomId: number, scheduleType: 'odd' | 'even' | 'everyday', startTime: string, endTime: string) => void;
  onDeleteGroup?: (groupId: number) => void;
  onUpdateGroup?: (groupId: number, updates: Partial<Group>) => void;
  onUpdateCoursePrice?: (courseId: number, newPrice: number) => void;
}

export default function GroupsView({
  courses,
  groups,
  rooms,
  teachers,
  initialSearchTerm = '',
  onClearInitialSearch,
  onAddGroup,
  onDeleteGroup,
  onUpdateGroup,
  onUpdateCoursePrice
}: GroupsViewProps) {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  
  // States for adding a new group
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCourseId, setNewGroupCourseId] = useState<number>(courses[0]?.id || 0);
  const [newGroupTeacherId, setNewGroupTeacherId] = useState<number>(teachers[0]?.id || 0);
  const [newGroupRoomId, setNewGroupRoomId] = useState<number>(rooms[0]?.id || 0);
  const [newGroupScheduleType, setNewGroupScheduleType] = useState<'odd' | 'even' | 'everyday'>('odd');
  const [newGroupStartTime, setNewGroupStartTime] = useState('14:00');
  const [newGroupEndTime, setNewGroupEndTime] = useState('15:30');

  // Inline editing states for groups
  const [editingGroupId, setEditingGroupId] = useState<number | null>(null);
  const [editGroupTeacherId, setEditGroupTeacherId] = useState<number>(0);
  const [editGroupRoomId, setEditGroupRoomId] = useState<number>(0);
  const [editGroupScheduleType, setEditGroupScheduleType] = useState<'odd' | 'even' | 'everyday'>('odd');
  const [editGroupStartTime, setEditGroupStartTime] = useState('');
  const [editGroupEndTime, setEditGroupEndTime] = useState('');

  // Inline editing states for courses (price update)
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [editCoursePrice, setEditCoursePrice] = useState<number>(0);

  useEffect(() => {
    if (initialSearchTerm !== undefined) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  useEffect(() => {
    if (courses.length > 0 && !newGroupCourseId) {
      setNewGroupCourseId(courses[0].id);
    }
    if (teachers.length > 0 && !newGroupTeacherId) {
      setNewGroupTeacherId(teachers[0].id);
    }
    if (rooms.length > 0 && !newGroupRoomId) {
      setNewGroupRoomId(rooms[0].id);
    }
  }, [courses, teachers, rooms]);

  const filteredGroups = useMemo(() => {
    if (!searchTerm) return groups;
    const q = searchTerm.toLowerCase();
    return groups.filter(g => g.name.toLowerCase().includes(q));
  }, [groups, searchTerm]);

  const handleAddGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !newGroupCourseId || !newGroupTeacherId || !newGroupRoomId) return;
    
    if (onAddGroup) {
      onAddGroup(
        newGroupName,
        newGroupCourseId,
        newGroupTeacherId,
        newGroupRoomId,
        newGroupScheduleType,
        newGroupStartTime,
        newGroupEndTime
      );
    }
    
    // Reset fields
    setNewGroupName('');
    setIsAddingGroup(false);
  };

  const startEditingGroup = (group: Group) => {
    setEditingGroupId(group.id);
    setEditGroupTeacherId(group.teacher_id);
    setEditGroupRoomId(group.room_id);
    setEditGroupScheduleType(group.schedule_type);
    setEditGroupStartTime(group.start_time);
    setEditGroupEndTime(group.end_time);
  };

  const handleSaveGroupEdit = (groupId: number) => {
    if (onUpdateGroup) {
      onUpdateGroup(groupId, {
        teacher_id: editGroupTeacherId,
        room_id: editGroupRoomId,
        schedule_type: editGroupScheduleType,
        start_time: editGroupStartTime,
        end_time: editGroupEndTime
      });
    }
    setEditingGroupId(null);
  };

  const startEditingCourse = (course: Course) => {
    setEditingCourseId(course.id);
    setEditCoursePrice(course.price);
  };

  const handleSaveCoursePrice = (courseId: number) => {
    if (onUpdateCoursePrice) {
      onUpdateCoursePrice(courseId, editCoursePrice);
    }
    setEditingCourseId(null);
  };

  return (
    <div id="groups-view-container" className="space-y-8 animate-fade-in font-sans text-[#1c1b18] dark:text-[#edebe5]">
      
      {/* SECTION 1: Kurslar ro'yxati */}
      <div className="space-y-4">
        <div className="border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2 flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wide flex items-center gap-1.5 font-mono">
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-blue-400" />
            Bizda mavjud o'quv dasturlari (Kurslar va Narxlari)
          </h4>
          <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-[#5a574e] dark:text-[#9c978f] px-2.5 py-0.5 rounded font-mono">
            Jami: {courses.length} ta
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map(course => (
            <div
              key={course.id}
              id={`course-card-${course.id}`}
              className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm space-y-3 hover:translate-y-[-2px] transition-all duration-150 relative"
            >
              <div className="space-y-1">
                <span className="text-[8px] uppercase tracking-wider font-mono font-bold text-indigo-700 dark:text-blue-400 bg-sky-100/40 dark:bg-sky-500/10 px-2 py-0.5 rounded inline-block">
                  Kurs ID: {course.id}
                </span>
                <h5 className="font-bold text-sm text-[#1c1b18] dark:text-[#edebe5]">{course.name}</h5>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono border-t border-b border-[#e5e1d5]/50 dark:border-zinc-850 py-2 text-[#5a574e] dark:text-[#9c978f]">
                <div>
                  <span className="block text-[9px] text-[#5a574e] dark:text-[#9c978f]">Davomiyligi:</span>
                  <span className="font-bold text-[#1c1b18] dark:text-zinc-200">{course.duration_months} oy</span>
                </div>
                <div>
                  <span className="block text-[9px] text-[#5a574e] dark:text-[#9c978f]">Darslar soni:</span>
                  <span className="font-bold text-[#1c1b18] dark:text-zinc-200">{course.lessons_count} ta dars/oy</span>
                </div>
              </div>

              <div className="pt-1 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[10px] text-[#5a574e] dark:text-[#9c978f] font-mono">Oylik To'lov:</span>
                  
                  {editingCourseId === course.id ? (
                    <div className="flex items-center gap-1.5 font-mono">
                      <input
                        type="number"
                        value={editCoursePrice}
                        onChange={(e) => setEditCoursePrice(parseInt(e.target.value) || 0)}
                        className="w-[100px] text-right bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs rounded px-1.5 py-0.5"
                      />
                      <button
                        onClick={() => handleSaveCoursePrice(course.id)}
                        className="p-1 bg-[#2a4d38] text-white rounded hover:opacity-90 cursor-pointer"
                        title="Saqlash"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingCourseId(null)}
                        className="p-1 bg-zinc-200 dark:bg-zinc-805 text-zinc-650 rounded hover:bg-zinc-300 cursor-pointer"
                        title="Bekor qilish"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-[#2a4d38] dark:text-emerald-400 font-mono">
                        {course.price.toLocaleString('uz-UZ')} UZS
                      </span>
                      <button
                        onClick={() => startEditingCourse(course)}
                        className="p-1 text-zinc-400 hover:text-zinc-755 dark:hover:text-zinc-300 transition cursor-pointer"
                        title="Kurs narxini o'zgartirish"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: Guruhlar ro'yxati */}
      <div className="space-y-4">
        <div className="border-b border-[#e5e1d5] dark:border-[#2a2825] pb-2 flex items-center justify-between">
          <h4 className="text-sm font-bold uppercase tracking-wide flex items-center gap-1.5 font-mono">
            <Sliders className="w-4 h-4 text-[#835332] dark:text-[#bca280]" />
            Faol o'quv guruhlari va dars jadvallari
          </h4>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAddingGroup(!isAddingGroup)}
              className="px-3.5 py-1.5 text-xs font-mono font-bold bg-[#2a4d38] text-white hover:bg-[#1a3d28] rounded-lg transition duration-155 flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Yangi guruh ochish (Dars qo'shish)
            </button>
            <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-[#5a574e] dark:text-[#9c978f] px-2.5 py-0.5 rounded font-mono">
              Aktiv: {filteredGroups.length} guruh
            </span>
          </div>
        </div>

        {/* Dynamic New Group Form Panel */}
        {isAddingGroup && (
          <form
            onSubmit={handleAddGroupSubmit}
            className="p-5 bg-[#fffdfa] dark:bg-[#1a1918] border-2 border-dashed border-[#2a4d38]/40 rounded-xl space-y-4 animate-slide-in font-mono text-xs"
          >
            <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <span className="font-extrabold text-[#2a4d38] uppercase">🆕 Yangi dars guruhi rejalashtirish</span>
              <button
                type="button"
                onClick={() => setIsAddingGroup(false)}
                className="text-zinc-400 hover:text-zinc-650 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Guruhga nom bering</label>
                <input
                  type="text"
                  placeholder="Masalan: IELTS Morning #3"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-3 py-2"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">O'quv Dasturi (Kurs)</label>
                <select
                  value={newGroupCourseId}
                  onChange={(e) => setNewGroupCourseId(parseInt(e.target.value))}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-3 py-2 cursor-pointer"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.price.toLocaleString('uz-UZ')} UZS)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Dars beradigan ustoz</label>
                <select
                  value={newGroupTeacherId}
                  onChange={(e) => setNewGroupTeacherId(parseInt(e.target.value))}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-3 py-2 cursor-pointer"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Auditoriya (Xona)</label>
                <select
                  value={newGroupRoomId}
                  onChange={(e) => setNewGroupRoomId(parseInt(e.target.value))}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-3 py-2 cursor-pointer"
                >
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} (Sig'imi {r.capacity})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase">Kun jadvallari</label>
                <select
                  value={newGroupScheduleType}
                  onChange={(e) => setNewGroupScheduleType(e.target.value as any)}
                  className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-3 py-2 cursor-pointer"
                >
                  <option value="odd">Toq kunlar (Dsh/Chsh/Jm)</option>
                  <option value="even">Juft kunlar (Ssh/Ph/Sh)</option>
                  <option value="everyday">Har kuni (Dushanba-Shanba)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase">Boshlanishi</label>
                  <input
                    type="text"
                    value={newGroupStartTime}
                    onChange={(e) => setNewGroupStartTime(e.target.value)}
                    placeholder="09:00"
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-2 py-2 text-center"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase">Tugashi</label>
                  <input
                    type="text"
                    value={newGroupEndTime}
                    onChange={(e) => setNewGroupEndTime(e.target.value)}
                    placeholder="10:30"
                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-350 dark:border-zinc-800 rounded px-2 py-2 text-center"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-850">
              <button
                type="button"
                onClick={() => setIsAddingGroup(false)}
                className="px-4 py-2 bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 hover:opacity-90 rounded font-semibold cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#2a4d38] text-white hover:opacity-95 rounded font-extrabold cursor-pointer"
              >
                Guruhni yaratish 🚀
              </button>
            </div>
          </form>
        )}

        {/* Local search input for groups */}
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Guruh nomi bo'yicha qidirish..."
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredGroups.map(group => {
            const courseName = courses.find(c => c.id === group.course_id)?.name || "Noma'lum kurs";
            const roomName = rooms.find(r => r.id === group.room_id)?.name || "Xonasiz";
            const teacherName = teachers.find(t => t.id === group.teacher_id)?.name || "Biriktirilmagan";
            const daysText = group.schedule_type === 'odd' ? 'Toq kunlar (Dsh/Chsh/Jm)' : group.schedule_type === 'even' ? 'Juft kunlar (Ssh/Ph/Sh)' : 'Har kuni dars';

            const isEditing = editingGroupId === group.id;

            return (
              <div
                key={group.id}
                id={`group-card-${group.id}`}
                className="bg-white dark:bg-[#161514] p-5 rounded-xl border border-[#e5e1d5] dark:border-[#2a2825] shadow-sm flex flex-col justify-between hover:border-zinc-405 duration-150 relative overflow-hidden group/card"
              >
                {/* Visual marker */}
                <div className="absolute top-0 left-0 w-1 h-full bg-[#2a4d38] dark:bg-[#5e8a75]"></div>

                {/* Real Hard Delete button on top right */}
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Rostdan ham ushbu dars guruhini o'chirib yuborasizmi?")) {
                      if (onDeleteGroup) onDeleteGroup(group.id);
                    }
                  }}
                  className="absolute top-3 right-3 text-red-500 hover:text-red-700 p-1.5 bg-red-100/50 dark:bg-red-500/10 hover:bg-red-150 dark:hover:bg-red-500/20 rounded-md transition duration-150 cursor-pointer hidden group-hover/card:block"
                  title="Guruhni ochirish"
                >
                  <Trash className="w-3.5 h-3.5" />
                </button>

                <div className="space-y-2.5">
                  <div className="flex justify-between items-start gap-1 pr-6">
                    <div>
                      <h5 className="font-extrabold text-sm text-[#1c1b18] dark:text-[#edebe5]">{group.name}</h5>
                      <span className="text-[10px] text-zinc-400 font-mono">{courseName}</span>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-3 font-mono text-[11px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-3 rounded-lg mt-2">
                      <span className="text-[9px] font-bold text-[#2a4d38] uppercase">Dars Sozlamalari</span>
                      
                      <div className="space-y-2">
                        {/* Teacher biriktirish */}
                        <div>
                          <label className="block text-[8px] text-zinc-400 uppercase">Ustozni Biriktiring:</label>
                          <select
                            value={editGroupTeacherId}
                            onChange={(e) => setEditGroupTeacherId(parseInt(e.target.value))}
                            className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded p-1 w-full text-xs font-bold"
                          >
                            {teachers.map(t => (
                              <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Room selection */}
                        <div>
                          <label className="block text-[8px] text-zinc-400 uppercase">Xonani biriktiring:</label>
                          <select
                            value={editGroupRoomId}
                            onChange={(e) => setEditGroupRoomId(parseInt(e.target.value))}
                            className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded p-1 w-full text-xs"
                          >
                            {rooms.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Schedule pattern */}
                        <div>
                          <label className="block text-[8px] text-zinc-400 uppercase">Dars kunlari:</label>
                          <select
                            value={editGroupScheduleType}
                            onChange={(e) => setEditGroupScheduleType(e.target.value as any)}
                            className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded p-1 w-full text-xs"
                          >
                            <option value="odd">Toq kunlar (Dsh/Chsh/Jm)</option>
                            <option value="even">Juft kunlar (Ssh/Ph/Sh)</option>
                            <option value="everyday">Har kuni darslar</option>
                          </select>
                        </div>

                        {/* Time frame */}
                        <div className="grid grid-cols-2 gap-1.5">
                          <div>
                            <label className="block text-[8px] text-zinc-400">Boshlanishi:</label>
                            <input
                              type="text"
                              value={editGroupStartTime}
                              onChange={(e) => setEditGroupStartTime(e.target.value)}
                              className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded p-1 w-full text-center"
                            />
                          </div>
                          <div>
                            <label className="block text-[8px] text-zinc-400">Tugashi:</label>
                            <input
                              type="text"
                              value={editGroupEndTime}
                              onChange={(e) => setEditGroupEndTime(e.target.value)}
                              className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded p-1 w-full text-center"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-1.5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                        <button
                          onClick={() => handleSaveGroupEdit(group.id)}
                          className="flex-1 py-1 bg-[#2a4d38] text-white rounded text-[10px] font-bold text-center hover:opacity-90"
                        >
                          Saqlash
                        </button>
                        <button
                          onClick={() => setEditingGroupId(null)}
                          className="flex-1 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded text-[10px] text-center"
                        >
                          Bekor qilish
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-y-2.5 gap-x-2 text-[11px] text-[#5a574e] dark:text-[#9c978f] border-t border-zinc-100 dark:border-zinc-805 pt-2.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span className="truncate">Xona: <strong className="text-[#1c1b18] dark:text-zinc-200">{roomName}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span className="truncate font-mono">{group.start_time} - {group.end_time}</span>
                        </div>
                        <div className="flex items-center gap-1.5 min-w-0 col-span-2">
                          <span className="text-zinc-400 shrink-0">Ustoz:</span>
                          <span className="truncate font-bold text-[#1c1b18] dark:text-zinc-200">{teacherName}</span>
                        </div>
                      </div>

                      <div className="pt-3 mt-3 border-t border-[#e5e1d5]/50 dark:border-zinc-850 flex items-center justify-between text-[10px] font-mono">
                        <span className="text-[#5a574e] dark:text-[#9c978f]">{daysText}</span>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span>Loyiha: <strong className="text-indigo-600 dark:text-blue-400">{group.student_count} / {group.max_students}</strong></span>
                          </div>
                          
                          <button
                            onClick={() => startEditingGroup(group)}
                            className="p-1 border border-zinc-350 dark:border-zinc-800 text-[#5a574e] dark:text-[#9c978f] hover:text-zinc-650 rounded hover:bg-zinc-50 dark:hover:bg-zinc-805 cursor-pointer leading-none"
                            title="Tahrirlash (Vaqt/Ustoz)"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
