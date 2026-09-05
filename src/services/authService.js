/**
 * Auth Service - simulates authentication, session storage, and role management.
 */

const AUTH_STORAGE_KEY = 'edupay_auth_session';

export const authService = {
  login: async (email, password, role = 'student') => {
    // Simulated network delay
    await new Promise((res) => setTimeout(res, 450));

    if (!email || !password) {
      throw new Error('Please provide both email and password.');
    }

    if (role === 'admin') {
      const user = {
        id: 'ADM001',
        name: 'Dr. Rajeshwar Kulkarni',
        email: email || 'finance.controller@apexuniv.edu',
        role: 'admin',
        title: 'Dean of Finance & Registrar',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80'
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return user;
    } else {
      // Default to Aarav Sharma student or matching student
      const user = {
        id: 'STU1001',
        rollNo: 'CS2024001',
        name: 'Aarav Sharma',
        email: email || 'aarav.sharma@apexuniv.edu',
        role: 'student',
        course: 'Computer Science & Engineering',
        semester: 6,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return user;
    }
  },

  getCurrentUser: () => {
    try {
      const stored = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse auth token', e);
    }
    // Default demo session for immediate exploration
    return {
      id: 'STU1001',
      rollNo: 'CS2024001',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@apexuniv.edu',
      role: 'student',
      course: 'Computer Science & Engineering',
      semester: 6,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
    };
  },

  switchRole: (role) => {
    if (role === 'admin') {
      const user = {
        id: 'ADM001',
        name: 'Dr. Rajeshwar Kulkarni',
        email: 'finance.controller@apexuniv.edu',
        role: 'admin',
        title: 'Dean of Finance & Registrar',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80'
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return user;
    } else {
      const user = {
        id: 'STU1001',
        rollNo: 'CS2024001',
        name: 'Aarav Sharma',
        email: 'aarav.sharma@apexuniv.edu',
        role: 'student',
        course: 'Computer Science & Engineering',
        semester: 6,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return user;
    }
  },

  logout: async () => {
    await new Promise((res) => setTimeout(res, 200));
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    return true;
  }
};
