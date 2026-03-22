/**
 * Authentication Service - Handles all auth-related API calls
 */
class AuthService {
    constructor(apiClient) {
        this.api = apiClient;
    }

    /**
     * Register new user
     */
    async register(userData) {
        try {
            const response = await this.api.post('/auth/register', {
                username: userData.username,
                email: userData.email,
                password: userData.password,
                role: userData.role
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message,
                    user: response.user
                };
            } else {
                throw new Error(response.message || 'Registration failed');
            }
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Login user
     */
    async login(email, password, role) {
        console.log(`[AuthService] Login attempt: ${email}, role: ${role}`);
        
        try {
            const response = await this.api.post('/auth/login', {
                email,
                password,
                role
            });

            console.log(`[AuthService] Login response:`, response);

            if (response.success && response.token) {
                console.log(`[AuthService] Login successful, storing token`);
                
                // Store token
                this.api.setToken(response.token);

                // Store user info
                localStorage.setItem('user', JSON.stringify(response.user));
                localStorage.setItem('userRole', response.user.role);

                console.log(`[AuthService] Token stored, user:`, response.user);

                return {
                    success: true,
                    message: 'Login successful',
                    user: response.user,
                    token: response.token
                };
            } else {
                console.error(`[AuthService] Login failed: ${response.message}`);
                throw new Error(response.message || 'Login failed');
            }
        } catch (error) {
            console.error(`[AuthService] Login error:`, error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            await this.api.post('/auth/logout', {});
            
            // Clear local storage
            this.api.clearToken();
            localStorage.removeItem('user');
            localStorage.removeItem('userRole');

            return {
                success: true,
                message: 'Logged out successfully'
            };
        } catch (error) {
            // Clear even if API call fails
            this.api.clearToken();
            localStorage.removeItem('user');
            localStorage.removeItem('userRole');

            return {
                success: true,
                message: 'Logged out'
            };
        }
    }

    /**
     * Get current user profile
     */
    async getProfile() {
        try {
            const response = await this.api.get('/auth/profile');
            return {
                success: true,
                user: response
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }

    /**
     * Get stored user info
     */
    getStoredUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    /**
     * Get user role
     */
    getUserRole() {
        return localStorage.getItem('userRole');
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.api.isAuthenticated();
    }
}

// Export singleton instance
const authService = new AuthService(apiClient);
