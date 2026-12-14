import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';
import { apiRequest } from '../lib/api.js';
import {
  isFirebasePushConfigured,
  requestAndGetFcmToken,
  revokeFcmToken
} from '../lib/firebase.js';
import { createAdminSocket } from '../lib/socket.js';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [unreadEnquiries, setUnreadEnquiries] = useState(0);
  const [socketConnected, setSocketConnected] = useState(false);
  const [pushToken, setPushToken] = useState(() =>
    typeof localStorage !== 'undefined' ? localStorage.getItem('cv_fcm_token') || '' : ''
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, description = '', tone = 'info', actionLabel = '', onAction = null, duration = 4500 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, description, tone, actionLabel, onAction }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/api/admin/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await apiRequest('/api/admin/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const data = await apiRequest('/api/admin/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword }
    });
    setUser(data.user);
    return data.user;
  }, []);

  // Load initial unread summary & attach Socket.IO real-time enquiry listener
  useEffect(() => {
    if (!user) {
      setSocketConnected(false);
      return undefined;
    }

    apiRequest('/api/admin/notifications/summary')
      .then((d) => setUnreadEnquiries(d.unreadEnquiries || 0))
      .catch(() => {});

    const socket = createAdminSocket();

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('enquiry:new', (payload) => {
      if (typeof payload?.unreadCount === 'number') {
        setUnreadEnquiries(payload.unreadCount);
      } else {
        setUnreadEnquiries((c) => c + 1);
      }
      queryClient.invalidateQueries({ queryKey: ['admin', 'enquiries'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      addToast({
        tone: 'accent',
        title: `New Enquiry: ${payload?.enquiry?.name || 'Studio Desk'}`,
        description: payload?.enquiry?.projectType || 'Check Enquiries inbox',
        duration: 7000
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user, queryClient, addToast]);

  const enablePushNotifications = useCallback(async () => {
    if (!isFirebasePushConfigured()) {
      addToast({
        tone: 'error',
        title: 'Firebase config missing',
        description: 'Set VITE_FIREBASE_* variables in client/.env to enable push notifications.'
      });
      return false;
    }
    try {
      const token = await requestAndGetFcmToken();
      if (!token) {
        addToast({
          tone: 'error',
          title: 'Permission denied or unsupported',
          description: 'Allow browser notifications to receive push alerts.'
        });
        return false;
      }
      await apiRequest('/api/admin/notifications/register-token', {
        method: 'POST',
        body: { token }
      });
      localStorage.setItem('cv_fcm_token', token);
      setPushToken(token);
      addToast({
        tone: 'accent',
        title: 'Push notifications enabled',
        description: 'This browser will receive Firebase alerts for new enquiries.'
      });
      return true;
    } catch (err) {
      addToast({
        tone: 'error',
        title: 'Push setup failed',
        description: err.message
      });
      return false;
    }
  }, [addToast]);

  const disablePushNotifications = useCallback(async () => {
    try {
      if (pushToken) {
        await apiRequest('/api/admin/notifications/register-token', {
          method: 'DELETE',
          body: { token: pushToken }
        }).catch(() => {});
      }
      await revokeFcmToken().catch(() => {});
      localStorage.removeItem('cv_fcm_token');
      setPushToken('');
      addToast({ title: 'Push notifications disabled' });
    } catch (err) {
      addToast({ tone: 'error', title: err.message });
    }
  }, [pushToken, addToast]);

  const value = useMemo(
    () => ({
      user,
      authLoading,
      login,
      logout,
      changePassword,
      refreshAuth,
      toasts,
      addToast,
      dismissToast,
      unreadEnquiries,
      setUnreadEnquiries,
      socketConnected,
      pushConfigured: isFirebasePushConfigured(),
      pushEnabled: Boolean(pushToken),
      enablePushNotifications,
      disablePushNotifications
    }),
    [
      user,
      authLoading,
      login,
      logout,
      changePassword,
      refreshAuth,
      toasts,
      addToast,
      dismissToast,
      unreadEnquiries,
      socketConnected,
      pushToken,
      enablePushNotifications,
      disablePushNotifications
    ]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
