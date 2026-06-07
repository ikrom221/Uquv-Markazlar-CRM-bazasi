export interface Company {
  id: number;
  name: string;
  subdomain: string;
  status: 'active' | 'suspended';
  owner_email: string;
  subscription_ends_at: string;
  studentCount: number;
  courseCount: number;
  revenueThisMonth: number;
}

export interface User {
  id: number;
  company_id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'center_admin' | 'reception' | 'teacher' | 'student';
  phone: string;
  is_active: boolean;
  avatar_url?: string;
  group_id?: number;
}

export interface Lead {
  id: number;
  company_id: number;
  name: string;
  phone: string;
  source: string;
  course_interest: string;
  status: 'new' | 'contacted' | 'trial_booked' | 'trial_attended' | 'trial_missed' | 'converted' | 'rejected';
  notes: string;
  assigned_to: number; // User ID of reception
  created_at: string;
}

export interface Course {
  id: number;
  company_id: number;
  name: string;
  price: number;
  duration_months: number;
  lessons_count: number;
}

export interface Room {
  id: number;
  company_id: number;
  name: string;
  capacity: number;
}

export interface Group {
  id: number;
  company_id: number;
  course_id: number;
  teacher_id: number;
  room_id: number;
  name: string;
  schedule_type: 'odd' | 'even' | 'everyday';
  start_time: string;
  end_time: string;
  max_students: number;
  student_count: number;
}

export interface AttendanceRecord {
  id: number;
  company_id: number;
  group_id: number;
  student_id: number;
  lesson_date: string;
  date?: string;
  status: '1' | '0' | 'S' | 'present' | 'absent' | 'excused'; // Keldi, Kelmadi, Sababli
  score?: number; // 0-100
  teacher_notes?: string;
}

export interface StudentBalance {
  id: number;
  company_id: number;
  student_id: number;
  balance: number;
  next_payment_date: string;
  status: 'paid' | 'warning' | 'unpaid' | 'frozen';
}

export interface Transaction {
  id: number;
  company_id: number;
  student_id?: number | null;
  type: 'income' | 'expense' | 'salary';
  amount: number;
  payment_method: 'cash' | 'card' | 'bank_transfer';
  category: 'subscription_fee' | 'rent' | 'utilities' | 'marketing' | 'salary_payment' | 'other';
  description: string;
  created_at: string;
  date?: string;
}

// SIMULATED INSTANCES (TENANTS)
export const SIMULATED_COMPANIES: Company[] = [
  {
    id: 1,
    name: "Ilm Imkon Academy",
    subdomain: "ilmimkon",
    status: "active",
    owner_email: "support@ilmimkon.uz",
    subscription_ends_at: "2026-12-31",
    studentCount: 142,
    courseCount: 6,
    revenueThisMonth: 42500000,
  },
  {
    id: 2,
    name: "Smart Learning Center",
    subdomain: "smartlearn",
    status: "active",
    owner_email: "admin@smartlearn.uz",
    subscription_ends_at: "2026-07-15",
    studentCount: 88,
    courseCount: 4,
    revenueThisMonth: 21200000,
  },
  {
    id: 3,
    name: "Fast Education",
    subdomain: "fastedu",
    status: "suspended", // Obunasi o'tgan
    owner_email: "contact@fastedu.uz",
    subscription_ends_at: "2026-06-01",
    studentCount: 0,
    courseCount: 3,
    revenueThisMonth: 0,
  }
];

