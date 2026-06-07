export const SQL_SCHEMA_DDL = `-- ============================================================================
-- MULTI-TENANT CRM SAAS PLATFORM (POSTGRESQL RELATIONAL SCHEMA)
-- Tizim: Multi-Tenant CRM SaaS ("Ilm Imkon" va boshqa o'quv markazlari uchun)
-- Muallif: Senior Full-Stack Dasturchi & SaaS Arxitektori
-- Maqsad: Isboti qat'iy ma'lumotlar xavfsizligi, yuqori yuklamalarga chidamlilik va
--         har bir kompaniya (tenant) ma'lumotlarini company_id orqali izolyatsiya qilish.
-- ============================================================================

-- 0. EXTENSIONS (PostgreSQL qo'shimchalari)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. COMPANIES (MARKAZLAR) VA SAAS OBUNA JADVALI
-- ============================================================================

CREATE TYPE company_status AS ENUM ('active', 'suspended', 'trial_expired', 'pending_approval');

CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) NOT NULL UNIQUE, -- Masalan, "ilmimkon", "fastedu"
    owner_email VARCHAR(255) NOT NULL UNIQUE,
    status company_status NOT NULL DEFAULT 'pending_approval',
    subscription_ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Subdomain orqali markazni qidirish juda tez bo'lishi kerak (Router darajasida)
CREATE INDEX idx_companies_subdomain ON companies(subdomain);
CREATE INDEX idx_companies_status ON companies(status);


-- ============================================================================
-- 2. RBAC (ROLLARNI BOSHQARISH) MODULI
-- ============================================================================

CREATE TYPE user_role AS ENUM ('super_admin', 'center_admin', 'reception', 'teacher', 'student');

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    company_id INTEGER REFERENCES companies(id) ON DELETE CASCADE, -- SuperAdminlar uchun NULL bo'lishi mumkin
    firebase_uid VARCHAR(128) UNIQUE, -- Firebase Auth bilan bog'liqlik
    email VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role user_role NOT NULL DEFAULT 'student',
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_company_email UNIQUE (company_id, email) -- Bitta markaz ichida email takrorlanmasligi kerak
);

-- Ko'p so'raladigan maydonlarga indekslar
-- Multi-tenancy qidiruvlarida company_id va role filtrlashni tezlashtirish uchun indekslar
CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX idx_users_company_role ON users(company_id, role) WHERE is_active = TRUE;


-- ============================================================================
-- 3. LEAD MANAGEMENT (LIDLAR) MODULI
-- ============================================================================

CREATE TYPE lead_status AS ENUM ('new', 'contacted', 'trial_booked', 'trial_attended', 'trial_missed', 'converted', 'rejected');

CREATE TABLE leads (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    source VARCHAR(100) DEFAULT 'telegram', -- telegram, instagram, website, recommendation, etc.
    course_interest VARCHAR(255), -- Qaysi kursga daxldorligi
    status lead_status NOT NULL DEFAULT 'new',
    notes TEXT,
    assigned_to INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Receptionist foydalanuvchisi
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Kanban daxldor so'rovlar va hisobotlar uchun indekslar
CREATE INDEX idx_leads_company_status ON leads(company_id, status);
CREATE INDEX idx_leads_phone ON leads(company_id, phone);


-- ============================================================================
-- 4. KURSLAR VA GURUXLAR MODULI
-- ============================================================================

-- Kurslar jadvali
CREATE TABLE courses (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0), -- Kurs narxi
    duration_months INTEGER NOT NULL CHECK (duration_months > 0), -- Kurs davomiyligi oylarda
    lessons_count INTEGER NOT NULL CHECK (lessons_count > 0), -- Jami darslar soni
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_courses_company_active ON courses(company_id, is_active);

-- Xonalar jadvali
CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_rooms_company ON rooms(company_id);

-- Guruhlar jadvali
CREATE TYPE schedule_pattern AS ENUM ('odd', 'even', 'everyday', 'weekend', 'custom');

CREATE TABLE groups (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT, -- Faqat role = 'teacher' bo'lgan userlar
    room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    schedule_type schedule_pattern NOT NULL DEFAULT 'odd', -- Juft, toq yoki har kuni
    start_time TIME NOT NULL, -- Masalan '14:00'
    end_time TIME NOT NULL,   -- Masalan '15:30'
    max_students INTEGER NOT NULL DEFAULT 15 CHECK (max_students > 0),
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, completed, cancelled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT check_group_times CHECK (start_time < end_time)
);

CREATE INDEX idx_groups_company ON groups(company_id);
CREATE INDEX idx_groups_teacher ON groups(company_id, teacher_id);
CREATE INDEX idx_groups_course ON groups(company_id, course_id);


-- ============================================================================
-- 5. O'QUVCHILAR VA USTOZLAR CRUD MODULI (STUDENTS GROUP RELATION & HISTORY)
-- ============================================================================

CREATE TYPE student_group_status AS ENUM ('active', 'frozen', 'completed', 'left');

CREATE TABLE students_groups (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- Faqat role = 'student' bo'lgan userlar
    group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    status student_group_status NOT NULL DEFAULT 'active',
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    left_at TIMESTAMP WITH TIME ZONE,
    left_reason TEXT,
    CONSTRAINT unique_student_group UNIQUE (student_id, group_id)
);

CREATE INDEX idx_students_groups_lookup ON students_groups(company_id, student_id, group_id);
CREATE INDEX idx_students_groups_status ON students_groups(company_id, status);

-- O'quvchini bitta guruhdan boshqa guruhga ko'chirish tarixi jadvali
CREATE TABLE student_group_history (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    from_group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL,
    to_group_id INTEGER REFERENCES groups(id) ON DELETE SET NULL,
    transferred_by INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Amaliyotni bajargan administrator
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_student_history_search ON student_group_history(company_id, student_id);


-- ============================================================================
-- 6. DAVOMAT VA REYTING (ELEKTRON JURNAL) MODULI
-- ============================================================================

CREATE TYPE attendance_status AS ENUM ('1', '0', 'S'); -- 1: Keldi, 0: Kelmadi, S: Sababli

CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_date DATE NOT NULL,
    status attendance_status NOT NULL DEFAULT '1',
    score INTEGER CHECK (score >= 0 AND score <= 100), -- 100 ballik tizim (Vazifalar, faollik)
    teacher_notes VARCHAR(255),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL, -- Ushbu bahoni kim kiritdi (Ustoz)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT unique_attendance_record UNIQUE (group_id, student_id, lesson_date)
);

-- Davomat tekshirishni nihoyatda tezlashtirish uchun indekslar
CREATE INDEX idx_attendance_student_search ON attendance(company_id, student_id);
CREATE INDEX idx_attendance_group_date ON attendance(company_id, group_id, lesson_date);


-- ============================================================================
-- 7. MOLIYA VA HISOB-KITOB (BILLING) MODULI
-- ============================================================================

-- Talaba balansi va to'lov muddati jadvali
CREATE TYPE student_billing_status AS ENUM ('paid', 'warning', 'unpaid', 'frozen');

CREATE TABLE student_balances (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    student_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, -- Har bir student bitta CRM da bitta balansga ega
    balance NUMERIC(12, 2) DEFAULT 0.00 NOT NULL, -- Hisobi (Masalan, +150,000 so'm yoki -50,000 so'm qarzdor)
    next_payment_date DATE, -- Keyingi to'lov qilish kerak bo'lgan muddat
    status student_billing_status NOT NULL DEFAULT 'unpaid',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_student_balances_status ON student_balances(company_id, status);
CREATE INDEX idx_student_balances_date ON student_balances(company_id, next_payment_date);

-- Kassa va Tranzaksiyalar (Xarajatlar, Tushumlar va Maoshlar)
CREATE TYPE tx_type AS ENUM ('income', 'expense', 'salary');
CREATE TYPE payment_method_type AS ENUM ('cash', 'card', 'bank_transfer');
CREATE TYPE tx_category AS ENUM ('subscription_fee', 'rent', 'utilities', 'marketing', 'salary_payment', 'other');

CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES users(id) ON DELETE SET NULL, -- To'lov qilgan o'quvchi (agar xarajat bo'lsa NULL)
    type tx_type NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    payment_method payment_method_type NOT NULL DEFAULT 'cash',
    category tx_category NOT NULL DEFAULT 'other',
    description TEXT,
    recorded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT, -- Amalga oshirgan admin/receptionist
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_tx_reports ON transactions(company_id, type, created_at);

-- Ustozlar maoshlarini avtomat hisoblash konfiguratsiyasi (Har bir ustoz uchun darsбай yoki foiz)
CREATE TYPE wage_calculation_method AS ENUM ('percentage', 'hourly', 'fixed');

CREATE TABLE teacher_salary_configs (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    teacher_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, -- Har bir ustozga bitta konfiguratsiya
    calculation_type wage_calculation_method NOT NULL DEFAULT 'percentage',
    value NUMERIC(12, 2) NOT NULL CHECK (value >= 0), -- Foiz (Masalan, 40%) yoki stavka (Masalan, 50,000 so'm / soat)
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);


-- ============================================================================
-- 8. ROW-LEVEL SECURITY (RLS) VA TENANT SEPARATION POLICIES (POSTGRESQL)
-- ============================================================================

-- Multi-tenant tizimda RLS har bir kompaniyaning ma'lumotlarini qat'iy ajratadi.
-- Buning uchun session parametridan app.current_company_id o'qiladi.
-- Masalan: SET app.current_company_id = '1';

CREATE OR REPLACE FUNCTION current_company_id() RETURNS INTEGER AS $$
    -- Mahalliy so'rov yoki session o'zgaruvchisidan kompaniya ID sini o'qish
    -- Agar SuperAdmin bo'lsa, barcha ma'lumotlarni ko'radi
    SELECT NULLIF(current_setting('app.current_company_id', true), '')::integer;
$$ LANGUAGE sql STABLE;

-- RLSni faollashtirish (leads jadvali misolida)
-- ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY leads_tenant_isolation_policy ON leads
--     USING (company_id = current_company_id() OR current_setting('app.role', true) = 'super_admin');

-- Izoh: Real ma'lumotlar bazasida har bir jadval uchun yuqoridagi kabi policy qo'shiladi.


-- ============================================================================
-- 9. AVTOMATLASHTIRILGAN MAOSH Hisob-KITOB SQL FUNKSIYASI (PL/pgSQL)
-- ============================================================================
-- Ushbu funksiya har bir ustoz uchun oylik maoshni hisoblaydi:
--  - 'percentage' (foizli): guruhdagi faol o'quvchilar soni * kurs narxi * foiz stavkasi.
--  - 'hourly' (soatbay/darsbay): o'tilgan darslar soni (davomat jurnali bo'yicha) * dars stavkasi.
--  - 'fixed' (belgilangan stavka): guruhga qaramasdan oylik o'zgaruvchisiz fiks hisoblanadi.

CREATE OR REPLACE FUNCTION calculate_teacher_salary(
    p_company_id INTEGER,
    p_teacher_id INTEGER,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE (
    teacher_id INTEGER,
    teacher_name VARCHAR,
    group_id INTEGER,
    group_name VARCHAR,
    calculation_basis VARCHAR,
    students_count BIGINT,
    lessons_count BIGINT,
    rate_or_percentage NUMERIC,
    calculated_wage NUMERIC
) AS $$
DECLARE
    v_calc_type wage_calculation_method;
    v_value NUMERIC;
BEGIN
    -- 1. Ustoz uchun oylik maosh hisoblash konfiguratsiyasini olish
    SELECT calculation_type, value 
    INTO v_calc_type, v_value
    FROM teacher_salary_configs
    WHERE company_id = p_company_id AND teacher_id = p_teacher_id;
    
    -- Konfiguratsiya mavjud bo'lmasa, standart 40% foizli stavka qo'yiladi
    IF NOT FOUND THEN
        v_calc_type := 'percentage';
        v_value := 40.00;
    END IF;

    -- Faol guruhlar bo'yicha darslar va talabalar statistikasiga tayanib hisoblash
    RETURN QUERY
    WITH group_stats AS (
        SELECT 
            g.id AS g_id,
            g.name AS g_name,
            -- Guruhdagi faol talabalar soni
            (SELECT COUNT(*) FROM students_groups sg 
             WHERE sg.group_id = g.id AND sg.status = 'active') AS active_students,
            -- Ko'rsatilgan sanalar oralig'idagi o'tilgan darslar soni (davomat kiritilgan kunlar)
            (SELECT COUNT(DISTINCT att.lesson_date) FROM attendance att 
             WHERE att.group_id = g.id 
               AND att.lesson_date BETWEEN p_start_date AND p_end_date) AS lessons_taught,
            -- Kurs oylik to'lov narxi
            c.price AS course_price
        FROM groups g
        JOIN courses c ON g.course_id = c.id
        WHERE g.company_id = p_company_id AND g.teacher_id = p_teacher_id AND g.status = 'active'
    )
    SELECT 
        p_teacher_id,
        u.name::VARCHAR,
        gs.g_id,
        gs.g_name::VARCHAR,
        -- Hisob-kitob asosining nomi
        CASE 
            WHEN v_calc_type = 'percentage' THEN 'Guruhdagi faol talabalardan foizli (' || v_value || '%)'
            WHEN v_calc_type = 'hourly' THEN 'O''tilgan darsbay stavka (' || v_value || ' UZS / dars)'
            ELSE 'O''zgarmas oylik fiks'
        END::VARCHAR,
        gs.active_students::BIGINT,
        COALESCE(gs.lessons_taught, 0)::BIGINT,
        v_value,
        -- Formula mantiqi
        CASE 
            WHEN v_calc_type = 'percentage' THEN 
                ROUND((gs.active_students * gs.course_price * (v_value / 100.0)), 2)
            WHEN v_calc_type = 'hourly' THEN 
                ROUND((COALESCE(gs.lessons_taught, 0) * v_value), 2)
            ELSE 
                ROUND(v_value, 2)
        END::NUMERIC
    FROM group_stats gs
    JOIN users u ON u.id = p_teacher_id;
END;
$$ LANGUAGE plpgsql;


-- ============================================================================
-- 10. POSTGRESQL ROW-LEVEL SECURITY (RLS) TENANT POLICIES (QAT'IY IZOLYATSIYA)
-- ============================================================================
-- SaaS tizimida koderlar select yoki update-da company_id ni filtrlashni unutsa ham,
-- RLS tizimi ma'lumotlar boshqa kompaniyaga chiqib ketishini SQL server darajasida cheklaydi.

-- Har bir jadval uchun Row Level Security (RLS) yoqish
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE students_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_group_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_salary_configs ENABLE ROW LEVEL SECURITY;

-- 1. COMPANIES: faqat o'z kompaniyasining profilini ko'rish
CREATE POLICY companies_isolation_policy ON companies
    FOR ALL
    USING (id = current_company_id() OR current_setting('app.role', true) = 'super_admin');

-- 2. USERS: faqat o'z kompaniyasining foydalanuvchilari
CREATE POLICY users_isolation_policy ON users
    FOR ALL
    USING (company_id = current_company_id() OR current_setting('app.role', true) = 'super_admin');

-- 3. LEADS: faqat o'z komanipiyali daxldor lidlar
CREATE POLICY leads_isolation_policy ON leads
    FOR ALL
    USING (company_id = current_company_id());

-- 4. COURSES: faqat o'z kompaniyasining kurslari
CREATE POLICY courses_isolation_policy ON courses
    FOR ALL
    USING (company_id = current_company_id());

-- 5. ROOMS: o'quv xonalari
CREATE POLICY rooms_isolation_policy ON rooms
    FOR ALL
    USING (company_id = current_company_id());

-- 6. GROUPS: o'quv guruhlari
CREATE POLICY groups_isolation_policy ON groups
    FOR ALL
    USING (company_id = current_company_id());

-- 7. STUDENTS_GROUPS: guruh bog'lanishlari
CREATE POLICY students_groups_isolation_policy ON students_groups
    FOR ALL
    USING (company_id = current_company_id());

-- 8. ATTENDANCE: davomat va reyting jurnali
CREATE POLICY attendance_isolation_policy ON attendance
    FOR ALL
    USING (company_id = current_company_id());

-- 9. STUDENT_BALANCES: moliya hisoblari
CREATE POLICY student_balances_isolation_policy ON student_balances
    FOR ALL
    USING (company_id = current_company_id());

-- 10. TRANSACTIONS: kassa oqimlari
CREATE POLICY transactions_isolation_policy ON transactions
    FOR ALL
    USING (company_id = current_company_id());

-- 11. TEACHER_SALARY_CONFIGS: oylik sozlamalari
CREATE POLICY teacher_salary_configs_isolation_policy ON teacher_salary_configs
    FOR ALL
    USING (company_id = current_company_id());

-- RLS va sessiyani boshqarish Express.js misollari uchun "API & RLS" tabini o'qing.
`;
