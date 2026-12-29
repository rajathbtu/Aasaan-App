import type { RootNav, RootParamList } from './types';

type Profile = {
  name?: string | null;
  role?: 'endUser' | 'serviceProvider' | null;
  serviceProviderInfo?: {
    services?: string[];
    location?: { lat?: number; lng?: number } | null;
    radius?: number;
  } | null;
};

export type OnboardingRoute = 'NameDetailsUpdate' | 'RoleSelect' | 'SPSelectServices' | 'LocationSelect';
export type AuthenticatedRoute = OnboardingRoute | 'Main';

// Determines the first incomplete onboarding step for an authenticated user.
export function getNextOnboardingRoute(user: Profile | null | undefined): OnboardingRoute | null {
  if (!user) return null;

  const name = user.name?.trim() || '';
  if (!name || /^user_/i.test(name)) return 'NameDetailsUpdate';
  if (user.role !== 'endUser' && user.role !== 'serviceProvider') return 'RoleSelect';
  if (user.role !== 'serviceProvider') return null;

  const providerInfo = user.serviceProviderInfo;
  if (!Array.isArray(providerInfo?.services) || providerInfo.services.length === 0) {
    return 'SPSelectServices';
  }

  const location = providerInfo.location;
  const hasLocation = Number.isFinite(location?.lat) && Number.isFinite(location?.lng);
  const hasValidRadius = [5, 10, 15, 20].includes(providerInfo.radius ?? NaN);
  if (!hasLocation || !hasValidRadius) return 'LocationSelect';

  return null;
}

// Resolves the route that a user should see after authentication or onboarding.
export function getAuthenticatedRoute(user: Profile): AuthenticatedRoute {
  return getNextOnboardingRoute(user) ?? 'Main';
}

// Replaces the navigation stack with the user's correct authenticated destination.
export function resetToAuthenticatedRoute(
  navigation: RootNav,
  user: Profile,
  params?: RootParamList['Main'],
): void {
  const route = getAuthenticatedRoute(user);
  navigation.reset({
    index: 0,
    routes: [route === 'Main' && params ? { name: route, params } : { name: route }],
  });
}