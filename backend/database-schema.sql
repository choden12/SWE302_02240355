-- ============================================
-- STUDENT MANAGEMENT SYSTEM - DATABASE SCHEMA
-- ============================================

-- 1. STUDENTS TABLE
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(8) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. MODULES TABLE
CREATE TABLE IF NOT EXISTS modules (
    module_code VARCHAR(10) PRIMARY KEY,
    module_title VARCHAR(100) NOT NULL,
    credits INTEGER DEFAULT 3
);

-- 3. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(8) REFERENCES students(student_id) ON DELETE CASCADE,
    payment_method VARCHAR(20) NOT NULL,
    transaction_number VARCHAR(13) NOT NULL,
    screenshot_path VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_status CHECK (status IN ('pending', 'verified', 'rejected'))
);

-- 4. DRUG_TESTS TABLE
CREATE TABLE IF NOT EXISTS drug_tests (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(8) REFERENCES students(student_id) ON DELETE CASCADE,
    report_name VARCHAR(100) NOT NULL,
    report_path VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending',
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_status CHECK (status IN ('pending', 'verified', 'rejected'))
);

-- 5. REGISTRATION_PERIODS TABLE
CREATE TABLE IF NOT EXISTS registration_periods (
    id SERIAL PRIMARY KEY,
    semester VARCHAR(20) NOT NULL,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. REGISTRATIONS TABLE
CREATE TABLE IF NOT EXISTS registrations (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(8) REFERENCES students(student_id) ON DELETE CASCADE,
    module_code VARCHAR(10) REFERENCES modules(module_code) ON DELETE CASCADE,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, module_code)
);

-- 7. RESULTS TABLE
CREATE TABLE IF NOT EXISTS results (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(8) REFERENCES students(student_id) ON DELETE CASCADE,
    module_code VARCHAR(10) REFERENCES modules(module_code) ON DELETE CASCADE,
    grade VARCHAR(2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, module_code),
    CONSTRAINT valid_grade CHECK (grade IN ('A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'))
);

-- 8. PAYMENT_RECEIPTS TABLE
CREATE TABLE IF NOT EXISTS payment_receipts (
    id SERIAL PRIMARY KEY,
    payment_id INTEGER REFERENCES payments(id) ON DELETE CASCADE,
    student_id VARCHAR(8) REFERENCES students(student_id) ON DELETE CASCADE,
    receipt_number VARCHAR(50) UNIQUE NOT NULL,
    receipt_path VARCHAR(255),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default modules
INSERT INTO modules (module_code, module_title, credits) VALUES
    ('SWE302', 'Software Testing & Quality Assurance', 3),
    ('WEB303', 'Microservices & Serverless Applications', 3),
    ('Mat205', 'Statistics and Probability', 3)
ON CONFLICT (module_code) DO NOTHING;

-- Insert default registration period
INSERT INTO registration_periods (semester, start_date, end_date, is_active) VALUES
    ('Spring 2026', NOW() - INTERVAL '30 days', NOW() + INTERVAL '30 days', TRUE)
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_student_id ON students(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_student_id ON payments(student_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_registrations_student_id ON registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_results_student_id ON results(student_id);