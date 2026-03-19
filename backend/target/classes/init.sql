-- Initialize admin user with approval
UPDATE users SET is_approved = true WHERE username = 'admin' AND role = 'ADMIN';
