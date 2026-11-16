import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getProfile, updateProfile, registerPushToken, removePushToken } from '../api';
import { getPushToken } from '../services/pushNotifications';
import { AuthStackNavigationProp } from '../../App';

/** AsyncStorage keys for the persisted session — keep the pair in lockstep. */
const TOKEN_KEY = 'aasaanly_token';
const USER_KEY = 'aasaanly_user';

interface User {
  id: string;
  name: string;
  phoneNumber?: string;
  phone?: string;
  language: string;
  role: 'endUser' | 'serviceProvider';
  serviceProviderInfo?: {
    services?: string[];
    location?: any;
    radius?: number;
    workSinceYear?: number | null;
    birthYear?: number | null;
    gender?: 'male' | 'female' | 'transgender' | null;
    bio?: string | null;
  } | null;
  userRating?: { average: number | null; count: number } | null;
  creditPoints: number;
  plan: 'free' | 'basic' | 'pro';
  picUrl?: string | null;
  picAssetId?: string | null;
  picModeration?: 'under_review' | 'approved' | 'blocked';
  isModerator?: boolean;
  aadhaarVerified?: boolean;
}

type UpdatePayload = Omit<Partial<User>, 'picUrl' | 'picAssetId' | 'picModeration' | 'isModerator'> & {
  services?: string[];
  location?: { name: string; lat: number; lng: number; placeId?: string } | null;
  radius?: number;
  workSinceYear?: number | null;
  birthYear?: number | null;
  gender?: 'male' | 'female' | 'transgender' | null;
  bio?: string | null;
  plan?: 'free' | 'basic' | 'pro';
  role?: 'endUser' | 'serviceProvider';
  language?: string;
};

interface AuthContextProps {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updates: UpdatePayload) => Promise<void>;
  setLanguage: (lang: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

const authStorage = {
  getItem: (key: string) => Platform.OS === 'web'
    ? AsyncStorage.getItem(key)
    : SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => Platform.OS === 'web'
    ? AsyncStorage.setItem(key, value)
    : SecureStore.setItemAsync(key, value),
  deleteItem: (key: string) => Platform.OS === 'web'
    ? AsyncStorage.removeItem(key)
    : SecureStore.deleteItemAsync(key),
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // const navigation = useNavigation<AuthStackNavigationProp>();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const authVersion = useRef(0);

  // Attempt to load token/user from secure storage on mount
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await authStorage.getItem(TOKEN_KEY);
        const storedUser = await authStorage.getItem(USER_KEY);
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!token || !user) return;

    void getPushToken().then((pushToken) => {
      if (!pushToken) {
        return undefined;
      }
      return registerPushToken(token, pushToken.token, pushToken.platform);
    }).catch((error) => console.warn('Push notification registration failed:', error));
  }, [token, user?.id]);

  const login = async (tok: string, usr: User, navigation?: AuthStackNavigationProp) => {
    authVersion.current += 1;
    setToken(tok);
    setUser(usr);
    await authStorage.setItem(TOKEN_KEY, tok);
    await authStorage.setItem(USER_KEY, JSON.stringify(usr));

    // Redirect to role selection page if role is null
    if (!usr.role && navigation) {
      navigation.navigate('RoleSelect');
    }
  };

  const logout = async () => {
    const currentToken = token;
    authVersion.current += 1;
    if (currentToken) {
      try {
        await removePushToken(currentToken);
      } catch (error) {
        console.warn('Push notification cleanup failed:', error);
      }
    }
    setToken(null);
    setUser(null);
    await authStorage.deleteItem(TOKEN_KEY);
    await authStorage.deleteItem(USER_KEY);
  };

  const refreshUser = async () => {
    if (!token) return;
    const requestVersion = authVersion.current;
    const requestToken = token;
    try {
      let updated: any;
      updated = await getProfile(requestToken);
      if (requestVersion !== authVersion.current) return;
      setUser(updated);
      await authStorage.setItem(USER_KEY, JSON.stringify(updated));
    } catch (err) {
      throw err;
    }
  };

  const updateUser = async (updates: UpdatePayload) => {
    if (!token || !user) return;
    try {
      let updated: any;
      updated = await updateProfile(token, updates as any);
      setUser(updated);
      await authStorage.setItem(USER_KEY, JSON.stringify(updated));
    } catch (err) {
      throw err;
    }
  };

  const setLanguage = async (lang: string) => {
    if (!user) return;
    // optimistic local update
    const next = { ...user, language: lang } as User;
    setUser(next);
    await authStorage.setItem(USER_KEY, JSON.stringify(next));
    // persist to backend when token is present
    if (token) {
      try {
        await updateUser({ language: lang });
      } catch (e) {
        // ignore errors for now; user can retry later
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshUser, updateUser, setLanguage }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};