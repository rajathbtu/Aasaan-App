import React, { useEffect, useRef } from 'react';
import 'react-native-get-random-values'; 
import { createNavigationContainerRef, DarkTheme, DefaultTheme, NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { View, ActivityIndicator, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { locationManager } from './src/services/LocationManager';
import { NotificationCountProvider, useNotificationCount } from './src/contexts/NotificationCountContext';
import { ToastProvider } from './src/contexts/ToastContext';
import { markNotificationRead } from './src/api';
import { radius } from './src/theme';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import * as Notifications from 'expo-notifications';

// Import screens
import LaunchScreen from './src/screens/LaunchScreen';
import LanguageSelectionScreen from './src/screens/LanguageSelectionScreen';
import MobileInputScreen from './src/screens/MobileInputScreen';
import OTPVerificationScreen from './src/screens/OTPVerificationScreen';
import NameDetailsUpdateScreen from './src/screens/NameDetailsUpdateScreen';
import RoleSelectScreen from './src/screens/RoleSelectScreen';
import WorkRequestSelectServiceScreen from './src/screens/WorkRequestSelectServiceScreen';
import WorkRequestSelectTagsScreen from './src/screens/WorkRequestSelectTagsScreen';
import WorkRequestCreatedScreen from './src/screens/WorkRequestCreatedScreen';
import BoostRequestScreen from './src/screens/BoostRequestScreen';
import WorkRequestDetailsScreen from './src/screens/WorkRequestDetailsScreen';
import WorkRequestsScreen from './src/screens/WorkRequestsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ProfileImageModerationScreen from './src/screens/ProfileImageModerationScreen';
import SandboxAadhaarOfflineEkycScreen from './src/screens/kyc/sandbox/AadhaarOfflineEkycScreen';
import SPSelectServicesScreen from './src/screens/SPSelectServicesScreen';
import SPOnboardSimpleScreen from './src/screens/SPOnboardSimpleScreen';
import LocationSelectScreen from './src/screens/LocationSelectScreen';
import SPWorkRequestsScreen from './src/screens/SPWorkRequestsScreen';
import { getNotificationRoute, NotificationUserRole } from './src/navigation/notificationRoutes';
import { linking, documentTitle} from './src/navigation/linking';
import ProfileAvatar from './src/components/ProfileAvatar';
import { getAuthenticatedRoute, getNextOnboardingRoute, resetToAuthenticatedRoute } from './src/navigation/authRoutes';
import type { AuthParamList, TabParamList, RootNav, RootParamList, } from './src/navigation/types';

const customFonts = { 
  ...Ionicons.font, // this is required for Ionicons to work properly
  // @todo remove unrequired fonts from below to cleanup space and reduce app size
  'Google Sans': require('./assets/fonts/Google_Sans/GoogleSans-VariableFont_GRAD,opsz,wght.ttf'),
  'Google Sans Flex': require('./assets/fonts/Google_Sans_Flex/GoogleSansFlex-VariableFont_GRAD,ROND,opsz,slnt,wdth,wght.ttf'),
  'Google Sans Flex-Bold': require('./assets/fonts/Google_Sans_Flex/static/GoogleSansFlex_24pt-Bold.ttf'),
  'Google Sans Flex-SemiBold': require('./assets/fonts/Google_Sans_Flex/static/GoogleSansFlex_24pt-SemiBold.ttf'),
  'Google Sans Flex-Regular': require('./assets/fonts/Google_Sans_Flex/static/GoogleSansFlex_24pt-Regular.ttf'),
  'Inter': require('./assets/fonts/Inter/Inter-VariableFont_opsz,wght.ttf'),
  'Inter-Bold': require('./assets/fonts/Inter/static/Inter_24pt-Bold.ttf'),
  'Inter-SemiBold': require('./assets/fonts/Inter/static/Inter_24pt-SemiBold.ttf'),
  'Noto Sans': require('./assets/fonts/Noto_Sans/NotoSans-VariableFont_wdth,wght.ttf'),
  'Noto Sans Devanagari': require('./assets/fonts/Noto_Sans_Devanagari/NotoSansDevanagari-VariableFont_wdth,wght.ttf'),
  'Public Sans': require('./assets/fonts/Public_Sans/PublicSans-VariableFont_wght.ttf'),
  'Public Sans-Bold': require('./assets/fonts/Public_Sans/static/PublicSans-Bold.ttf'),
  'Public Sans-SemiBold': require('./assets/fonts/Public_Sans/static/PublicSans-SemiBold.ttf'),
  'Quicksand': require('./assets/fonts/Quicksand/Quicksand-VariableFont_wght.ttf'),
  'Quicksand-Bold': require('./assets/fonts/Quicksand/static/Quicksand-Bold.ttf'),
  'Work Sans': require('./assets/fonts/Work_Sans/WorkSans-VariableFont_wght.ttf'),
};

// Define stack navigators
const RootStack = createNativeStackNavigator<RootParamList>();
const AuthStack = createNativeStackNavigator<AuthParamList>();
const Tab = createBottomTabNavigator<TabParamList>();
const navigationRef = createNavigationContainerRef<RootParamList>();
const pendingNotification = { value: null as { type: string; requestId: string } | null };

function navigateToNotificationTarget(role: NotificationUserRole, notificationType: string, requestId: string): boolean {
  const target = getNotificationRoute(role, notificationType, requestId);
  if (!target) return true;

  switch (target.screen) {
    case 'Main':
      navigationRef.current?.navigate('Main', target.params);
      return true;
    case 'WorkRequestDetails':
      navigationRef.current?.navigate('WorkRequestDetails', target.params);
      return true;
    default:
      const exhaustiveCheck: never = target;
      return false;
  }
}

function NotificationHandler({ navigationReady }: { navigationReady: boolean }) {
  const { user, token } = useAuth();
  const { refresh: refreshUnreadCount } = useNotificationCount();
  const responseListener = useRef<Notifications.EventSubscription | null>(null);
  const navigationReadyRef = useRef(navigationReady);

  navigationReadyRef.current = navigationReady;

  useEffect(() => {
    void locationManager.initialize();
    const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data;
      const requestId = data?.requestId;
      const type = data?.type;
      // Opening a push from the system tray counts as seeing it: mark the
      // underlying notification read and schedule a low-priority badge refresh.
      const notificationId = data?.notificationId;
      if (typeof notificationId === 'string' && token) {
        void markNotificationRead(token, notificationId)
          .then(() => refreshUnreadCount())
          .catch(() => {});
      }
      if (typeof requestId !== 'string' || typeof type !== 'string') return;
      if (!user?.role || !navigationReadyRef.current || !navigationRef.current?.isReady()) {
        pendingNotification.value = { type, requestId };
        return;
      }
      navigateToNotificationTarget(user.role, type, requestId);
      pendingNotification.value = null;
    };

    responseListener.current = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
    // getLastNotificationResponseAsync is not implemented on web (throws
    // UnavailabilityError); it is only needed to pick up cold-start push taps
    // on native platforms.
    if (Platform.OS !== 'web') {
      void Notifications.getLastNotificationResponseAsync().then((response) => {
        if (response) handleNotificationResponse(response);
      });
    }
    return () => responseListener.current?.remove();
  }, [user?.role, token, refreshUnreadCount]);

  useEffect(() => {
    const pending = pendingNotification.value;
    if (!pending || !user?.role || !navigationReady || !navigationRef.current?.isReady()) return;
    if (navigateToNotificationTarget(user.role, pending.type, pending.requestId)) {
      pendingNotification.value = null;
    }
  }, [user?.role, navigationReady]);

  return null;
}

// Splash/launch screen wrapper.  We show a spinner while the auth context
// finishes loading the current user from secure storage.
function RootNavigator() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  const wasAuthenticated = useRef(false);

  // On logout, stale onboarding routes (e.g. SPSelectServices) can survive the
  // conditional screen swap.  Reset the root stack to the auth flow so the
  // user lands on the launch screen.
  useEffect(() => {
    if (wasAuthenticated.current && !user) {
      navigationRef.current?.reset({ index: 0, routes: [{ name: 'Auth' }] });
    }
    wasAuthenticated.current = !!user;
  }, [user]);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return (
    <RootStack.Navigator
      key={user ? 'authenticated' : 'unauthenticated'}
      initialRouteName={user ? getAuthenticatedRoute(user) : 'Auth'}
      screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          {/* Register the destination and onboarding routes together so profile completion can start at any step. */}
          {user.role === 'serviceProvider' || user.role === 'endUser' ? (
            <RootStack.Screen name="Main" component={MainTabsEntry} />
          ) : null}
          <RootStack.Screen name="RoleSelect" component={RoleSelectScreen} />
          <RootStack.Screen name="SPSelectServices" component={SPSelectServicesScreen} />
          <RootStack.Screen name="SPOnboardSimple" component={SPOnboardSimpleScreen} />
          <RootStack.Screen name="LocationSelect" component={LocationSelectScreen} />
          <RootStack.Screen name="NameDetailsUpdate" component={NameDetailsUpdateScreen} />
          <RootStack.Screen name="WorkRequestAddDetails" component={LocationSelectScreen} initialParams={{ mode: 'requestcreation' }} />
          <RootStack.Screen name="WorkRequestSelectTags" component={WorkRequestSelectTagsScreen} />
          <RootStack.Screen name="WorkRequestCreated" component={WorkRequestCreatedScreen} />
          <RootStack.Screen name="BoostRequest" component={BoostRequestScreen} />
          <RootStack.Screen name="WorkRequestDetails" component={WorkRequestDetailsScreen} />
          <RootStack.Screen name="Notifications" component={NotificationsScreen} />
          <RootStack.Screen name="Subscription" component={SubscriptionScreen} />
          <RootStack.Screen name="ProfileImageModeration" component={ProfileImageModerationScreen} />
          <RootStack.Screen name="AadhaarKyc" component={SandboxAadhaarOfflineEkycScreen} />
          <RootStack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
        </>
      ) : (
        <>
          <RootStack.Screen name="Auth" component={AuthenticationStack} />
          <RootStack.Screen name="RoleSelect" component={UnauthenticatedRoleSelectRoute} />
          <RootStack.Screen name="SPSelectServices" component={SPSelectServicesScreen} />
          <RootStack.Screen name="SPOnboardSimple" component={SPOnboardSimpleScreen} />
        </>
      )}
    </RootStack.Navigator>
  );
}

