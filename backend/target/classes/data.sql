-- Insert Default Admin User
-- Password: admin123 (BCrypt hashed)
MERGE INTO users (username, email, password, role, is_approved, is_active, created_at, updated_at)
KEY (username)
VALUES ('admin', 'admin@banasthali.edu', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'ADMIN', true, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
