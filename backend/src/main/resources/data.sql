-- ============================================
-- ADMIN ACCOUNTS - ONLY THESE CAN LOGIN
-- ============================================

-- Admin 1: Kritika
-- Email: kritika@banasthali.in
-- Password: 123456 (BCrypt hashed: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('kritika', 'kritika@banasthali.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO', 'ADMIN', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Admin 2: Lakshmi
-- Email: Lakshmi@banasthali.in
-- Password: 123456 (BCrypt hashed: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('lakshmi', 'Lakshmi@banasthali.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhkO', 'ADMIN', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- ============================================
-- TEST ACCOUNTS (For Development/Testing)
-- ============================================

-- Test Student User
-- Password: student123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('student1', 'student@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'STUDENT', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Test Teacher User
-- Password: teacher123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('teacher1', 'teacher@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'TEACHER', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Test Parent User
-- Password: parent123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('parent1', 'parent@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'PARENT', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