// Pre-authentication flow; post-login onboarding belongs to the root stack.
function AuthenticationStack() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Launch" component={LaunchScreen} />
      <AuthStack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
      <AuthStack.Screen name="MobileInput" component={MobileInputScreen} />
      <AuthStack.Screen name="OTPVerification" component={OTPVerificationScreen} />
    </AuthStack.Navigator>
  );
}

function UnauthenticatedRoleSelectRoute() {
  const navigation = useNavigation<RootNav>();

  useEffect(() => {
    navigation.replace('Auth');
  }, [navigation]);

  return null;
}

// Main application tabs differ based on the user role
function MainTabs() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  if (!user) return null;
  const isProvider = user.role === 'serviceProvider';
  const tabIconContainerStyle = {
    width: 50,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
  } as const;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.grey,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.greyLight,
          borderTopWidth: 1,
          elevation: 8,
          shadowColor: colors.dark,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          height: 60 + insets.bottom,
        }, 
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: 'Google Sans Flex-Bold',
        },
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Profile' && user?.picUrl) {
            return ( 
              <View style={tabIconContainerStyle}>
                <ProfileAvatar
                  picUrl={user?.picUrl}
                  profileName={user?.name || 'User'}
                  size={32}
                  containerStyle={{ marginRight: 0, borderWidth: 1, borderColor: focused ? colors.primary : colors.grey }}/> 
              </View>
            );
          }

          let iconName: keyof typeof Ionicons.glyphMap;
          if (route.name === 'Create') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'MyRequests') {
            iconName = focused ? 'reader' : 'reader-outline';
          } else if (route.name === 'Available') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }
          return (
            <View style={[tabIconContainerStyle, { backgroundColor: focused ? colors.primaryLight : 'transparent' }]}>
              <Ionicons name={iconName} size={size} color={color} />
            </View>
          );
        },
      })}
    >
      {isProvider ? (
        <>
          <Tab.Screen name="Available" component={SPWorkRequestsScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </>
      ) : (
        <>
          <Tab.Screen name="Create" component={WorkRequestSelectServiceScreen} />
          <Tab.Screen name="MyRequests" component={WorkRequestsScreen} options={{ title: 'My Requests' }} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </>
      )}
    </Tab.Navigator>
  );
}

