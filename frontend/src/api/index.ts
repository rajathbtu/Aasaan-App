import axios, { AxiosError } from 'axios';
import { Platform } from 'react-native';
import { BASE_URL } from '../config';

// Create an Axios instance with a base URL.  The instance will be used
// throughout the app to make HTTP requests. Authenticated helpers supply
// their Authorization headers explicitly.
export const api = axios.create({
  baseURL: BASE_URL,
});

// ngrok's free tier serves an HTML "browser warning" interstitial
// (ERR_NGROK_6024) to browser requests that lack this header. The
// interstitial response carries no CORS headers, so every API call from the
// web app through the dev tunnel fails. Native apps use non-browser user
// agents and are unaffected, so the header is only needed on web.
if (Platform.OS === 'web') {
  api.defaults.headers.common['ngrok-skip-browser-warning'] = 'true';
}

type AuthExpiredHandler = (token: string) => void | Promise<void>;
const authExpiredHandlers = new Set<AuthExpiredHandler>();

export function onAuthExpired(handler: AuthExpiredHandler) {
  authExpiredHandlers.add(handler);
  return () => {
    authExpiredHandlers.delete(handler);
  };
}

/** Notify the active auth provider when an authenticated request is rejected. */
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const authorization = error.config?.headers?.get('Authorization');
    const failedToken = typeof authorization === 'string'
      ? /^Bearer\s+(.+)$/i.exec(authorization)?.[1] : undefined;

    if (error.response?.status === 401 && failedToken) {
      await Promise.allSettled(
        Array.from(authExpiredHandlers, (handler) =>
          Promise.resolve().then(() => handler(failedToken))
        )
      );
    }
    return Promise.reject(error);
  }
);

/**
 * Sends an OTP to the specified phone number.
 */
export async function sendOtp(phone: string) {
  const res = await api.post('/auth/send-otp', { phone });
  return res.data;
}

/**
 * Verifies the OTP.  If successful, returns an object containing
 * either a token/user or a flag indicating that registration is
 * required.
 */
export async function verifyOtp(phone: string, otp: number) {
  const res = await api.post('/auth/verify-otp', { phone, otp });
  return res.data;
}

/**
 * Registers a new user.  Returns the token and user data.
 */
export async function registerUser(
  phone: string,
  name: string,
  language: string,
  role: 'endUser' | 'serviceProvider' | null,
  otp: string // Added OTP parameter
) {
  const res = await api.post('/auth/register', { phone, name, language, role, otp });
  return res.data;
}

/**
 * Fetch the current user’s profile.  Requires a bearer token.
 */
export async function getProfile(token: string) {
  const res = await api.get('/users/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Update the current user’s profile.  Accepts partial updates.
 */
export async function updateProfile(
  token: string,
  updates: any
) {
  const res = await api.put('/users/me', updates, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function getProfileImageUploadAuthorization(token: string) {
  const res = await api.get('/users/me/profile-image-upload-auth', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function submitProfileImage(token: string, fileId: string) {
  const res = await api.post('/users/me/profile-image', { fileId }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function listProfileImagesForReview(token: string) {
  const res = await api.get('/moderation/profile-images', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function approveProfileImage(token: string, userId: string) {
  const res = await api.post(`/moderation/profile-images/${encodeURIComponent(userId)}/approve`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function blockProfileImage(token: string, userId: string) {
  const res = await api.post(`/moderation/profile-images/${encodeURIComponent(userId)}/block`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Create a new work request.
 */
export async function createWorkRequest(
  token: string,
  payload: { service: string; title?: string; location: any; tags: string[]; phoneConsent: boolean; force?: boolean }
) {
  const res = await api.post('/work-requests', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function analyzeWorkRequest(
  token: string,
  description: string
) {
  const res = await api.post('/work-requests/analyze', { description }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data as { serviceId: string; title: string; tags: string[] };
}

/**
 * List work requests relevant to the authenticated user.  End users see
 * their own requests and service providers see eligible requests.
 */
export async function listWorkRequests(token: string, status?: 'active' | 'closed') {
  const res = await api.get('/work-requests', {
    params: status ? { status } : undefined,
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Retrieve a single work request by ID.
 */
export async function getWorkRequest(token: string, id: string) {
  const res = await api.get(`/work-requests/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Accept a work request (service provider).
 */
export async function acceptWorkRequest(token: string, id: string) {
  const res = await api.put(`/work-requests/${id}/accept`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/** Undo the service provider's acceptance of a work request. */
export async function undoAccept(token: string, id: string) {
  const res = await api.delete(`/work-requests/${id}/accept`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Close a work request (end user).  Optionally include a rating.
 */
export async function closeWorkRequest(
  token: string,
  id: string,
  payload: { providerId?: string; stars?: number; review?: string }
) {
  const res = await api.put(`/work-requests/${id}/close`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/** Rate the end user after the selected provider's work request is closed. */
export async function rateEndUser(token: string, id: string, stars: number, review?: string) {
  const res = await api.put(`/work-requests/${id}/rate-end-user`, { stars, review }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Boost a work request by paying or using credits.
 */
export async function boostWorkRequest(
  token: string,
  requestId: string,
  useCredits?: boolean
) {
  const res = await api.post(
    '/payments/boost',
    { requestId, useCredits },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

/**
 * Subscribe to a professional plan.
 */
export async function subscribePlan(
  token: string,
  plan: 'basic' | 'pro',
  useCredits?: boolean
) {
  const res = await api.post(
    '/payments/subscribe',
    { plan, useCredits },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

/**
 * Fetch notifications for the authenticated user.
 */
export async function getNotifications(token: string, unreadOnly?: boolean) {
  const res = await api.get('/notifications', {
    params: { unread: unreadOnly ? 'true' : undefined },
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

/**
 * Mark all notifications as read.
 */
export async function markAllNotificationsRead(token: string) {
  const res = await api.put(
    '/notifications/mark-all-read',
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
}

type ServiceCatalogItem = {
  id: string;
  name: string;
  category: string;
  alias: string[];
  tags: string[];
  iconUrl?: string | null;
  color?: string;
};

/**
 * Fetch available services.
 */
export async function getServices() {
  const res = await api.get('/services');
  return res.data as {
    services: ServiceCatalogItem[];
    popularServices?: ServiceCatalogItem[];
    updatedAt: string;
  };
}

/**
 * Checks if a user is already registered based on their phone number.
 */
export async function checkUserRegistration(phone: string) {
  const res = await api.post('/auth/check-registration', { phone });
  return res.data;
}

export async function getTruecallerLoginStatus(requestId: string) {
  const res = await api.get(`/auth/truecaller/status/${encodeURIComponent(requestId)}`);
  return res.data;
}

export async function startTruecallerLogin() {
  const res = await api.post('/auth/truecaller/start');
  return res.data as { requestId: string };
}

export async function registerPushToken(token: string, pushToken: string, platform: 'android' | 'ios') {
  const res = await api.post('/users/me/push-token', { token: pushToken, platform }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}

export async function removePushToken(token: string, pushToken?: string) {
  await api.delete('/users/me/push-token', {
    data: pushToken ? { token: pushToken } : undefined,
    headers: { Authorization: `Bearer ${token}` },
  });
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationRead(token: string, id: string) {
  await api.put(`/notifications/${id}/read`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function completeOnboarding(token: string) {
  const res = await api.post('/auth/complete-onboarding', { token });
  return res.data as
    | { requiresOtp: true; phone: string }
    | { token: string; user: any };
}