// SIMULATED USER DATABASE (RBAC)
export const SIMULATED_USERS: User[] = [
  // SuperAdmin (Global)
  { id: 100, company_id: 0, name: "Alijon Valiyev (SuperAdmin)", email: "super@saas.uz", role: "super_admin", phone: "+998901234567", is_active: true },

  // Tenant 1: Ilm Imkon Users
  { id: 1, company_id: 1, name: "Jasur Nematov", email: "jasur@ilmimkon.uz", role: "center_admin", phone: "+998911112233", is_active: true },
  { id: 2, company_id: 1, name: "Malika Soliyeva", email: "malika@ilmimkon.uz", role: "reception", phone: "+998911114455", is_active: true },
  { id: 3, company_id: 1, name: "Doniyor Karimov (English)", email: "doniyor@ilmimkon.uz", role: "teacher", phone: "+998911116677", is_active: true },
  { id: 4, company_id: 1, name: "Shahzoda Ismoilova (Math)", email: "shahzoda@ilmimkon.uz", role: "teacher", phone: "+998911118899", is_active: true },
  { id: 5, company_id: 1, name: "Anvar Hakimov", email: "anvar@gmail.com", role: "student", phone: "+998935551122", is_active: true },
  { id: 6, company_id: 1, name: "Sardor Umarov", email: "sardor@gmail.com", role: "student", phone: "+998935552233", is_active: true },
  { id: 7, company_id: 1, name: "Dilnoza Tojiyeva", email: "dilnoza@gmail.com", role: "student", phone: "+998935553344", is_active: true },
  { id: 8, company_id: 1, name: "Kamola Rustamova", email: "kamola@gmail.com", role: "student", phone: "+998935554455", is_active: true },

  // Tenant 2: Smart Learning Users
  { id: 21, company_id: 2, name: "Bekzod Umarov", email: "bekzod@smartlearn.uz", role: "center_admin", phone: "+998922223344", is_active: true },
  { id: 22, company_id: 2, name: "Zuhra Aliyeva", email: "zuhra@smartlearn.uz", role: "reception", phone: "+998922225566", is_active: true },
  { id: 23, company_id: 2, name: "Bobur Tursunov (IT)", email: "bobur@smartlearn.uz", role: "teacher", phone: "+998922227788", is_active: true },
  { id: 24, company_id: 2, name: "Sanjar Qodirov", email: "sanjar@gmail.com", role: "student", phone: "+998946661111", is_active: true },
  { id: 25, company_id: 2, name: "Lola Dadajonova", email: "lola@gmail.com", role: "student", phone: "+998946662222", is_active: true }
];

// SIMULATED LEADS
export const SIMULATED_LEADS: Lead[] = [
  // Tenant 1
  { id: 1, company_id: 1, name: "Ahror G'aniyev", phone: "+998909876543", source: "Telegram Bot", course_interest: "IELTS Course", status: "new", notes: "Telegram bot orqali dars so'rab yozdi", assigned_to: 2, created_at: "2026-06-05" },
  { id: 2, company_id: 1, name: "Zilola Sodiqova", phone: "+998974445566", source: "Instagram", course_interest: "Pochatkoviy Math", status: "contacted", notes: "Telefon qilindi, narxlarni so'radi, o'ylab ko'radi", assigned_to: 2, created_at: "2026-06-04" },
  { id: 3, company_id: 1, name: "Murod Aliyev", phone: "+998937778811", source: "Tashqi ariza", course_interest: "IELTS Course", status: "trial_booked", notes: "Dushanba kuni sinov darsiga kelmoqchi", assigned_to: 2, created_at: "2026-06-03" },
  { id: 4, company_id: 1, name: "Otabek Halilov", phone: "+998951112233", source: "Do'sti orqali", course_interest: "English General", status: "converted", notes: "Darsga qatnashib, o'quvchiga aylandi", assigned_to: 2, created_at: "2026-06-01" },
  { id: 5, company_id: 1, name: "Madina Karimboyeva", phone: "+998991230044", source: "Telegram Bot", course_interest: "Math Kids", status: "trial_missed", notes: "Sinov darsiga aytilgan edi, lekin kelmadi, telefoni o'chiq bo'ldi", assigned_to: 2, created_at: "2026-05-30" },

  // Tenant 2
  { id: 201, company_id: 2, name: "Ramazon Eshmurodov", phone: "+998901112222", source: "Website", course_interest: "Frontend (Vite, React)", status: "new", notes: "Vebsaytda ariza qoldirgan, kechki guruh qiziqtirmoqda", assigned_to: 22, created_at: "2026-06-05" },
  { id: 202, company_id: 2, name: "Saida Yo'ldosheva", phone: "+998912223333", source: "Instagram", course_interest: "Python Backend", status: "contacted", notes: "Muloqot olib borildi, narx qimmatlik qildi deyapti", assigned_to: 22, created_at: "2026-06-03" },
  { id: 203, company_id: 2, name: "Temur Hasanov", phone: "+998925556666", source: "Telegram Bot", course_interest: "Frontend (Vite, React)", status: "converted", notes: "To'lovni amalga oshirdi va guruhga qo'shildi", assigned_to: 22, created_at: "2026-05-28" }
];

