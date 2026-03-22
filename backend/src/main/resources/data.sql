-- Insert Default Admin User
-- Password: admin123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('admin', 'admin@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'ADMIN', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert Test Student User
-- Password: student123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('student1', 'student@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'STUDENT', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert Test Teacher User
-- Password: teacher123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('teacher1', 'teacher@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'TEACHER', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert Test Parent User
-- Password: parent123 (BCrypt hashed: $2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6)
INSERT INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
VALUES ('parent1', 'parent@test.com', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'PARENT', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
