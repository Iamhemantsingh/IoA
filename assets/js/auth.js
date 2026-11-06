/**
 * Centralized Authentication & Session Manager
 * Institute of Archaeology, Pt. Deendayal Upadhyaya Campus, ASI
 * 
 * Client-side role-based authentication compatible with static Netlify hosting.
 */
(function() {
  const STORAGE_KEY_USERS = 'ioa_users_db';
  const STORAGE_KEY_SESSION = 'ioa_active_session';
  const SALT = 'ioa_salt_2026';

  const DEFAULT_ADMIN = {
    userId: 'admin.ioa',
    name: 'Primary Administrator',
    role: 'main_admin',
    createdAt: '2026-01-01T00:00:00.000Z',
    createdBy: 'system'
  };

  // Simple string hash fallback if crypto.subtle is unavailable
  async function computeHash(text) {
    if (window.crypto && window.crypto.subtle) {
      try {
        const encoder = new TextEncoder();
        const data = encoder.encode(text + SALT);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        console.warn('SubtleCrypto error, falling back:', e);
      }
    }
    // Fallback hash
    let hash = 0;
    const str = text + SALT;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return 'fb_' + Math.abs(hash).toString(16) + '_ioa2026';
  }

  const IoAAuth = {
    /**
     * Initialize user database seeded with default administrator
     */
    init: async function() {
      let users = this.getUsers();
      let adminExists = users.some(u => u.userId.toLowerCase() === DEFAULT_ADMIN.userId.toLowerCase());
      
      if (!adminExists) {
        const adminHash = await computeHash('IoA@Admin2026');
        const defaultAdminUser = {
          ...DEFAULT_ADMIN,
          passwordHash: adminHash
        };
        users.unshift(defaultAdminUser);
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      }
      return true;
    },

    /**
     * Get all users registered in localStorage
     */
    getUsers: function() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_USERS);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        console.error('Error reading users DB:', e);
        return [];
      }
    },

    /**
     * Get currently active session user or null
     */
    getCurrentUser: function() {
      try {
        const sessionRaw = sessionStorage.getItem(STORAGE_KEY_SESSION) || localStorage.getItem(STORAGE_KEY_SESSION);
        return sessionRaw ? JSON.parse(sessionRaw) : null;
      } catch (e) {
        return null;
      }
    },

    /**
     * Check if a session is currently active
     */
    isLoggedIn: function() {
      return this.getCurrentUser() !== null;
    },

    /**
     * Check if current user has specific role
     */
    hasRole: function(role) {
      const user = this.getCurrentUser();
      if (!user) return false;
      if (Array.isArray(role)) return role.includes(user.role);
      return user.role === role;
    },

    /**
     * Log in user with User ID and Password
     */
    login: async function(userId, password, rememberMe = true) {
      if (!userId || !password) {
        return { success: false, error: 'User ID and Password are required.' };
      }

      await this.init();
      const users = this.getUsers();
      const cleanId = userId.trim().toLowerCase();
      const user = users.find(u => u.userId.toLowerCase() === cleanId);

      if (!user) {
        return { success: false, error: 'Invalid User ID or Password.' };
      }

      const inputHash = await computeHash(password);
      if (user.passwordHash !== inputHash) {
        return { success: false, error: 'Invalid User ID or Password.' };
      }

      const sessionData = {
        userId: user.userId,
        name: user.name,
        role: user.role,
        loginTime: new Date().toISOString()
      };

      if (rememberMe) {
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(sessionData));
      }
      sessionStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(sessionData));

      return { success: true, user: sessionData };
    },

    /**
     * Log out current user
     */
    logout: function() {
      localStorage.removeItem(STORAGE_KEY_SESSION);
      sessionStorage.removeItem(STORAGE_KEY_SESSION);
    },

    /**
     * Create a new user (admin privilege)
     */
    createUser: async function(fullName, userId, password, role) {
      const currentUser = this.getCurrentUser();
      if (!currentUser || (currentUser.role !== 'main_admin' && currentUser.role !== 'administrative')) {
        return { success: false, error: 'Unauthorized: Administrator privileges required.' };
      }

      const cleanName = (fullName || '').trim();
      const cleanId = (userId || '').trim().toLowerCase();
      const cleanRole = (role || '').trim();

      if (!cleanName || !cleanId || !password || !cleanRole) {
        return { success: false, error: 'All fields are mandatory.' };
      }

      if (!['academic', 'administrative'].includes(cleanRole)) {
        return { success: false, error: 'Role must be either Academic or Administrative.' };
      }

      if (password.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long.' };
      }

      const users = this.getUsers();
      if (users.some(u => u.userId.toLowerCase() === cleanId)) {
        return { success: false, error: 'User ID already exists. Please choose a different User ID.' };
      }

      const passwordHash = await computeHash(password);
      const newUser = {
        userId: cleanId,
        name: cleanName,
        passwordHash: passwordHash,
        role: cleanRole,
        createdAt: new Date().toISOString(),
        createdBy: currentUser.userId
      };

      users.push(newUser);
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      return { success: true, user: newUser };
    },

    /**
     * Delete user by ID (cannot delete primary administrator)
     */
    deleteUser: function(userId) {
      const currentUser = this.getCurrentUser();
      if (!currentUser || currentUser.role !== 'main_admin') {
        return { success: false, error: 'Unauthorized: Only Primary Administrator can delete users.' };
      }

      const cleanId = (userId || '').trim().toLowerCase();
      if (cleanId === DEFAULT_ADMIN.userId.toLowerCase()) {
        return { success: false, error: 'The Primary Administrator account cannot be deleted.' };
      }

      let users = this.getUsers();
      const initialLen = users.length;
      users = users.filter(u => u.userId.toLowerCase() !== cleanId);

      if (users.length === initialLen) {
        return { success: false, error: 'User not found.' };
      }

      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      return { success: true };
    },

    /**
     * Reset password for a user
     */
    resetPassword: async function(userId, newPassword) {
      const currentUser = this.getCurrentUser();
      if (!currentUser || currentUser.role !== 'main_admin') {
        return { success: false, error: 'Unauthorized: Only Primary Administrator can reset passwords.' };
      }

      if (!newPassword || newPassword.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters.' };
      }

      const cleanId = (userId || '').trim().toLowerCase();
      const users = this.getUsers();
      const user = users.find(u => u.userId.toLowerCase() === cleanId);

      if (!user) {
        return { success: false, error: 'User not found.' };
      }

      user.passwordHash = await computeHash(newPassword);
      user.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      return { success: true };
    },

    /**
     * Generate secure random password
     */
    generatePassword: function(length = 10) {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    },

    /**
     * Route protection helper
     */
    requireRole: function(allowedRoles, redirectUrl = '/login.html') {
      const user = this.getCurrentUser();
      if (!user) {
        window.location.href = redirectUrl;
        return false;
      }
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
      if (!roles.includes(user.role)) {
        window.location.href = redirectUrl;
        return false;
      }
      return true;
    },

    /**
     * Export users database to JSON
     */
    exportUsers: function() {
      return JSON.stringify(this.getUsers(), null, 2);
    },

    /**
     * Import users database from JSON
     */
    importUsers: function(jsonString) {
      try {
        const parsed = JSON.parse(jsonString);
        if (Array.isArray(parsed)) {
          localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(parsed));
          return { success: true, count: parsed.length };
        }
        return { success: false, error: 'Invalid JSON format. Expected an array of users.' };
      } catch (e) {
        return { success: false, error: 'Malformed JSON: ' + e.message };
      }
    }
  };

  // Expose to window
  window.IoAAuth = IoAAuth;

  // Auto initialize on script load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => IoAAuth.init());
  } else {
    IoAAuth.init();
  }
})();