// SIMULATED COURSES
export const SIMULATED_COURSES: Course[] = [
  // Tenant 1
  { id: 1, company_id: 1, name: "IELTS Core Intensive", price: 650000, duration_months: 3, lessons_count: 36 },
  { id: 2, company_id: 1, name: "General English (Pre-Int)", price: 450000, duration_months: 4, lessons_count: 48 },
  { id: 3, company_id: 1, name: "Mental Arifmetika", price: 400000, duration_months: 6, lessons_count: 72 },
  { id: 4, company_id: 1, name: "Pre-IELTS Basic", price: 500000, duration_months: 3, lessons_count: 36 },

  // Tenant 2
  { id: 21, company_id: 2, name: "Frontend G'ayratlilari (React/TS)", price: 800000, duration_months: 5, lessons_count: 60 },
  { id: 22, company_id: 2, name: "Python Super Backend", price: 850000, duration_months: 6, lessons_count: 72 }
];

// SIMULATED ROOMS
export const SIMULATED_ROOMS: Room[] = [
  { id: 1, company_id: 1, name: "London (Room A)", capacity: 16 },
  { id: 2, company_id: 1, name: "Oxford (Room B)", capacity: 20 },
  { id: 3, company_id: 1, name: "IT Lab (Room C)", capacity: 12 },

  { id: 21, company_id: 2, name: "Tashkent Room", capacity: 15 },
  { id: 22, company_id: 2, name: "Silicon Valley", capacity: 25 }
];

// SIMULATED GROUPS
export const SIMULATED_GROUPS: Group[] = [
  // Tenant 1
  { id: 1, company_id: 1, course_id: 1, teacher_id: 3, room_id: 1, name: "IELTS Chortoq Morning", schedule_type: "odd", start_time: "09:00", end_time: "10:30", max_students: 15, student_count: 8 },
  { id: 2, company_id: 1, course_id: 2, teacher_id: 3, room_id: 2, name: "General English Evening", schedule_type: "even", start_time: "18:30", end_time: "20:00", max_students: 20, student_count: 14 },
  { id: 3, company_id: 1, course_id: 3, teacher_id: 4, room_id: 2, name: "Matematika Bolalar", schedule_type: "odd", start_time: "14:00", end_time: "15:30", max_students: 12, student_count: 10 },

  // Tenant 2
  { id: 21, company_id: 2, course_id: 21, teacher_id: 23, room_id: 22, name: "Frontend Guruh #1", schedule_type: "even", start_time: "19:00", end_time: "21:00", max_students: 18, student_count: 12 }
];