function MainTabsEntry() {
  const { user } = useAuth();
  const navigation = useNavigation<RootNav>();
  const nextRoute = getNextOnboardingRoute(user);

  useEffect(() => {
    if (user && nextRoute) resetToAuthenticatedRoute(navigation, user);
  }, [navigation, nextRoute, user]);

  if (!user || nextRoute) return null;
  return <MainTabs />;
}

function AppContent() {
  const [navigationReady, setNavigationReady] = React.useState(false);
  const {isDark, colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts(customFonts);
  const navigationTheme = React.useMemo(() => ({
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.paper,
      text: colors.dark,
      border: colors.greyLight,
      notification: colors.accent,
    },
  }), [isDark, colors]);

  if (fontError) throw fontError;
  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <AuthProvider>
      <NotificationCountProvider>
        <NotificationHandler navigationReady={navigationReady} />
        <SafeAreaProvider initialMetrics={initialWindowMetrics}>
          <ToastProvider>
            <NavigationContainer
              ref={navigationRef}
              onReady={() => setNavigationReady(true)}
              linking={linking}
              documentTitle={documentTitle}
              theme={navigationTheme}
            >
              <StatusBar style={isDark ? 'light' : 'dark'} />
              <RootNavigator />
            </NavigationContainer>
          </ToastProvider>
        </SafeAreaProvider>
      </NotificationCountProvider>
    </AuthProvider>
  );
}

export default function App() {
  return <ThemeProvider><AppContent /></ThemeProvider>;
}