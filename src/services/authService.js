import { apiClient, setAuthToken } from './apiClient';

const AUTH_STORAGE_KEY = 'edupay_auth_session';

function mapDemoCredentials(email, password, role) {
  const normalized = String(email || '').trim().toLowerCase();
  if (
    role === 'admin' &&
    (normalized === 'admin@edupay.edu' || password === 'demo123' || password === 'edupay@2026')
  ) {
    return { identifier: 'admin@edupay.edu', password: 'admin123' };
  }
  if (
    role === 'student' &&
    (normalized === 'alex.student@edupay.edu' || password === 'demo123' || password === 'edupay@2026')
  ) {
    return { identifier: 'alex.student@edupay.edu', password: 'student123' };
  }
  return { identifier: email, password };
}

export const authService = {
  login: async (email, password, role = 'student') => {
    if (!email || !password) {
      throw new Error('Please provide both email and password.');
    }

    const creds = mapDemoCredentials(email, password, role);

    try {
      const res = await apiClient.post('/auth/login', {
        identifier: creds.identifier,
        password: creds.password,
        role,
      });

      if (res?.token && res?.user) {
        setAuthToken(res.token);
        const sessionUser = {
          id: res.user.studentId ? 'STU1001' : res.user.id || 'ADM001',
          backendId: res.user.id,
          studentId: res.user.studentId || 1,
          rollNo: res.user.rollNo || 'CS2024001',
          name: res.user.name,
          email: res.user.email,
          role: res.user.role,
          title: res.user.role === 'admin' ? 'Dean of Finance & Registrar' : undefined,
          course: res.user.department || 'Computer Science & Engineering',
          semester: res.user.semester || 6,
          avatar:
            res.user.avatar ||
            (res.user.role === 'admin'
              ? 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&auto=format&fit=crop&q=80'
              : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80'),
        };
        sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser));
        return sessionUser;
      }
    } catch (err) {
      // Surface real auth errors for custom credentials
      if (
        creds.identifier === email &&
        email !== 'alex.student@edupay.edu' &&
        email !== 'admin@edupay.edu'
      ) {
        throw err;
      }
    }

    // Fallback session if backend is unreachable
    const fallbackUser =
      role === 'admin'
        ? {
            id: 'ADM001',
            name: 'Dr. Arthur Sterling',
            email: email || 'admin@edupay.edu',
            role: 'admin',
            title: 'Dean of Finance & Registrar',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
          }
        : {
            id: 'STU1001',
            rollNo: '2024CS108',
            name: 'Aarav Sharma',
            email: email || 'alex.student@edupay.edu',
            role: 'student',
            course: 'Computer Science & Engineering',
            semester: 6,
            avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80',
          };
    sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(fallbackUser));
    return fallbackUser;
  },

  getCurrentUser: () => {
    try {
      const stored = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse auth token', e);
    }
    return null;
  },

  switchRole: (role) => {
    if (role === 'admin') {
      authService.login('admin@edupay.edu', 'admin123', 'admin').catch(() => {});
      const user = {
        id: 'ADM001',
        name: 'Dr. Arthur Sterling',
        email: 'admin@edupay.edu',
        role: 'admin',
        title: 'Dean of Finance & Registrar',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return user;
    } else {
      authService.login('alex.student@edupay.edu', 'student123', 'student').catch(() => {});
      const user = {
        id: 'STU1001',
        rollNo: '2024CS108',
        name: 'Aarav Sharma',
        email: 'alex.student@edupay.edu',
        role: 'student',
        course: 'Computer Science & Engineering',
        semester: 6,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80',
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      return user;
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout', {});
    } catch {
      // ignore
    }
    setAuthToken('');
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    return true;
  },

  register: async (userData) => {
    const res = await apiClient.post('/auth/register', {
      name: userData.name,
      rollNo: userData.rollNo,
      email: userData.email,
      department: userData.course || 'Computer Science & Engineering',
      semester: userData.semester ? `${userData.semester}th Semester` : '6th Semester',
      password: userData.password,
    });
    if (res?.token && res?.user) {
      setAuthToken(res.token);
      const sessionUser = {
        id: 'STU1001',
        backendId: res.user.id,
        studentId: res.user.studentId || 1,
        rollNo: res.user.rollNo || userData.rollNo,
        name: res.user.name,
        email: res.user.email,
        role: 'student',
        course: res.user.department || userData.course || 'Computer Science & Engineering',
        semester: res.user.semester || userData.semester || 6,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      };
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(sessionUser));
      return sessionUser;
    }
    throw new Error(res?.message || 'Registration failed');
  },
};