// ATTENDANCE SIMULATED RECORDS (for alerts)
export const SIMULATED_ATTENDANCE: AttendanceRecord[] = [
  // Student Anvar (ID 5) - Missed 3 times consecutively (shows Alert ⚠️)
  { id: 1, company_id: 1, group_id: 1, student_id: 5, lesson_date: "2026-06-01", status: "0", teacher_notes: "Kelmadi, telefoni o'chiq" },
  { id: 2, company_id: 1, group_id: 1, student_id: 5, lesson_date: "2026-06-03", status: "0", teacher_notes: "Hamon bedarak" },
  { id: 3, company_id: 1, group_id: 1, student_id: 5, lesson_date: "2026-06-05", status: "0", teacher_notes: "3-darsda ham yo'q. Administratorga xabar berish kerak!" },

  // Student Sardor (ID 6) - Present with scores
  { id: 4, company_id: 1, group_id: 1, student_id: 6, lesson_date: "2026-06-01", status: "1", score: 85, teacher_notes: "Darsda juda faol bo'ldi" },
  { id: 5, company_id: 1, group_id: 1, student_id: 6, lesson_date: "2026-06-03", status: "1", score: 90, teacher_notes: "Uy vazifasi alo" },
  { id: 6, company_id: 1, group_id: 1, student_id: 6, lesson_date: "2026-06-05", status: "1", score: 95, teacher_notes: "Eng yuqori ball" },

  // Dilnoza - Sababli (Excused) and Keldi
  { id: 7, company_id: 1, group_id: 1, student_id: 7, lesson_date: "2026-06-01", status: "1", score: 70 },
  { id: 8, company_id: 1, group_id: 1, student_id: 7, lesson_date: "2026-06-03", status: "S", teacher_notes: "Shifoxonada edi" },
  { id: 9, company_id: 1, group_id: 1, student_id: 7, lesson_date: "2026-06-05", status: "1", score: 75 }
];

// BALANCES & BILLING
export const SIMULATED_BALANCES: StudentBalance[] = [
  { id: 1, company_id: 1, student_id: 5, balance: -150000, next_payment_date: "2026-06-03", status: "unpaid" },
  { id: 2, company_id: 1, student_id: 6, balance: 450000, next_payment_date: "2026-07-01", status: "paid" },
  { id: 3, company_id: 1, student_id: 7, balance: 35000, next_payment_date: "2026-06-09", status: "warning" }, // Muddatga 3 kun qolayotgan holat
  { id: 4, company_id: 1, student_id: 8, balance: 0, next_payment_date: "2026-06-06", status: "warning" },

  { id: 21, company_id: 2, student_id: 24, balance: 800000, next_payment_date: "2026-07-05", status: "paid" },
  { id: 22, company_id: 2, student_id: 25, balance: -100000, next_payment_date: "2026-06-05", status: "unpaid" }
];

// TRANSACTIONS
export const SIMULATED_TRANSACTIONS: Transaction[] = [
  // Tenant 1
  { id: 1, company_id: 1, student_id: 6, type: "income", amount: 450000, payment_method: "card", category: "subscription_fee", description: "Sardor Umarov - IELTS darslariga to'lov", created_at: "2026-06-01" },
  { id: 2, company_id: 1, student_id: 7, type: "income", amount: 450000, payment_method: "cash", category: "subscription_fee", description: "Dilnoza Tojiyeva to'lovi", created_at: "2026-06-02" },
  { id: 3, company_id: 1, student_id: null, type: "expense", amount: 3500000, payment_method: "bank_transfer", category: "rent", description: "Bino ijarasi haqi", created_at: "2026-06-03" },
  { id: 4, company_id: 1, student_id: null, type: "expense", amount: 450000, payment_method: "cash", category: "utilities", description: "Elektr va internet xarajatlari", created_at: "2026-06-04" },
  { id: 5, company_id: 1, student_id: null, type: "salary", amount: 4200000, payment_method: "card", category: "salary_payment", description: "Doniyor Karimov (English ustoz) maoshi (avtomat foiz hisobi bo'yicha)", created_at: "2026-06-05" },

  // Tenant 2
  { id: 21, company_id: 2, student_id: 24, type: "income", amount: 800000, payment_method: "card", category: "subscription_fee", description: "Sanjar Qodirov Frontend kursi", created_at: "2026-06-04" },
  { id: 22, company_id: 2, student_id: null, type: "expense", amount: 1200000, payment_method: "cash", category: "marketing", description: "Instagram target reklamasi", created_at: "2026-06-02" }
];
